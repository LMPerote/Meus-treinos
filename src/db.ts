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

class MeusTreinosDB extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>
  templates!: EntityTable<WorkoutTemplate, 'id'>
  sessions!: EntityTable<WorkoutSession, 'id'>

  constructor() {
    super('meus-treinos-db')
    this.version(1).stores({
      exercises: 'id, kind, equipment, name',
      templates: 'id, name, createdAt',
      sessions: 'id, templateId, date',
    })
  }
}

export const db = new MeusTreinosDB()

export async function ensureSeeded() {
  const count = await db.exercises.count()
  if (count === 0) {
    await db.exercises.bulkAdd(EXERCISES)
    return
  }

  await migrateExerciseIds()

  // Merge in any new built-in exercises added in app updates, without touching user data.
  const existingIds = new Set(await db.exercises.toCollection().primaryKeys())
  const missing = EXERCISES.filter((e) => !existingIds.has(e.id))
  if (missing.length > 0) {
    await db.exercises.bulkAdd(missing)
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
