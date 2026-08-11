import type { Exercise, MuscleGroup } from './types'
import { MUSCLE_GROUP_LABELS } from './types'

export interface MuscleGroupOption {
  key: MuscleGroup
  label: string
  hint?: string
}

export const REGIAO_SUPERIOR: MuscleGroupOption[] = [
  { key: 'costas', label: 'Costas' },
  { key: 'peito', label: 'Peito' },
  { key: 'ombro', label: 'Ombro' },
  { key: 'biceps', label: 'Bíceps' },
  { key: 'triceps', label: 'Tríceps' },
  { key: 'abdomen', label: 'Abdômen' },
]

export const REGIAO_INFERIOR: MuscleGroupOption[] = [
  { key: 'quadriceps', label: 'Quadríceps', hint: 'Frente da coxa · extensão do joelho' },
  { key: 'posterior-coxa', label: 'Isquiotibiais', hint: 'Trás da coxa · flexão do joelho' },
  { key: 'adutores', label: 'Adutores', hint: 'Parte interna · aproximação das pernas' },
  { key: 'gluteos', label: 'Glúteos' },
  { key: 'panturrilha', label: 'Panturrilha' },
]

export const OUTROS_GRUPOS: MuscleGroupOption[] = [
  { key: 'trapezio', label: 'Trapézio' },
  { key: 'antebraco', label: 'Antebraço' },
  { key: 'lombar', label: 'Lombar' },
  { key: 'corpo-todo', label: 'Corpo todo' },
]

export const CARDIO_OPTION: MuscleGroupOption = { key: 'cardio', label: 'Cardio' }

export const FILTER_LABELS = MUSCLE_GROUP_LABELS

export const ALL_MUSCLE_OPTIONS: MuscleGroupOption[] = [
  ...REGIAO_SUPERIOR,
  ...REGIAO_INFERIOR,
  ...OUTROS_GRUPOS,
  CARDIO_OPTION,
]

export function matchesMuscleFilter(exercise: Exercise, group: MuscleGroup): boolean {
  return exercise.muscleGroups.includes(group)
}
