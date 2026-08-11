import type { WorkoutSession } from '../db'

const DAY_MS = 24 * 60 * 60 * 1000

/** Local-midnight timestamp for a date, so day math ignores the time of day. */
export function startOfDay(value: number | Date): number {
  const d = new Date(value)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Monday-based start of the week containing `value`. */
export function startOfWeek(value: number | Date): number {
  const d = new Date(startOfDay(value))
  const weekday = (d.getDay() + 6) % 7 // 0 = Monday
  d.setDate(d.getDate() - weekday)
  return d.getTime()
}

export function daysBetween(from: number, to: number): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS)
}

export interface WorkoutStats {
  total: number
  /** Consecutive calendar days trained, counting back from today (or yesterday). */
  dayStreak: number
  /** Consecutive weeks with at least one workout, counting back from this week. */
  weekStreak: number
  bestWeekStreak: number
  thisWeek: number
  thisMonth: number
  trainedDays: Set<number>
  lastWorkout?: number
}

export function computeStats(sessions: WorkoutSession[]): WorkoutStats {
  const trainedDays = new Set(sessions.map((s) => startOfDay(s.date)))
  const trainedWeeks = new Set(sessions.map((s) => startOfWeek(s.date)))
  const today = startOfDay(Date.now())
  const thisWeekStart = startOfWeek(Date.now())

  // A streak stays alive while today is still open, so start from yesterday when
  // today has no workout yet.
  let dayStreak = 0
  let cursor = trainedDays.has(today) ? today : today - DAY_MS
  while (trainedDays.has(cursor)) {
    dayStreak++
    cursor -= DAY_MS
  }

  const monthStart = new Date()
  monthStart.setDate(1)
  const thisMonthStart = startOfDay(monthStart)

  return {
    total: sessions.length,
    dayStreak,
    weekStreak: countWeekStreak(trainedWeeks, thisWeekStart),
    bestWeekStreak: computeBestWeekStreak(trainedWeeks),
    thisWeek: sessions.filter((s) => s.date >= thisWeekStart).length,
    thisMonth: sessions.filter((s) => s.date >= thisMonthStart).length,
    trainedDays,
    lastWorkout: sessions.length > 0 ? Math.max(...sessions.map((s) => s.date)) : undefined,
  }
}

function countWeekStreak(trainedWeeks: Set<number>, thisWeekStart: number): number {
  // An empty current week does not break the streak — the week is not over yet.
  let cursor = trainedWeeks.has(thisWeekStart) ? thisWeekStart : previousWeek(thisWeekStart)
  let streak = 0
  while (trainedWeeks.has(cursor)) {
    streak++
    cursor = previousWeek(cursor)
  }
  return streak
}

function computeBestWeekStreak(trainedWeeks: Set<number>): number {
  const weeks = [...trainedWeeks].sort((a, b) => a - b)
  let best = 0
  let run = 0
  let previous: number | undefined
  for (const week of weeks) {
    run = previous !== undefined && week === nextWeek(previous) ? run + 1 : 1
    best = Math.max(best, run)
    previous = week
  }
  return best
}

function previousWeek(weekStart: number): number {
  const d = new Date(weekStart)
  d.setDate(d.getDate() - 7)
  return d.getTime()
}

function nextWeek(weekStart: number): number {
  const d = new Date(weekStart)
  d.setDate(d.getDate() + 7)
  return d.getTime()
}

/** Rows of 7 days (Mon–Sun), oldest week first, ending on the week containing today. */
export function buildDayGrid(weeks: number): number[][] {
  const thisWeekStart = startOfWeek(Date.now())
  const rows: number[][] = []
  for (let w = weeks - 1; w >= 0; w--) {
    const weekStart = new Date(thisWeekStart)
    weekStart.setDate(weekStart.getDate() - w * 7)
    const row: number[] = []
    for (let d = 0; d < 7; d++) {
      const day = new Date(weekStart)
      day.setDate(day.getDate() + d)
      row.push(startOfDay(day))
    }
    rows.push(row)
  }
  return rows
}

/** "há 3 dias", "ontem", "hoje" */
export function relativeDayLabel(ts: number): string {
  const diff = daysBetween(ts, Date.now())
  if (diff <= 0) return 'hoje'
  if (diff === 1) return 'ontem'
  return `há ${diff} dias`
}

export function restLabel(previous: number, current: number): string | null {
  const gap = daysBetween(previous, current)
  if (gap <= 1) return null
  const days = gap - 1
  return days === 1 ? '1 dia de descanso' : `${days} dias de descanso`
}
