import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { EQUIPMENT_LABELS, type Equipment } from '../data/types'
import type { Exercise, MuscleGroup } from '../data/types'
import {
  ALL_MUSCLE_OPTIONS,
  FILTER_LABELS,
  matchesMuscleFilter,
} from '../data/muscleGroups'
import { CARD, INPUT, TONE } from '../lib/ui'

export default function ExercisePickerSheet({
  onClose,
  onPick,
}: {
  onClose: () => void
  onPick: (exercise: Exercise) => void
}) {
  const [query, setQuery] = useState('')
  const [equipment, setEquipment] = useState<Equipment | 'todos'>('todos')
  const [muscle, setMuscle] = useState<MuscleGroup | 'todos'>('todos')
  const exercises = useLiveQuery(() => db.exercises.toArray(), [])

  const filtered = useMemo(() => {
    if (!exercises) return []
    const q = query.trim().toLowerCase()
    return exercises
      .filter((e) => (equipment === 'todos' ? true : e.equipment === equipment))
      .filter((e) => (muscle === 'todos' ? true : matchesMuscleFilter(e, muscle)))
      .filter((e) => (q ? e.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [exercises, query, equipment, muscle])

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:border-slate-800">
        <button
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 active:bg-slate-200 dark:text-slate-400 dark:active:bg-slate-800"
          aria-label="Fechar"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h2 className="font-bold text-slate-900 dark:text-slate-50">Escolher exercício</h2>
      </div>
      <div className="px-4 py-3">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar..."
          className={`${INPUT} mb-3`}
        />
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          <Chip active={equipment === 'todos'} onClick={() => setEquipment('todos')}>
            Todos equipamentos
          </Chip>
          {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((eq) => (
            <Chip key={eq} active={equipment === eq} onClick={() => setEquipment(eq)}>
              {EQUIPMENT_LABELS[eq]}
            </Chip>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip active={muscle === 'todos'} onClick={() => setMuscle('todos')}>
            Todos grupos
          </Chip>
          {ALL_MUSCLE_OPTIONS.map((m) => (
            <Chip key={m.key} active={muscle === m.key} onClick={() => setMuscle(m.key)}>
              {FILTER_LABELS[m.key]}
            </Chip>
          ))}
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto px-4 pb-6">
        {filtered.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => onPick(e)}
              className={`${CARD} mb-2 w-full px-4 py-3 text-left active:bg-slate-50 dark:active:bg-slate-800`}
            >
              <div className="font-medium text-slate-900 dark:text-slate-50">{e.name}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    e.kind === 'cardio' ? TONE.red.chip : TONE.blue.chip
                  }`}
                >
                  {EQUIPMENT_LABELS[e.equipment]}
                </span>
              </div>
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhum exercício encontrado.
          </p>
        )}
      </ul>
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
        active
          ? TONE.blue.chipActive
          : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
      }`}
    >
      {children}
    </button>
  )
}
