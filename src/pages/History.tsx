import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db, type WorkoutSession } from '../db'
import Header from '../components/Header'
import TrainingTimeline from '../components/TrainingTimeline'
import { computeStats, relativeDayLabel, restLabel } from '../lib/stats'
import { CARD_TAP, SECTION_TITLE, TONE } from '../lib/ui'

export default function History() {
  const sessions = useLiveQuery(() => db.sessions.orderBy('date').reverse().toArray(), [])
  const stats = useMemo(() => computeStats(sessions ?? []), [sessions])

  if (!sessions) {
    return <Header title="Progresso" />
  }

  return (
    <div>
      <Header title="Progresso" subtitle={`${stats.total} treinos registrados`} />
      <div className="space-y-4 px-4 py-4">
        {sessions.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <StreakCard
              weekStreak={stats.weekStreak}
              bestWeekStreak={stats.bestWeekStreak}
              dayStreak={stats.dayStreak}
              lastWorkout={stats.lastWorkout}
            />

            <div className="grid grid-cols-3 gap-2">
              <StatTile label="Esta semana" value={stats.thisWeek} tone="blue" />
              <StatTile label="Último mês" value={stats.last30Days} tone="green" />
              <StatTile label="Total" value={stats.total} tone="amber" />
            </div>

            <TrainingTimeline
              trainedDays={stats.trainedDays}
              workoutsByDay={stats.workoutsByDay}
            />

            <Timeline sessions={sessions} />
          </>
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-12 text-center dark:border-slate-700">
      <p className="mb-1 font-semibold text-slate-800 dark:text-slate-200">
        Sua linha do tempo começa aqui
      </p>
      <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
        Registre seu primeiro treino para acompanhar sua sequência.
      </p>
      <Link
        to="/sessao/livre"
        className={`inline-block rounded-xl px-5 py-2.5 text-sm font-semibold ${TONE.blue.solid}`}
      >
        Registrar treino
      </Link>
    </div>
  )
}

function StreakCard({
  weekStreak,
  bestWeekStreak,
  dayStreak,
  lastWorkout,
}: {
  weekStreak: number
  bestWeekStreak: number
  dayStreak: number
  lastWorkout?: number
}) {
  return (
    <div className={`rounded-2xl px-5 py-4 ${TONE.green.solid}`}>
      <div className="flex items-center gap-2 text-sm font-medium opacity-90">
        <FlameIcon className="h-4 w-4" />
        Sequência atual
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold tabular-nums">{weekStreak}</span>
        <span className="text-lg font-semibold">
          {weekStreak === 1 ? 'semana seguida' : 'semanas seguidas'}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium opacity-90">
        <span>Melhor: {bestWeekStreak}</span>
        {dayStreak > 1 && <span>{dayStreak} dias seguidos</span>}
        {lastWorkout && <span>Último: {relativeDayLabel(lastWorkout)}</span>}
      </div>
    </div>
  )
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'blue' | 'green' | 'amber'
}) {
  return (
    <div className={`rounded-2xl border px-3 py-3 text-center ${TONE[tone].soft}`}>
      <div className={`text-2xl font-bold tabular-nums ${TONE[tone].text}`}>{value}</div>
      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{label}</div>
    </div>
  )
}

function monthLabel(ts: number) {
  const label = new Date(ts).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function dayLabel(ts: number) {
  return new Date(ts).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })
}

function Timeline({ sessions }: { sessions: WorkoutSession[] }) {
  return (
    <section>
      <h2 className={`${SECTION_TITLE} mb-3`}>Linha do tempo</h2>
      <div>
        {sessions.map((session, i) => {
          // Sessions run newest first: the month header opens each month, and the rest
          // gap sits below an entry, spanning down to the older one.
          const newer = sessions[i - 1]
          const older = sessions[i + 1]
          const showMonth = i === 0 || monthLabel(newer.date) !== monthLabel(session.date)
          const rest = older ? restLabel(older.date, session.date) : null
          return (
            <div key={session.id}>
              {showMonth && (
                <h3 className="mt-4 mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                  {monthLabel(session.date)}
                </h3>
              )}
              <Link to={`/historico/${session.id}`} className="flex gap-3">
                <div className="flex w-4 shrink-0 flex-col items-center">
                  <span className="mt-4 h-3 w-3 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" />
                  {i < sessions.length - 1 && (
                    <span className="w-px flex-1 bg-slate-200 dark:bg-slate-700" />
                  )}
                </div>
                <div className={`${CARD_TAP} mb-1 flex-1 px-4 py-3`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-50">
                      {session.templateName}
                    </span>
                    <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                      {dayLabel(session.date)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {session.entries.length}{' '}
                    {session.entries.length === 1 ? 'exercício' : 'exercícios'}
                  </div>
                </div>
              </Link>
              {rest && (
                <div className="flex gap-3">
                  <div className="flex w-4 shrink-0 justify-center">
                    <span className="w-px flex-1 bg-slate-200 dark:bg-slate-700" />
                  </div>
                  <span className="py-1 text-[11px] text-slate-400 dark:text-slate-500">{rest}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function FlameIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path
        d="M12 3s5 4 5 8a5 5 0 0 1-10 0c0-1.5.8-2.8 1.5-3.5C9 9 10 10 10 11c0-3 2-6 2-8Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
