import type { Exercise, MuscleGroup } from './types'
import { MUSCLE_GROUP_LABELS } from './types'

/** "Braços" is a virtual group in the UI: it maps to biceps + triceps combined. */
export type MuscleFilter = MuscleGroup | 'bracos'

export interface MuscleGroupOption {
  key: MuscleFilter
  label: string
  hint?: string
}

export const REGIAO_SUPERIOR: MuscleGroupOption[] = [
  { key: 'costas', label: 'Costas' },
  { key: 'peito', label: 'Peito' },
  { key: 'abdomen', label: 'Abdômen' },
  { key: 'bracos', label: 'Braços', hint: 'Bíceps + Tríceps' },
]

export const REGIAO_INFERIOR: MuscleGroupOption[] = [
  { key: 'quadriceps', label: 'Quadríceps', hint: 'Frente da coxa · extensão do joelho' },
  { key: 'posterior-coxa', label: 'Isquiotibiais', hint: 'Trás da coxa · flexão do joelho' },
  { key: 'adutores', label: 'Adutores', hint: 'Parte interna · aproximação das pernas' },
  { key: 'gluteos', label: 'Glúteos' },
  { key: 'panturrilha', label: 'Panturrilha' },
]

export const OUTROS_GRUPOS: MuscleGroupOption[] = [
  { key: 'ombro', label: 'Ombro' },
  { key: 'trapezio', label: 'Trapézio' },
  { key: 'antebraco', label: 'Antebraço' },
  { key: 'lombar', label: 'Lombar' },
  { key: 'corpo-todo', label: 'Corpo todo' },
]

export const CARDIO_OPTION: MuscleGroupOption = { key: 'cardio', label: 'Cardio' }

export const FILTER_LABELS: Record<MuscleFilter, string> = {
  ...MUSCLE_GROUP_LABELS,
  bracos: 'Braços',
}

export const ALL_MUSCLE_OPTIONS: MuscleGroupOption[] = [
  ...REGIAO_SUPERIOR,
  ...REGIAO_INFERIOR,
  ...OUTROS_GRUPOS,
  CARDIO_OPTION,
]

export function matchesMuscleFilter(exercise: Exercise, filter: MuscleFilter): boolean {
  if (filter === 'bracos') {
    return exercise.muscleGroups.includes('biceps') || exercise.muscleGroups.includes('triceps')
  }
  return exercise.muscleGroups.includes(filter)
}
