import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db'
import Header from '../components/Header'
import { CARD, SECTION_TITLE, TONE } from '../lib/ui'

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
  const navigate = useNavigate()
  const session = useLiveQuery(() => (id ? db.sessions.get(id) : undefined), [id])
  const exercises = useLiveQuery(() => db.exercises.toArray(), [])
  const exerciseMap = new Map((exercises ?? []).map((e) => [e.id, e]))

  async function remove() {
    if (!session) return
    if (confirm('Excluir este registro de treino?')) {
      await db.sessions.delete(session.id)
      navigate('/historico')
    }
  }

  if (!session) {
    return <Header title="Treino" back />
  }

  const totalSets = session.entries.reduce((sum, e) => sum + (e.sets?.length ?? 0), 0)
  const totalVolume = session.entries.reduce(
    (sum, e) => sum + (e.sets ?? []).reduce((s, set) => s + set.reps * set.weight, 0),
    0,
  )
  const cardioMin = session.entries.reduce((sum, e) => sum + (e.cardio?.durationMin ?? 0), 0)

  return (
    <div>
      <Header title={session.templateName} subtitle={formatDate(session.date)} back />
      <div className="space-y-4 px-4 py-4">
        <div className="grid grid-cols-3 gap-2">
          <Summary label="Séries" value={String(totalSets)} tone="blue" />
          <Summary
            label="Volume"
            value={totalVolume > 0 ? `${Math.round(totalVolume)} kg` : '—'}
            tone="green"
          />
          <Summary label="Cardio" value={cardioMin > 0 ? `${cardioMin} min` : '—'} tone="red" />
        </div>

        <section>
          <h2 className={`${SECTION_TITLE} mb-2`}>Exercícios</h2>
          <div className="space-y-2">
            {session.entries.map((entry, idx) => {
              const ex = exerciseMap.get(entry.exerciseId)
              const tone = entry.kind === 'cardio' ? TONE.red : TONE.blue
              return (
                <div key={idx} className={`${CARD} px-4 py-3`}>
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${tone.chip}`}
                    >
                      {entry.kind === 'cardio' ? 'cardio' : 'força'}
                    </span>
                    <span className="truncate font-medium text-slate-900 dark:text-slate-50">
                      {ex?.name ?? 'Exercício'}
                    </span>
                  </div>
                  {entry.kind === 'forca' ? (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <th className="font-medium">Série</th>
                          <th className="font-medium">Reps</th>
                          <th className="font-medium">Carga</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.sets?.map((s, si) => (
                          <tr key={si} className="text-slate-700 tabular-nums dark:text-slate-200">
                            <td className="py-0.5 text-slate-400 dark:text-slate-500">{si + 1}</td>
                            <td className="py-0.5 font-semibold">{s.reps}</td>
                            <td className="py-0.5 font-semibold">{s.weight} kg</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-sm font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                      {entry.cardio?.durationMin ?? 0} min
                      {entry.cardio?.distanceKm ? ` · ${entry.cardio.distanceKm} km` : ''}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {session.notes && (
          <div className={`${CARD} px-4 py-3`}>
            <div className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Observações
            </div>
            <div className="text-sm text-slate-700 dark:text-slate-200">{session.notes}</div>
          </div>
        )}

        <button
          onClick={remove}
          className={`w-full rounded-xl border py-3 text-sm font-semibold ${TONE.red.soft} ${TONE.red.text}`}
        >
          Excluir registro
        </button>
      </div>
    </div>
  )
}

function Summary({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: 'blue' | 'green' | 'red'
}) {
  return (
    <div className={`rounded-2xl border px-3 py-3 text-center ${TONE[tone].soft}`}>
      <div className={`text-lg font-bold tabular-nums ${TONE[tone].text}`}>{value}</div>
      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{label}</div>
    </div>
  )
}
