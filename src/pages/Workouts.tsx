import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db'
import Header from '../components/Header'

export default function Workouts() {
  const templates = useLiveQuery(() => db.templates.orderBy('createdAt').reverse().toArray(), [])

  async function remove(id: string) {
    if (confirm('Excluir este treino? Isso não apaga o histórico já registrado.')) {
      await db.templates.delete(id)
    }
  }

  return (
    <div>
      <Header
        title="Meus Treinos"
        action={
          <Link
            to="/treinos/novo"
            className="rounded-full bg-cyan-500 px-3 py-1.5 text-sm font-medium text-slate-950"
          >
            + Novo
          </Link>
        }
      />
      <div className="px-4 py-4">
        {templates && templates.length > 0 ? (
          <ul className="space-y-2">
            {templates.map((t) => (
              <li key={t.id} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">{t.name}</div>
                    <div className="text-xs text-slate-500">{t.items.length} exercícios</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/treinos/${t.id}/iniciar`}
                    className="flex-1 rounded-lg bg-cyan-500 py-2 text-center text-sm font-medium text-slate-950"
                  >
                    Iniciar
                  </Link>
                  <Link
                    to={`/treinos/${t.id}/editar`}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm text-slate-700 dark:border-slate-700 dark:text-slate-300"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => remove(t.id)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-red-600 dark:border-slate-700 dark:text-red-400"
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-800">
            Nenhum treino criado ainda.
            <br />
            Toque em "+ Novo" para montar seu primeiro treino.
          </p>
        )}
      </div>
    </div>
  )
}
