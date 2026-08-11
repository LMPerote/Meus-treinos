import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db, PROFILE_ID } from '../db'
import ThemeToggle from '../components/ThemeToggle'
import { computeStats, relativeDayLabel } from '../lib/stats'
import { CARD, CARD_TAP, SECTION_TITLE, TONE } from '../lib/ui'

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export default function Home() {
  const templates = useLiveQuery(() => db.templates.orderBy('createdAt').reverse().toArray(), [])
  const sessions = useLiveQuery(() => db.sessions.orderBy('date').reverse().toArray(), [])
  const profile = useLiveQuery(() => db.profile.get(PROFILE_ID), [])
  const stats = useMemo(() => computeStats(sessions ?? []), [sessions])
  const recent = sessions?.slice(0, 4)

  return (
    <div className="px-4 py-5">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {greeting()}
            {profile?.name ? `, ${profile.name}` : ''}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Meus Treinos
          </h1>
        </div>
        <ThemeToggle />
      </div>

      <MonthCounter count={stats.last30Days} />

      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link
          to="/sessao/livre"
          className={`rounded-2xl px-4 py-4 transition-transform active:scale-[0.98] ${TONE.blue.solid}`}
        >
          <div className="text-xs font-medium opacity-90">Registrar</div>
          <div className="text-lg font-bold">Treino livre</div>
        </Link>
        <Link
          to="/treinos/novo"
          className={`${CARD} px-4 py-4 transition-transform active:scale-[0.98]`}
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Criar</div>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-50">Novo treino</div>
        </Link>
      </div>

      {stats.total > 0 && (
        <Link to="/historico" className={`${CARD_TAP} mb-6 flex items-center gap-3 px-4 py-3`}>
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONE.green.chip}`}
          >
            <FlameIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-slate-900 dark:text-slate-50">
              {stats.weekStreak} {stats.weekStreak === 1 ? 'semana seguida' : 'semanas seguidas'}
            </div>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
              {stats.total} treinos · último {relativeDayLabel(stats.lastWorkout!)}
            </div>
          </div>
          <span className={`shrink-0 text-sm font-medium ${TONE.blue.text}`}>ver →</span>
        </Link>
      )}

      <section className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className={SECTION_TITLE}>Meus treinos</h2>
          <Link to="/treinos" className={`text-xs font-medium ${TONE.blue.text}`}>
            ver todos
          </Link>
        </div>
        {templates && templates.length > 0 ? (
          <ul className="space-y-2">
            {templates.slice(0, 4).map((t) => (
              <li key={t.id}>
                <Link
                  to={`/treinos/${t.id}/iniciar`}
                  className={`${CARD_TAP} flex items-center justify-between px-4 py-3`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900 dark:text-slate-50">
                      {t.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.items.length} exercícios
                    </div>
                  </div>
                  <span
                    className={`ml-3 shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${TONE.green.chip}`}
                  >
                    Iniciar
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyHint>
            Você ainda não montou nenhum treino. Toque em "Novo treino" para criar o seu.
          </EmptyHint>
        )}
      </section>

      <section>
        <h2 className={`${SECTION_TITLE} mb-2`}>Últimos treinos</h2>
        {recent && recent.length > 0 ? (
          <ul className="space-y-2">
            {recent.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/historico/${s.id}`}
                  className={`${CARD_TAP} flex items-center justify-between px-4 py-3`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900 dark:text-slate-50">
                      {s.templateName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {s.entries.length} {s.entries.length === 1 ? 'exercício' : 'exercícios'}
                    </div>
                  </div>
                  <span className="ml-3 shrink-0 text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(s.date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyHint>Nenhum treino registrado ainda.</EmptyHint>
        )}
      </section>
    </div>
  )
}

/** "No último mês" — the headline number, in a ring the user can read at a glance. */
function MonthCounter({ count }: { count: number }) {
  return (
    <div className={`${CARD} mb-6 flex flex-col items-center px-4 py-6`}>
      <p className="mb-4 text-sm font-medium text-slate-500 dark:text-slate-400">No último mês</p>
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="10"
            className="stroke-emerald-100 dark:stroke-emerald-500/15"
          />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 54}
            strokeDashoffset={2 * Math.PI * 54 * (1 - Math.min(count, 20) / 20)}
            className="stroke-emerald-500 transition-[stroke-dashoffset] duration-700"
          />
        </svg>
        <span className="text-5xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
          {count}
        </span>
      </div>
      <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">treinos feitos</p>
    </div>
  )
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
      {children}
    </p>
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
