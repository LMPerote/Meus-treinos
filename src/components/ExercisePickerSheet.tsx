import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { EQUIPMENT_LABELS, type Equipment } from '../data/types'
import type { Exercise } from '../data/types'

export default function ExercisePickerSheet({
  onClose,
  onPick,
}: {
  onClose: () => void
  onPick: (exercise: Exercise) => void
}) {
  const [query, setQuery] = useState('')
  const [equipment, setEquipment] = useState<Equipment | 'todos'>('todos')
  const exercises = useLiveQuery(() => db.exercises.toArray(), [])

  const filtered = useMemo(() => {
    if (!exercises) return []
    const q = query.trim().toLowerCase()
    return exercises
      .filter((e) => (equipment === 'todos' ? true : e.equipment === equipment))
      .filter((e) => (q ? e.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [exercises, query, equipment])

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-slate-950">
      <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button onClick={onClose} className="text-slate-400" aria-label="Fechar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h2 className="font-semibold">Escolher exercício</h2>
      </div>
      <div className="px-4 py-3">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar..."
          className="mb-3 w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
        />
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip active={equipment === 'todos'} onClick={() => setEquipment('todos')}>
            Todos
          </Chip>
          {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((eq) => (
            <Chip key={eq} active={equipment === eq} onClick={() => setEquipment(eq)}>
              {EQUIPMENT_LABELS[eq]}
            </Chip>
          ))}
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto px-4 pb-6">
        {filtered.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => onPick(e)}
              className="mb-2 w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-left active:bg-slate-800"
            >
              <div className="font-medium">{e.name}</div>
              <div className="text-xs text-slate-500">{EQUIPMENT_LABELS[e.equipment]}</div>
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">Nenhum exercício encontrado.</p>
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
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs whitespace-nowrap ${
        active
          ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
          : 'border-slate-800 bg-slate-900 text-slate-400'
      }`}
    >
      {children}
    </button>
  )
}
