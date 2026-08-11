import type { Exercise } from './types'

let n = 0
const id = () => `ex_${(++n).toString(36)}`

const f = (
  name: string,
  equipment: Exercise['equipment'],
  muscleGroups: Exercise['muscleGroups'],
): Exercise => ({ id: id(), name, kind: 'forca', equipment, muscleGroups })

const c = (name: string, equipment: Exercise['equipment']): Exercise => ({
  id: id(),
  name,
  kind: 'cardio',
  equipment,
  muscleGroups: ['cardio'],
})

export const EXERCISES: Exercise[] = [
  // ---------- PEITO ----------
  f('Supino reto com barra', 'barra', ['peito', 'triceps']),
  f('Supino inclinado com barra', 'barra', ['peito', 'ombro', 'triceps']),
  f('Supino declinado com barra', 'barra', ['peito', 'triceps']),
  f('Supino reto no Smith', 'smith', ['peito', 'triceps']),
  f('Supino inclinado no Smith', 'smith', ['peito', 'ombro']),
  f('Supino reto com halteres', 'halteres', ['peito', 'triceps']),
  f('Supino inclinado com halteres', 'halteres', ['peito', 'ombro']),
  f('Supino declinado com halteres', 'halteres', ['peito', 'triceps']),
  f('Crucifixo reto com halteres', 'halteres', ['peito']),
  f('Crucifixo inclinado com halteres', 'halteres', ['peito', 'ombro']),
  f('Crossover na polia', 'polia', ['peito']),
  f('Crucifixo na polia baixa (cabo cruzado ascendente)', 'polia', ['peito']),
  f('Supino na máquina', 'maquina', ['peito', 'triceps']),
  f('Peck deck (voador) na máquina', 'maquina', ['peito']),
  f('Flexão de braço no solo', 'livre', ['peito', 'triceps', 'corpo-todo']),
  f('Flexão de braço com apoio elevado', 'livre', ['peito', 'triceps']),
  f('Flexão de braço com pés elevados', 'livre', ['peito', 'ombro', 'triceps']),
  f('Paralelas (mergulho) foco em peito', 'livre', ['peito', 'triceps']),
  f('Pullover com halter', 'halteres', ['peito', 'costas']),
  f('Pullover na polia alta', 'polia', ['peito', 'costas']),

  // ---------- COSTAS ----------
  f('Barra fixa pronada (pull-up)', 'livre', ['costas', 'biceps']),
  f('Barra fixa supinada (chin-up)', 'livre', ['costas', 'biceps']),
  f('Barra fixa neutra', 'livre', ['costas', 'biceps']),
  f('Puxada frontal na polia (pulldown)', 'polia', ['costas', 'biceps']),
  f('Puxada por trás na polia', 'polia', ['costas']),
  f('Puxada aberta na polia', 'polia', ['costas']),
  f('Puxada fechada (triângulo) na polia', 'polia', ['costas', 'biceps']),
  f('Remada curvada com barra', 'barra', ['costas', 'lombar', 'biceps']),
  f('Remada curvada pronada com barra', 'barra', ['costas', 'biceps']),
  f('Remada com halteres unilateral (serrote)', 'halteres', ['costas', 'biceps']),
  f('Remada curvada com halteres', 'halteres', ['costas', 'biceps']),
  f('Remada cavalinho (barra T)', 'barra', ['costas', 'biceps']),
  f('Remada baixa na polia (sentado)', 'polia', ['costas', 'biceps']),
  f('Remada alta na polia unilateral', 'polia', ['costas']),
  f('Remada na máquina articulada (hammer)', 'maquina', ['costas', 'biceps']),
  f('Pulldown com corda', 'polia', ['costas', 'biceps']),
  f('Levantamento terra com barra', 'barra', ['costas', 'lombar', 'gluteos', 'posterior-coxa', 'corpo-todo']),
  f('Levantamento terra romeno com barra', 'barra', ['posterior-coxa', 'gluteos', 'lombar']),
  f('Levantamento terra sumô com barra', 'barra', ['costas', 'gluteos', 'quadriceps', 'posterior-coxa', 'adutores']),
  f('Hiperextensão lombar (banco romano)', 'livre', ['lombar', 'gluteos', 'posterior-coxa']),
  f('Face pull na polia', 'polia', ['costas', 'ombro']),
  f('Superman no solo', 'livre', ['lombar', 'gluteos']),

  // ---------- OMBRO ----------
  f('Desenvolvimento militar com barra', 'barra', ['ombro', 'triceps']),
  f('Desenvolvimento com barra sentado', 'barra', ['ombro', 'triceps']),
  f('Desenvolvimento com halteres', 'halteres', ['ombro', 'triceps']),
  f('Desenvolvimento Arnold com halteres', 'halteres', ['ombro', 'triceps']),
  f('Desenvolvimento na máquina', 'maquina', ['ombro', 'triceps']),
  f('Desenvolvimento no Smith', 'smith', ['ombro', 'triceps']),
  f('Elevação lateral com halteres', 'halteres', ['ombro']),
  f('Elevação lateral na polia', 'polia', ['ombro']),
  f('Elevação frontal com halteres', 'halteres', ['ombro']),
  f('Elevação frontal com barra', 'barra', ['ombro']),
  f('Elevação frontal na polia', 'polia', ['ombro']),
  f('Crucifixo inverso com halteres', 'halteres', ['ombro', 'costas']),
  f('Crucifixo inverso na polia', 'polia', ['ombro', 'costas']),
  f('Crucifixo inverso na máquina (peck deck invertido)', 'maquina', ['ombro', 'costas']),
  f('Remada alta com barra', 'barra', ['ombro', 'trapezio']),
  f('Remada alta com halteres', 'halteres', ['ombro', 'trapezio']),
  f('Encolhimento com halteres', 'halteres', ['trapezio']),
  f('Encolhimento com barra', 'barra', ['trapezio']),
  f('Encolhimento na polia', 'polia', ['trapezio']),

  // ---------- BÍCEPS ----------
  f('Rosca direta com barra reta', 'barra', ['biceps']),
  f('Rosca direta com barra W', 'barra', ['biceps']),
  f('Rosca alternada com halteres', 'halteres', ['biceps']),
  f('Rosca simultânea com halteres', 'halteres', ['biceps']),
  f('Rosca martelo com halteres', 'halteres', ['biceps', 'antebraco']),
  f('Rosca concentrada com halter', 'halteres', ['biceps']),
  f('Rosca Scott (banco) com barra W', 'barra', ['biceps']),
  f('Rosca Scott com halter', 'halteres', ['biceps']),
  f('Rosca na polia baixa', 'polia', ['biceps']),
  f('Rosca no cabo com corda', 'polia', ['biceps']),
  f('Rosca 21 com barra', 'barra', ['biceps']),
  f('Rosca inversa com barra', 'barra', ['biceps', 'antebraco']),
  f('Rosca no banco inclinado com halteres', 'halteres', ['biceps']),

  // ---------- TRÍCEPS ----------
  f('Tríceps na polia com corda', 'polia', ['triceps']),
  f('Tríceps na polia com barra reta', 'polia', ['triceps']),
  f('Tríceps na polia com barra V', 'polia', ['triceps']),
  f('Tríceps testa com barra', 'barra', ['triceps']),
  f('Tríceps testa com halteres', 'halteres', ['triceps']),
  f('Tríceps francês com halter (unilateral)', 'halteres', ['triceps']),
  f('Tríceps coice (kickback) com halter', 'halteres', ['triceps']),
  f('Tríceps coice na polia', 'polia', ['triceps']),
  f('Mergulho no banco (bench dip)', 'livre', ['triceps', 'peito']),
  f('Mergulho em paralelas', 'livre', ['triceps', 'peito']),
  f('Supino fechado com barra', 'barra', ['triceps', 'peito']),
  f('Tríceps na máquina', 'maquina', ['triceps']),
  f('Extensão de tríceps por trás da cabeça na polia', 'polia', ['triceps']),

  // ---------- QUADRÍCEPS ----------
  f('Agachamento livre com barra', 'barra', ['quadriceps', 'gluteos']),
  f('Agachamento frontal com barra', 'barra', ['quadriceps']),
  f('Agachamento no Smith', 'smith', ['quadriceps', 'gluteos']),
  f('Agachamento sumô com halter', 'halteres', ['quadriceps', 'gluteos', 'adutores']),
  f('Agachamento goblet com halter/kettlebell', 'halteres', ['quadriceps', 'gluteos']),
  f('Agachamento búlgaro com halteres', 'halteres', ['quadriceps', 'gluteos']),
  f('Leg press 45°', 'maquina', ['quadriceps', 'gluteos']),
  f('Leg press horizontal', 'maquina', ['quadriceps', 'gluteos']),
  f('Cadeira extensora', 'maquina', ['quadriceps']),
  f('Hack squat na máquina', 'maquina', ['quadriceps', 'gluteos']),
  f('Afundo (avanço) com halteres', 'halteres', ['quadriceps', 'gluteos']),
  f('Afundo (avanço) com barra', 'barra', ['quadriceps', 'gluteos']),
  f('Passada caminhando com halteres', 'halteres', ['quadriceps', 'gluteos']),
  f('Agachamento livre (peso corporal)', 'livre', ['quadriceps', 'gluteos']),
  f('Agachamento sissy', 'livre', ['quadriceps']),
  f('Step up (subida no banco) com halteres', 'halteres', ['quadriceps', 'gluteos']),

  // ---------- POSTERIOR DE COXA ----------
  f('Mesa flexora (deitado)', 'maquina', ['posterior-coxa']),
  f('Cadeira flexora (sentado)', 'maquina', ['posterior-coxa']),
  f('Flexora em pé unilateral na polia', 'polia', ['posterior-coxa']),
  f('Stiff com barra', 'barra', ['posterior-coxa', 'gluteos', 'lombar']),
  f('Stiff com halteres', 'halteres', ['posterior-coxa', 'gluteos']),
  f('Levantamento terra romeno unilateral com halter', 'halteres', ['posterior-coxa', 'gluteos']),
  f('Good morning com barra', 'barra', ['posterior-coxa', 'lombar', 'gluteos']),

  // ---------- GLÚTEOS ----------
  f('Elevação pélvica (hip thrust) com barra', 'barra', ['gluteos', 'posterior-coxa']),
  f('Elevação pélvica na máquina', 'maquina', ['gluteos']),
  f('Cadeira abdutora', 'maquina', ['gluteos']),
  f('Coice de glúteo na polia', 'polia', ['gluteos']),
  f('Coice de glúteo no solo (peso corporal)', 'livre', ['gluteos']),
  f('Abdução de quadril em pé na polia', 'polia', ['gluteos']),
  f('Glúteo em quatro apoios (four-point kickback)', 'livre', ['gluteos']),
  f('Ponte de glúteo no solo', 'livre', ['gluteos', 'posterior-coxa']),

  // ---------- ADUTORES ----------
  f('Cadeira adutora', 'maquina', ['adutores']),
  f('Adução de quadril na polia (cabo)', 'polia', ['adutores']),
  f('Adutor deitado com halter entre as pernas', 'halteres', ['adutores']),
  f('Adutor em pé no cabo cruzado', 'polia', ['adutores']),
  f('Prancha lateral com adução de perna (peso corporal)', 'livre', ['adutores', 'abdomen']),

  // ---------- PANTURRILHA ----------
  f('Panturrilha em pé na máquina', 'maquina', ['panturrilha']),
  f('Panturrilha sentado na máquina', 'maquina', ['panturrilha']),
  f('Panturrilha no leg press', 'maquina', ['panturrilha']),
  f('Panturrilha em pé com halteres', 'halteres', ['panturrilha']),
  f('Panturrilha no Smith', 'smith', ['panturrilha']),
  f('Panturrilha unilateral no degrau (peso corporal)', 'livre', ['panturrilha']),

  // ---------- ABDÔMEN ----------
  f('Abdominal supra no solo', 'livre', ['abdomen']),
  f('Abdominal infra (elevação de pernas) no solo', 'livre', ['abdomen']),
  f('Prancha abdominal (frontal)', 'livre', ['abdomen', 'corpo-todo']),
  f('Prancha lateral', 'livre', ['abdomen']),
  f('Abdominal na polia alta (ajoelhado)', 'polia', ['abdomen']),
  f('Abdominal na máquina', 'maquina', ['abdomen']),
  f('Elevação de pernas na barra fixa', 'livre', ['abdomen']),
  f('Elevação de joelhos no apoio (paralelas)', 'livre', ['abdomen']),
  f('Rotação de tronco na polia (woodchopper)', 'polia', ['abdomen']),
  f('Abdominal bicicleta no solo', 'livre', ['abdomen']),
  f('Abdominal na roda (ab wheel)', 'livre', ['abdomen', 'corpo-todo']),

  // ---------- ANTEBRAÇO ----------
  f('Rosca de punho com barra', 'barra', ['antebraco']),
  f('Rosca de punho invertida com barra', 'barra', ['antebraco']),
  f('Rosca de punho com halteres', 'halteres', ['antebraco']),
  f('Flexão de pulso na polia baixa', 'polia', ['antebraco']),

  // ---------- CORPO TODO / FUNCIONAL ----------
  f('Kettlebell swing', 'kettlebell', ['corpo-todo', 'gluteos', 'posterior-coxa']),
  f('Clean and press com barra', 'barra', ['corpo-todo', 'ombro']),
  f('Arranco (snatch) com barra', 'barra', ['corpo-todo']),
  f('Thruster com halteres', 'halteres', ['corpo-todo', 'quadriceps', 'ombro']),
  f('Burpee', 'livre', ['corpo-todo']),
  f('Turkish get-up com kettlebell', 'kettlebell', ['corpo-todo']),
  f('Farmer walk com halteres', 'halteres', ['corpo-todo', 'antebraco']),
  f('Swing com halter', 'halteres', ['corpo-todo', 'gluteos']),

  // ---------- CARDIO: ESTEIRA ----------
  c('Esteira — caminhada leve', 'esteira'),
  c('Esteira — caminhada inclinada', 'esteira'),
  c('Esteira — corrida moderada', 'esteira'),
  c('Esteira — corrida intervalada (HIIT)', 'esteira'),
  c('Esteira — tiros de sprint', 'esteira'),

  // ---------- CARDIO: BICICLETA ----------
  c('Bicicleta ergométrica horizontal', 'bicicleta'),
  c('Bicicleta ergométrica vertical', 'bicicleta'),
  c('Bicicleta — treino intervalado (spinning)', 'bicicleta'),
  c('Bicicleta — carga constante (steady state)', 'bicicleta'),

  // ---------- CARDIO: ESCADA ----------
  c('Escada ergométrica (StairMaster)', 'escada'),
  c('Escada — subida intervalada', 'escada'),
  c('Escada — ritmo constante', 'escada'),

  // ---------- CARDIO: ELÍPTICO ----------
  c('Elíptico — ritmo constante (steady state)', 'eliptico'),
  c('Elíptico — treino intervalado (HIIT)', 'eliptico'),
  c('Elíptico — marcha ré (reverso)', 'eliptico'),
]
