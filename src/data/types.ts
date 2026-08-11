export type Equipment =
  | 'barra'
  | 'halteres'
  | 'polia'
  | 'maquina'
  | 'livre'
  | 'smith'
  | 'kettlebell'
  | 'esteira'
  | 'bicicleta'
  | 'escada'
  | 'eliptico'

export type MuscleGroup =
  | 'peito'
  | 'costas'
  | 'ombro'
  | 'biceps'
  | 'triceps'
  | 'antebraco'
  | 'trapezio'
  | 'quadriceps'
  | 'posterior-coxa'
  | 'adutores'
  | 'gluteos'
  | 'panturrilha'
  | 'abdomen'
  | 'lombar'
  | 'corpo-todo'
  | 'cardio'

export type ExerciseKind = 'forca' | 'cardio'

export interface Exercise {
  id: string
  name: string
  kind: ExerciseKind
  equipment: Equipment
  muscleGroups: MuscleGroup[]
}

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barra: 'Barra',
  halteres: 'Halteres',
  polia: 'Polia (cabo)',
  maquina: 'Máquina',
  livre: 'Peso livre / corporal',
  smith: 'Smith',
  kettlebell: 'Kettlebell',
  esteira: 'Esteira',
  bicicleta: 'Bicicleta',
  escada: 'Escada',
  eliptico: 'Elíptico',
}

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  peito: 'Peito',
  costas: 'Costas',
  ombro: 'Ombro',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebraco: 'Antebraço',
  trapezio: 'Trapézio',
  quadriceps: 'Quadríceps',
  'posterior-coxa': 'Isquiotibiais',
  adutores: 'Adutores',
  gluteos: 'Glúteos',
  panturrilha: 'Panturrilha',
  abdomen: 'Abdômen',
  lombar: 'Lombar',
  'corpo-todo': 'Corpo todo',
  cardio: 'Cardio',
}
