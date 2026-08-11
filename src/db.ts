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
  // Merge in any new built-in exercises added in app updates, without touching user data.
  const existingIds = new Set(await db.exercises.toCollection().primaryKeys())
  const missing = EXERCISES.filter((e) => !existingIds.has(e.id))
  if (missing.length > 0) {
    await db.exercises.bulkAdd(missing)
  }
}

export function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
