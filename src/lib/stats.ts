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
  /** Rolling 30-day window — what "no último mês" means to a person. */
  last30Days: number
  firstWorkout?: number
  trainedDays: Set<number>
  /** How many sessions were logged on each trained day. */
  workoutsByDay: Map<number, number>
  lastWorkout?: number
}

export function computeStats(sessions: WorkoutSession[]): WorkoutStats {
  const trainedDays = new Set(sessions.map((s) => startOfDay(s.date)))
  const workoutsByDay = new Map<number, number>()
  for (const s of sessions) {
    const day = startOfDay(s.date)
    workoutsByDay.set(day, (workoutsByDay.get(day) ?? 0) + 1)
  }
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
    last30Days: sessions.filter((s) => s.date >= today - 29 * DAY_MS).length,
    trainedDays,
    workoutsByDay,
    lastWorkout: sessions.length > 0 ? Math.max(...sessions.map((s) => s.date)) : undefined,
    firstWorkout: sessions.length > 0 ? Math.min(...sessions.map((s) => s.date)) : undefined,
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
/** An unbroken run of days ending today, oldest first. */
export function buildDayRange(days: number): number[] {
  const today = startOfDay(Date.now())
  const range: number[] = []
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today)
    day.setDate(day.getDate() - i)
    range.push(startOfDay(day))
  }
  return range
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
