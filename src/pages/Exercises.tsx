import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import Header from '../components/Header'
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS, type Equipment, type MuscleGroup } from '../data/types'

const EQUIPMENT_OPTIONS = Object.keys(EQUIPMENT_LABELS) as Equipment[]
const MUSCLE_OPTIONS = Object.keys(MUSCLE_GROUP_LABELS) as MuscleGroup[]

export default function Exercises() {
  const [query, setQuery] = useState('')
  const [equipment, setEquipment] = useState<Equipment | 'todos'>('todos')
  const [muscle, setMuscle] = useState<MuscleGroup | 'todos'>('todos')

  const exercises = useLiveQuery(() => db.exercises.toArray(), [])

  const filtered = useMemo(() => {
    if (!exercises) return []
    const q = query.trim().toLowerCase()
    return exercises
      .filter((e) => (equipment === 'todos' ? true : e.equipment === equipment))
      .filter((e) => (muscle === 'todos' ? true : e.muscleGroups.includes(muscle)))
      .filter((e) => (q ? e.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [exercises, query, equipment, muscle])

  return (
    <div>
      <Header title="Exercícios" subtitle={exercises ? `${exercises.length} no catálogo` : undefined} />
      <div className="px-4 py-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar exercício..."
          className="mb-3 w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
        />

        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          <Chip active={equipment === 'todos'} onClick={() => setEquipment('todos')}>
            Todos equipamentos
          </Chip>
          {EQUIPMENT_OPTIONS.map((eq) => (
            <Chip key={eq} active={equipment === eq} onClick={() => setEquipment(eq)}>
              {EQUIPMENT_LABELS[eq]}
            </Chip>
          ))}
        </div>

        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          <Chip active={muscle === 'todos'} onClick={() => setMuscle('todos')}>
            Todos grupos
          </Chip>
          {MUSCLE_OPTIONS.map((m) => (
            <Chip key={m} active={muscle === m} onClick={() => setMuscle(m)}>
              {MUSCLE_GROUP_LABELS[m]}
            </Chip>
          ))}
        </div>

        <ul className="space-y-2">
          {filtered.map((e) => (
            <li
              key={e.id}
              className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3"
            >
              <div className="font-medium">{e.name}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-400">
                  {EQUIPMENT_LABELS[e.equipment]}
                </span>
                {e.muscleGroups.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400"
                  >
                    {MUSCLE_GROUP_LABELS[m]}
                  </span>
                ))}
              </div>
            </li>
          ))}
          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">Nenhum exercício encontrado.</p>
          )}
        </ul>
      </div>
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
