import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db'

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export default function Home() {
  const templates = useLiveQuery(() => db.templates.orderBy('createdAt').reverse().toArray(), [])
  const recentSessions = useLiveQuery(
    () => db.sessions.orderBy('date').reverse().limit(5).toArray(),
    [],
  )
  const sessionCount = useLiveQuery(() => db.sessions.count(), [])

  return (
    <div className="px-4 py-5">
      <p className="text-sm text-slate-500">Bem-vindo de volta</p>
      <h1 className="mb-5 text-2xl font-bold">Meus Treinos</h1>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link
          to="/sessao/livre"
          className="rounded-2xl bg-cyan-500 px-4 py-4 text-slate-950 shadow-lg shadow-cyan-500/20 active:scale-[0.98]"
        >
          <div className="text-sm font-medium opacity-80">Registrar</div>
          <div className="text-lg font-bold">Treino livre</div>
        </Link>
        <Link
          to="/treinos/novo"
          className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-4 active:scale-[0.98]"
        >
          <div className="text-sm font-medium text-slate-400">Criar</div>
          <div className="text-lg font-bold">Novo treino</div>
        </Link>
      </div>

      <div className="mb-6 flex justify-between text-sm text-slate-500">
        <span>{sessionCount ?? 0} treinos registrados</span>
        <Link to="/historico" className="text-cyan-400">
          ver histórico
        </Link>
      </div>

      <section className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300">Meus modelos de treino</h2>
          <Link to="/treinos" className="text-xs text-cyan-400">
            ver todos
          </Link>
        </div>
        {templates && templates.length > 0 ? (
          <ul className="space-y-2">
            {templates.slice(0, 4).map((t) => (
              <li key={t.id}>
                <Link
                  to={`/treinos/${t.id}/iniciar`}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 active:bg-slate-800"
                >
                  <div>
                    <div className="font-medium">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.items.length} exercícios</div>
                  </div>
                  <span className="text-cyan-400 text-sm">Iniciar</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-sm text-slate-500">
            Você ainda não criou nenhum treino. Toque em "Novo treino" para montar o seu.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-300">Últimos treinos registrados</h2>
        {recentSessions && recentSessions.length > 0 ? (
          <ul className="space-y-2">
            {recentSessions.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/historico/${s.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 active:bg-slate-800"
                >
                  <div>
                    <div className="font-medium">{s.templateName}</div>
                    <div className="text-xs text-slate-500">{s.entries.length} exercícios</div>
                  </div>
                  <span className="text-xs text-slate-500">{formatDate(s.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-sm text-slate-500">
            Nenhum treino registrado ainda.
          </p>
        )}
      </section>
    </div>
  )
}
