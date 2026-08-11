import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import Header from '../components/Header'
import { EQUIPMENT_LABELS, type Equipment } from '../data/types'
import type { Exercise, MuscleGroup } from '../data/types'
import {
  CARDIO_OPTION,
  FILTER_LABELS,
  matchesMuscleFilter,
  OUTROS_GRUPOS,
  REGIAO_INFERIOR,
  REGIAO_SUPERIOR,
  type MuscleGroupOption,
} from '../data/muscleGroups'
import { CARD, INPUT, SECTION_TITLE, TONE, type Tone } from '../lib/ui'

const EQUIPMENT_OPTIONS = Object.keys(EQUIPMENT_LABELS) as Equipment[]

export default function Exercises() {
  const [query, setQuery] = useState('')
  const [equipment, setEquipment] = useState<Equipment | 'todos'>('todos')
  const [muscle, setMuscle] = useState<MuscleGroup | null>(null)

  const exercises = useLiveQuery(() => db.exercises.toArray(), [])

  const countFor = useMemo(() => {
    return (group: MuscleGroup) => (exercises ?? []).filter((e) => matchesMuscleFilter(e, group)).length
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
          className={`${INPUT} mb-4`}
        />

        {browsing ? (
          <div className="space-y-6">
            <MuscleGroupSection
              title="Região superior"
              tone="blue"
              options={REGIAO_SUPERIOR}
              countFor={countFor}
              onSelect={setMuscle}
            />
            <MuscleGroupSection
              title="Região inferior"
              tone="green"
              options={REGIAO_INFERIOR}
              countFor={countFor}
              onSelect={setMuscle}
            />
            <MuscleGroupSection
              title="Outros grupos"
              tone="amber"
              options={OUTROS_GRUPOS}
              countFor={countFor}
              onSelect={setMuscle}
            />
            <button
              onClick={() => setMuscle(CARDIO_OPTION.key)}
              className={`w-full rounded-2xl border px-4 py-3 text-left transition-transform active:scale-[0.98] ${TONE.red.soft}`}
            >
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-50">
                <span className={`h-2.5 w-2.5 rounded-full ${DOT.red}`} />
                Cardio
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Esteira · bicicleta · escada · elíptico
              </div>
              <div className={`mt-1 text-[11px] font-semibold ${TONE.red.text}`}>
                {countFor(CARDIO_OPTION.key)} exercícios
              </div>
            </button>
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between gap-2">
              {muscle ? (
                <button
                  onClick={() => setMuscle(null)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${TONE.blue.chipActive}`}
                >
                  {FILTER_LABELS[muscle]}
                  <span aria-hidden>✕</span>
                </button>
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Resultados da busca
                </span>
              )}
              <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                {filtered.length} exercícios
              </span>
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
  tone,
  options,
  countFor,
  onSelect,
}: {
  title: string
  tone: Tone
  options: MuscleGroupOption[]
  countFor: (group: MuscleGroup) => number
  onSelect: (group: MuscleGroup) => void
}) {
  return (
    <section>
      <h2 className={`${SECTION_TITLE} mb-2 flex items-center gap-2`}>
        <span className={`h-2.5 w-2.5 rounded-full ${DOT[tone]}`} />
        {title}
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onSelect(opt.key)}
            className={`rounded-2xl border px-4 py-3 text-left transition-transform active:scale-[0.98] ${TONE[tone].soft}`}
          >
            <div className="font-semibold text-slate-900 dark:text-slate-50">{opt.label}</div>
            {opt.hint && (
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {opt.hint}
              </div>
            )}
            <div className={`mt-1 text-[11px] font-semibold ${TONE[tone].text}`}>
              {countFor(opt.key)} exercícios
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

const DOT: Record<Tone, string> = {
  blue: 'bg-blue-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
}

function ExerciseList({ exercises }: { exercises: Exercise[] }) {
  return (
    <ul className="space-y-2">
      {exercises.map((e) => {
        const tone: Tone = e.kind === 'cardio' ? 'red' : 'blue'
        return (
          <li key={e.id} className={`${CARD} px-4 py-3`}>
            <div className="font-medium text-slate-900 dark:text-slate-50">{e.name}</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${TONE[tone].chip}`}>
                {EQUIPMENT_LABELS[e.equipment]}
              </span>
              {e.muscleGroups.map((m) => (
                <span
                  key={m}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  {FILTER_LABELS[m]}
                </span>
              ))}
            </div>
          </li>
        )
      })}
      {exercises.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Nenhum exercício encontrado.
        </p>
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
