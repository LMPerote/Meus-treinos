import Dexie, { type EntityTable } from 'dexie'
import { EXERCISES } from './data/exercises'
import type { Exercise, ExerciseKind } from './data/types'

export interface WorkoutTemplateItem {
  exerciseId: string
  targetSets: number
  targetReps: string // e.g. "8-12" or "30s"
}

export interface WorkoutTemplate {
  id: string
  name: string
  items: WorkoutTemplateItem[]
  createdAt: number
}

export interface StrengthSet {
  reps: number
  weight: number
}

export interface CardioLog {
  durationMin: number
  distanceKm?: number
  intensity?: string
}

export interface SessionEntry {
  exerciseId: string
  kind: ExerciseKind
  sets?: StrengthSet[]
  cardio?: CardioLog
}

export interface WorkoutSession {
  id: string
  templateId?: string
  templateName: string
  date: number
  entries: SessionEntry[]
  notes?: string
}

/** Single-row table: this app has one local account, with no sign-in. */
export interface Profile {
  id: 'me'
  name?: string
  weightKg?: number
  heightCm?: number
  goal?: string
  weeklyGoal?: number
  createdAt: number
}

export const PROFILE_ID = 'me' as const

class MeusTreinosDB extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>
  templates!: EntityTable<WorkoutTemplate, 'id'>
  sessions!: EntityTable<WorkoutSession, 'id'>
  profile!: EntityTable<Profile, 'id'>

  constructor() {
    super('meus-treinos-db')
    this.version(1).stores({
      exercises: 'id, kind, equipment, name',
      templates: 'id, name, createdAt',
      sessions: 'id, templateId, date',
    })
    this.version(2).stores({
      profile: 'id',
    })
  }
}

export const db = new MeusTreinosDB()

export const DEFAULT_PROFILE: Profile = { id: PROFILE_ID, weeklyGoal: 3, createdAt: 0 }

/**
 * Writes when the row is missing, so it must not be called from `useLiveQuery` —
 * those run in a read-only transaction. Read reactively with `db.profile.get` instead.
 */
export async function getProfile(): Promise<Profile> {
  const existing = await db.profile.get(PROFILE_ID)
  if (existing) return existing
  const created: Profile = { ...DEFAULT_PROFILE, createdAt: Date.now() }
  await db.profile.put(created)
  return created
}

export async function saveProfile(patch: Partial<Omit<Profile, 'id' | 'createdAt'>>) {
  const current = await getProfile()
  await db.profile.put({ ...current, ...patch })
}

let seeding: Promise<void> | undefined

/**
 * Idempotent and safe to call more than once: React may mount twice, and two
 * concurrent runs used to race each other into a duplicate-key failure.
 */
export function ensureSeeded(): Promise<void> {
  seeding ??= seed().catch((error) => {
    seeding = undefined // let a later attempt retry instead of caching the failure
    throw error
  })
  return seeding
}

async function seed() {
  await getProfile() // create the single profile row up front so reads stay read-only

  if ((await db.exercises.count()) === 0) {
    await db.exercises.bulkPut(EXERCISES)
    return
  }

  await migrateExerciseIds()

  // Merge in any built-in exercises added by an app update, without touching user data.
  const existingIds = new Set(await db.exercises.toCollection().primaryKeys())
  const missing = EXERCISES.filter((e) => !existingIds.has(e.id))
  if (missing.length > 0) {
    await db.exercises.bulkPut(missing)
  }
}

const LEGACY_ID = /^ex_[0-9a-z]+$/

/** Built-in exercises that were renamed, keyed by their previous name. */
const RENAMED_EXERCISES: Record<string, string> = {
  'Crossover na polia': 'Crossover na polia alta',
}

/**
 * Early versions numbered exercises sequentially (`ex_1`, `ex_2`, ...), so inserting
 * an exercise shifted every id after it. Ids are now derived from the name instead.
 * Saved templates and sessions still point at the old numeric ids, so remap them by
 * looking up each stored exercise's name before the old rows are dropped. A legacy
 * exercise with no current match is left in place so old history still shows its name.
 */
async function migrateExerciseIds() {
  const legacy = (await db.exercises.toArray()).filter((e) => LEGACY_ID.test(e.id))
  if (legacy.length === 0) return

  const idByName = new Map(EXERCISES.map((e) => [e.name, e.id]))
  const remap = new Map<string, string>()
  for (const old of legacy) {
    const currentId = idByName.get(RENAMED_EXERCISES[old.name] ?? old.name)
    if (currentId) remap.set(old.id, currentId)
  }
  if (remap.size === 0) return

  await db.transaction('rw', db.exercises, db.templates, db.sessions, async () => {
    for (const t of await db.templates.toArray()) {
      const items = t.items.map((item) => {
        const mapped = remap.get(item.exerciseId)
        return mapped ? { ...item, exerciseId: mapped } : item
      })
      await db.templates.update(t.id, { items })
    }

    for (const s of await db.sessions.toArray()) {
      const entries = s.entries.map((entry) => {
        const mapped = remap.get(entry.exerciseId)
        return mapped ? { ...entry, exerciseId: mapped } : entry
      })
      await db.sessions.update(s.id, { entries })
    }

    await db.exercises.bulkDelete([...remap.keys()])
  })
}

export function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
