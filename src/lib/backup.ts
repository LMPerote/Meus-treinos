import { db, type Profile, type WorkoutSession, type WorkoutTemplate } from '../db'
import { EXERCISES } from '../data/exercises'
import type { Exercise } from '../data/types'

const BACKUP_VERSION = 1

export interface Backup {
  app: 'meus-treinos'
  version: number
  exportedAt: number
  profile?: Profile
  templates: WorkoutTemplate[]
  sessions: WorkoutSession[]
  /** Only exercises the catalog no longer ships, so history keeps its names. */
  customExercises: Exercise[]
}

export async function buildBackup(): Promise<Backup> {
  const [profile, templates, sessions, exercises] = await Promise.all([
    db.profile.get('me'),
    db.templates.toArray(),
    db.sessions.toArray(),
    db.exercises.toArray(),
  ])
  const builtIn = new Set(EXERCISES.map((e) => e.id))
  return {
    app: 'meus-treinos',
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    profile,
    templates,
    sessions,
    customExercises: exercises.filter((e) => !builtIn.has(e.id)),
  }
}

export async function downloadBackup() {
  const backup = await buildBackup()
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const stamp = new Date().toISOString().slice(0, 10)
  const link = document.createElement('a')
  link.href = url
  link.download = `meus-treinos-${stamp}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export interface ImportResult {
  templates: number
  sessions: number
}

/**
 * Merges a backup into the current database. Records are keyed by id, so importing
 * the same file twice does not duplicate anything.
 */
export async function restoreBackup(raw: string): Promise<ImportResult> {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Arquivo inválido: não é um backup em JSON.')
  }

  const backup = parsed as Partial<Backup>
  if (!backup || backup.app !== 'meus-treinos' || !Array.isArray(backup.sessions)) {
    throw new Error('Este arquivo não é um backup do Meus Treinos.')
  }
  if (typeof backup.version === 'number' && backup.version > BACKUP_VERSION) {
    throw new Error('Backup criado por uma versão mais nova do app.')
  }

  const templates = Array.isArray(backup.templates) ? backup.templates : []
  const custom = Array.isArray(backup.customExercises) ? backup.customExercises : []

  await db.transaction('rw', db.exercises, db.templates, db.sessions, db.profile, async () => {
    if (custom.length) await db.exercises.bulkPut(custom)
    if (templates.length) await db.templates.bulkPut(templates)
    if (backup.sessions!.length) await db.sessions.bulkPut(backup.sessions!)
    if (backup.profile) await db.profile.put({ ...backup.profile, id: 'me' })
  })

  return { templates: templates.length, sessions: backup.sessions!.length }
}

export async function clearHistory() {
  await db.sessions.clear()
}

export async function clearEverything() {
  await db.transaction('rw', db.exercises, db.templates, db.sessions, db.profile, async () => {
    await Promise.all([
      db.sessions.clear(),
      db.templates.clear(),
      db.exercises.clear(),
      db.profile.clear(),
    ])
  })
}
