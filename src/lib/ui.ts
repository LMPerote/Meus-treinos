/**
 * Semantic colour system. Each tone carries a meaning across the whole app, so a
 * colour always says the same thing wherever it shows up:
 *
 *   blue  — ação principal, navegação, região superior do corpo
 *   green — progresso, sequência, dia treinado, concluir
 *   amber — destaque e grupos complementares
 *   red   — cardio (batimento) e ações que apagam algo
 *
 * Tailwind only keeps classes it can find as complete strings, so every variant is
 * written out in full rather than assembled at runtime.
 */
export type Tone = 'blue' | 'green' | 'amber' | 'red'

interface ToneStyles {
  /** Filled button / hero surface. */
  solid: string
  /** Tinted surface for cards and panels. */
  soft: string
  /** Small pill used for tags. */
  chip: string
  /** Coloured label text on a neutral surface. */
  text: string
  /** Selected state for a filter chip. */
  chipActive: string
}

export const TONE: Record<Tone, ToneStyles> = {
  blue: {
    solid: 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 dark:bg-blue-500 dark:shadow-blue-500/20',
    soft: 'border-blue-200 bg-blue-50 dark:border-blue-500/25 dark:bg-blue-500/10',
    chip: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    text: 'text-blue-600 dark:text-blue-400',
    chipActive: 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  },
  green: {
    solid: 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 dark:bg-emerald-500 dark:shadow-emerald-500/20',
    soft: 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/25 dark:bg-emerald-500/10',
    chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    text: 'text-emerald-600 dark:text-emerald-400',
    chipActive: 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  amber: {
    solid: 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25 dark:bg-amber-400',
    soft: 'border-amber-200 bg-amber-50 dark:border-amber-500/25 dark:bg-amber-500/10',
    chip: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    text: 'text-amber-600 dark:text-amber-400',
    chipActive: 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  },
  red: {
    solid: 'bg-red-600 text-white shadow-lg shadow-red-600/25 dark:bg-red-500 dark:shadow-red-500/20',
    soft: 'border-red-200 bg-red-50 dark:border-red-500/25 dark:bg-red-500/10',
    chip: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
    text: 'text-red-600 dark:text-red-400',
    chipActive: 'border-red-500 bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  },
}

/** Neutral card used everywhere content sits on the page background. */
export const CARD = 'rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'

/** Same as CARD but reacting to touch, for rows that navigate somewhere. */
export const CARD_TAP = `${CARD} active:bg-slate-50 dark:active:bg-slate-800`

export const INPUT =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-600'

export const LABEL = 'mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400'

export const SECTION_TITLE = 'text-sm font-semibold text-slate-800 dark:text-slate-200'

/** Cardio reads as red (heart rate); everything else is strength work. */
export function toneForKind(kind: 'forca' | 'cardio'): Tone {
  return kind === 'cardio' ? 'red' : 'blue'
}
