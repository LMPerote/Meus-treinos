import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db'
import Header from '../components/Header'
import { CARD, TONE } from '../lib/ui'

export default function Workouts() {
  const templates = useLiveQuery(() => db.templates.orderBy('createdAt').reverse().toArray(), [])

  async function remove(id: string, name: string) {
    if (confirm(`Excluir "${name}"? Isso não apaga o histórico já registrado.`)) {
      await db.templates.delete(id)
    }
  }

  return (
    <div>
      <Header
        title="Meus Treinos"
        subtitle={templates ? `${templates.length} modelos salvos` : undefined}
        action={
          <Link
            to="/treinos/novo"
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${TONE.blue.solid}`}
          >
            + Novo
          </Link>
        }
      />
      <div className="px-4 py-4">
        {templates && templates.length > 0 ? (
          <ul className="space-y-3">
            {templates.map((t) => (
              <li key={t.id} className={`${CARD} px-4 py-4`}>
                <div className="mb-3">
                  <div className="font-semibold text-slate-900 dark:text-slate-50">{t.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.items.length} {t.items.length === 1 ? 'exercício' : 'exercícios'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/treinos/${t.id}/iniciar`}
                    className={`flex-1 rounded-xl py-2.5 text-center text-sm font-semibold ${TONE.green.solid}`}
                  >
                    Iniciar treino
                  </Link>
                  <Link
                    to={`/treinos/${t.id}/editar`}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => remove(t.id, t.name)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium ${TONE.red.soft} ${TONE.red.text}`}
                    aria-label={`Excluir ${t.name}`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-12 text-center dark:border-slate-700">
            <p className="mb-1 font-semibold text-slate-800 dark:text-slate-200">
              Nenhum treino montado
            </p>
            <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
              Monte um treino com seus exercícios para repetir sempre que quiser.
            </p>
            <Link
              to="/treinos/novo"
              className={`inline-block rounded-xl px-5 py-2.5 text-sm font-semibold ${TONE.blue.solid}`}
            >
              Criar meu primeiro treino
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function TrashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
