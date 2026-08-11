import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router-dom'
import { db } from '../db'
import Header from '../components/Header'

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export default function SessionDetail() {
  const { id } = useParams()
  const session = useLiveQuery(() => (id ? db.sessions.get(id) : undefined), [id])
  const exercises = useLiveQuery(() => db.exercises.toArray(), [])
  const exerciseMap = new Map((exercises ?? []).map((e) => [e.id, e]))

  async function remove() {
    if (!session) return
    if (confirm('Excluir este registro de treino?')) {
      await db.sessions.delete(session.id)
      history.back()
    }
  }

  if (!session) {
    return (
      <div>
        <Header title="Treino" back />
      </div>
    )
  }

  return (
    <div>
      <Header title={session.templateName} subtitle={formatDate(session.date)} back />
      <div className="px-4 py-4">
        <div className="space-y-3">
          {session.entries.map((entry, idx) => {
            const ex = exerciseMap.get(entry.exerciseId)
            return (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-2 font-medium text-slate-900 dark:text-slate-100">{ex?.name ?? 'Exercício'}</div>
                {entry.kind === 'forca' ? (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] text-slate-500">
                        <th className="font-normal">Série</th>
                        <th className="font-normal">Reps</th>
                        <th className="font-normal">Carga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entry.sets?.map((s, si) => (
                        <tr key={si} className="text-slate-700 dark:text-slate-300">
                          <td className="py-0.5">{si + 1}</td>
                          <td className="py-0.5">{s.reps}</td>
                          <td className="py-0.5">{s.weight} kg</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-sm text-slate-700 dark:text-slate-300">
                    {entry.cardio?.durationMin ?? 0} min
                    {entry.cardio?.distanceKm ? ` · ${entry.cardio.distanceKm} km` : ''}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {session.notes && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-1 text-xs text-slate-500">Observações</div>
            <div className="text-sm text-slate-700 dark:text-slate-300">{session.notes}</div>
          </div>
        )}

        <button
          onClick={remove}
          className="mt-6 w-full rounded-xl border border-red-300 py-3 text-sm font-medium text-red-600 dark:border-red-900 dark:text-red-400"
        >
          Excluir registro
        </button>
      </div>
    </div>
  )
}
