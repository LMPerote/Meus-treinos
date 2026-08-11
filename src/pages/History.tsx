import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db, type WorkoutSession } from '../db'
import Header from '../components/Header'
import TrainingTimeline from '../components/TrainingTimeline'
import { computeStats, relativeDayLabel, restLabel } from '../lib/stats'

export default function History() {
  const sessions = useLiveQuery(() => db.sessions.orderBy('date').reverse().toArray(), [])
  const stats = useMemo(() => computeStats(sessions ?? []), [sessions])

  if (!sessions) {
    return <Header title="Progresso" />
  }

  return (
    <div>
      <Header title="Progresso" subtitle={`${stats.total} treinos registrados`} />
      <div className="space-y-5 px-4 py-4">
        {sessions.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <StreakCard
              weekStreak={stats.weekStreak}
              bestWeekStreak={stats.bestWeekStreak}
              lastWorkout={stats.lastWorkout}
              dayStreak={stats.dayStreak}
            />

            <div className="grid grid-cols-3 gap-2">
              <StatTile label="Esta semana" value={stats.thisWeek} />
              <StatTile label="Este mês" value={stats.thisMonth} />
              <StatTile label="Total" value={stats.total} />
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
    <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-12 text-center dark:border-slate-800">
      <p className="mb-1 font-medium text-slate-700 dark:text-slate-300">
        Sua linha do tempo começa aqui
      </p>
      <p className="mb-4 text-sm text-slate-500">
        Registre seu primeiro treino para começar a acompanhar sua sequência.
      </p>
      <Link
        to="/sessao/livre"
        className="inline-block rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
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
    <div className="rounded-2xl bg-cyan-500 px-5 py-4 text-slate-950 shadow-lg shadow-cyan-500/20">
      <div className="text-sm font-medium opacity-80">Sequência atual</div>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold tabular-nums">{weekStreak}</span>
        <span className="text-lg font-semibold">
          {weekStreak === 1 ? 'semana seguida' : 'semanas seguidas'}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium opacity-80">
        <span>Melhor sequência: {bestWeekStreak}</span>
        {dayStreak > 1 && <span>{dayStreak} dias seguidos</span>}
        {lastWorkout && <span>Último treino: {relativeDayLabel(lastWorkout)}</span>}
      </div>
    </div>
  )
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-center dark:border-slate-800 dark:bg-slate-900">
      <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
        {value}
      </div>
      <div className="text-[11px] text-slate-500">{label}</div>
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
      <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
        Linha do tempo
      </h2>
      <div className="space-y-1">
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
                <h3 className="mt-4 mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase dark:text-slate-600">
                  {monthLabel(session.date)}
                </h3>
              )}
              <Link to={`/historico/${session.id}`} className="flex gap-3">
                <div className="flex w-4 shrink-0 flex-col items-center">
                  <span className="mt-4 h-3 w-3 shrink-0 rounded-full bg-cyan-500 ring-4 ring-cyan-500/15" />
                  {i < sessions.length - 1 && (
                    <span className="w-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  )}
                </div>
                <div className="mb-1 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 active:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:active:bg-slate-800">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {session.templateName}
                    </span>
                    <span className="shrink-0 text-xs text-slate-500">{dayLabel(session.date)}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {session.entries.length}{' '}
                    {session.entries.length === 1 ? 'exercício' : 'exercícios'}
                  </div>
                </div>
              </Link>
              {rest && (
                <div className="flex gap-3">
                  <div className="flex w-4 shrink-0 justify-center">
                    <span className="w-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  </div>
                  <span className="py-1 text-[11px] text-slate-400 dark:text-slate-600">{rest}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
