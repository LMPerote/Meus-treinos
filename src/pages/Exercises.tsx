import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import Header from '../components/Header'
import { EQUIPMENT_LABELS, type Equipment } from '../data/types'
import type { Exercise } from '../data/types'
import {
  CARDIO_OPTION,
  FILTER_LABELS,
  matchesMuscleFilter,
  OUTROS_GRUPOS,
  REGIAO_INFERIOR,
  REGIAO_SUPERIOR,
  type MuscleFilter,
  type MuscleGroupOption,
} from '../data/muscleGroups'

const EQUIPMENT_OPTIONS = Object.keys(EQUIPMENT_LABELS) as Equipment[]

export default function Exercises() {
  const [query, setQuery] = useState('')
  const [equipment, setEquipment] = useState<Equipment | 'todos'>('todos')
  const [muscle, setMuscle] = useState<MuscleFilter | null>(null)

  const exercises = useLiveQuery(() => db.exercises.toArray(), [])

  const countFor = useMemo(() => {
    return (filter: MuscleFilter) => (exercises ?? []).filter((e) => matchesMuscleFilter(e, filter)).length
  }, [exercises])

  const filtered = useMemo(() => {
    if (!exercises) return []
    const q = query.trim().toLowerCase()
    return exercises
      .filter((e) => (equipment === 'todos' ? true : e.equipment === equipment))
      .filter((e) => (muscle ? matchesMuscleFilter(e, muscle) : true))
      .filter((e) => (q ? e.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [exercises, query, equipment, muscle])

  const browsing = !muscle && query.trim() === ''

  return (
    <div>
      <Header title="Exercícios" subtitle={exercises ? `${exercises.length} no catálogo` : undefined} />
      <div className="px-4 py-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar exercício..."
          className="mb-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600"
        />

        {browsing ? (
          <div className="space-y-6">
            <MuscleGroupSection
              title="Região superior"
              options={REGIAO_SUPERIOR}
              countFor={countFor}
              onSelect={setMuscle}
            />
            <MuscleGroupSection
              title="Região inferior"
              options={REGIAO_INFERIOR}
              countFor={countFor}
              onSelect={setMuscle}
            />
            <MuscleGroupSection
              title="Outros grupos"
              options={OUTROS_GRUPOS}
              countFor={countFor}
              onSelect={setMuscle}
            />
            <MuscleGroupSection
              title="Cardio"
              options={[CARDIO_OPTION]}
              countFor={countFor}
              onSelect={setMuscle}
            />
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              {muscle ? (
                <button
                  onClick={() => setMuscle(null)}
                  className="flex items-center gap-1.5 rounded-full border border-cyan-500 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-600 dark:text-cyan-400"
                >
                  {FILTER_LABELS[muscle]}
                  <span aria-hidden>✕</span>
                </button>
              ) : (
                <span className="text-xs text-slate-500">Resultados da busca</span>
              )}
              <span className="text-xs text-slate-500">{filtered.length} exercícios</span>
            </div>

            <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
              <Chip active={equipment === 'todos'} onClick={() => setEquipment('todos')}>
                Todos equipamentos
              </Chip>
              {EQUIPMENT_OPTIONS.map((eq) => (
                <Chip key={eq} active={equipment === eq} onClick={() => setEquipment(eq)}>
                  {EQUIPMENT_LABELS[eq]}
                </Chip>
              ))}
            </div>

            <ExerciseList exercises={filtered} />
          </>
        )}
      </div>
    </div>
  )
}

function MuscleGroupSection({
  title,
  options,
  countFor,
  onSelect,
}: {
  title: string
  options: MuscleGroupOption[]
  countFor: (filter: MuscleFilter) => number
  onSelect: (filter: MuscleFilter) => void
}) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{title}</h2>
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onSelect(opt.key)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left active:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:active:bg-slate-800"
          >
            <div className="font-medium text-slate-900 dark:text-slate-100">{opt.label}</div>
            {opt.hint && <div className="mt-0.5 text-[11px] text-slate-500">{opt.hint}</div>}
            <div className="mt-1 text-[11px] text-cyan-600 dark:text-cyan-400">
              {countFor(opt.key)} exercícios
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

function ExerciseList({ exercises }: { exercises: Exercise[] }) {
  return (
    <ul className="space-y-2">
      {exercises.map((e) => (
        <li key={e.id} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="font-medium text-slate-900 dark:text-slate-100">{e.name}</div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-600 dark:text-cyan-400">
              {EQUIPMENT_LABELS[e.equipment]}
            </span>
            {e.muscleGroups.map((m) => (
              <span
                key={m}
                className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              >
                {FILTER_LABELS[m]}
              </span>
            ))}
          </div>
        </li>
      ))}
      {exercises.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500">Nenhum exercício encontrado.</p>
      )}
    </ul>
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
          ? 'border-cyan-500 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
          : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
      }`}
    >
      {children}
    </button>
  )
}
