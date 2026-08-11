import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db'
import Header from '../components/Header'

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export default function History() {
  const sessions = useLiveQuery(() => db.sessions.orderBy('date').reverse().toArray(), [])

  return (
    <div>
      <Header title="Histórico" subtitle={sessions ? `${sessions.length} treinos registrados` : undefined} />
      <div className="px-4 py-4">
        {sessions && sessions.length > 0 ? (
          <ul className="space-y-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/historico/${s.id}`}
                  className="block rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 active:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:active:bg-slate-800"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-medium text-slate-900 dark:text-slate-100">{s.templateName}</span>
                    <span className="text-xs text-slate-500">{formatDate(s.date)}</span>
                  </div>
                  <div className="text-xs text-slate-500">{s.entries.length} exercícios</div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-800">
            Nenhum treino registrado ainda.
          </p>
        )}
      </div>
    </div>
  )
}
