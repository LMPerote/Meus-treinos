import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useParams } from 'react-router-dom'
import { db, uid, type CardioLog, type SessionEntry, type StrengthSet } from '../db'
import Header from '../components/Header'
import ExercisePickerSheet from '../components/ExercisePickerSheet'
import type { Exercise } from '../data/types'

interface LiveEntry extends SessionEntry {
  exerciseName: string
}

export default function SessionLogger() {
  const { id } = useParams()
  const navigate = useNavigate()
  const template = useLiveQuery(() => (id ? db.templates.get(id) : undefined), [id])
  const exercises = useLiveQuery(() => db.exercises.toArray(), [])

  const [templateName, setTemplateName] = useState(id ? '' : 'Treino livre')
  const [entries, setEntries] = useState<LiveEntry[]>([])
  const [initialized, setInitialized] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (initialized || !exercises) return
    if (id) {
      if (!template) return
      const exMap = new Map(exercises.map((e) => [e.id, e]))
      const built: LiveEntry[] = template.items
        .map((item) => {
          const ex = exMap.get(item.exerciseId)
          if (!ex) return null
          if (ex.kind === 'cardio') {
            return {
              exerciseId: ex.id,
              exerciseName: ex.name,
              kind: 'cardio',
              cardio: { durationMin: 0 },
            } as LiveEntry
          }
          const sets: StrengthSet[] = Array.from({ length: item.targetSets }, () => ({
            reps: 0,
            weight: 0,
          }))
          return { exerciseId: ex.id, exerciseName: ex.name, kind: 'forca', sets } as LiveEntry
        })
        .filter((e): e is LiveEntry => e !== null)
      setTemplateName(template.name)
      setEntries(built)
      setInitialized(true)
    } else {
      setInitialized(true)
    }
  }, [id, template, exercises, initialized])

  function addExercise(exercise: Exercise) {
    setEntries((prev) => [
      ...prev,
      exercise.kind === 'cardio'
        ? { exerciseId: exercise.id, exerciseName: exercise.name, kind: 'cardio', cardio: { durationMin: 0 } }
        : {
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            kind: 'forca',
            sets: [{ reps: 0, weight: 0 }],
          },
    ])
    setPickerOpen(false)
  }

  function removeEntry(idx: number) {
    setEntries((prev) => prev.filter((_, i) => i !== idx))
  }

  function addSet(idx: number) {
    setEntries((prev) =>
      prev.map((e, i) =>
        i === idx ? { ...e, sets: [...(e.sets ?? []), { reps: 0, weight: 0 }] } : e,
      ),
    )
  }

  function removeSet(idx: number, setIdx: number) {
    setEntries((prev) =>
      prev.map((e, i) =>
        i === idx ? { ...e, sets: (e.sets ?? []).filter((_, si) => si !== setIdx) } : e,
      ),
    )
  }

  function updateSet(idx: number, setIdx: number, patch: Partial<StrengthSet>) {
    setEntries((prev) =>
      prev.map((e, i) =>
        i === idx
          ? {
              ...e,
              sets: (e.sets ?? []).map((s, si) => (si === setIdx ? { ...s, ...patch } : s)),
            }
          : e,
      ),
    )
  }

  function updateCardio(idx: number, patch: Partial<CardioLog>) {
    setEntries((prev) =>
      prev.map((e, i) =>
        i === idx ? { ...e, cardio: { durationMin: 0, ...e.cardio, ...patch } } : e,
      ),
    )
  }

  async function finish() {
    if (entries.length === 0) {
      alert('Adicione ao menos um exercício antes de finalizar.')
      return
    }
    await db.sessions.add({
      id: uid('ses'),
      templateId: id,
      templateName,
      date: Date.now(),
      notes: notes.trim() || undefined,
      entries: entries.map(({ exerciseName, ...rest }) => rest),
    })
    navigate('/historico')
  }

  return (
    <div>
      <Header title={templateName || 'Registrar treino'} subtitle="Sessão em andamento" back />
      <div className="px-4 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Exercícios</h2>
          <button
            onClick={() => setPickerOpen(true)}
            className="rounded-full bg-cyan-500 px-3 py-1.5 text-xs font-medium text-slate-950"
          >
            + Adicionar
          </button>
        </div>

        <div className="space-y-4">
          {entries.map((entry, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-start justify-between">
                <span className="font-medium text-slate-900 dark:text-slate-100">{entry.exerciseName}</span>
                <button onClick={() => removeEntry(idx)} className="text-xs text-red-600 dark:text-red-400">
                  remover
                </button>
              </div>

              {entry.kind === 'forca' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-[2rem_1fr_1fr_auto] gap-2 text-[11px] text-slate-500">
                    <span>Série</span>
                    <span>Reps</span>
                    <span>Carga (kg)</span>
                    <span></span>
                  </div>
                  {entry.sets?.map((s, si) => (
                    <div key={si} className="grid grid-cols-[2rem_1fr_1fr_auto] items-center gap-2">
                      <span className="text-sm text-slate-500 dark:text-slate-400">{si + 1}</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={s.reps || ''}
                        onChange={(e) => updateSet(idx, si, { reps: Number(e.target.value) || 0 })}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-center text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                      />
                      <input
                        type="number"
                        inputMode="decimal"
                        value={s.weight || ''}
                        onChange={(e) => updateSet(idx, si, { weight: Number(e.target.value) || 0 })}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-center text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                      />
                      <button
                        onClick={() => removeSet(idx, si)}
                        className="text-slate-400 dark:text-slate-600"
                        aria-label="Remover série"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addSet(idx)}
                    className="mt-1 w-full rounded-lg border border-dashed border-slate-300 py-2 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400"
                  >
                    + Adicionar série
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <label className="flex-1 text-xs text-slate-500">
                    Duração (min)
                    <input
                      type="number"
                      inputMode="numeric"
                      value={entry.cardio?.durationMin || ''}
                      onChange={(e) => updateCardio(idx, { durationMin: Number(e.target.value) || 0 })}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </label>
                  <label className="flex-1 text-xs text-slate-500">
                    Distância (km)
                    <input
                      type="number"
                      inputMode="decimal"
                      value={entry.cardio?.distanceKm || ''}
                      onChange={(e) =>
                        updateCardio(idx, { distanceKm: Number(e.target.value) || undefined })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </label>
                </div>
              )}
            </div>
          ))}
          {entries.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-800">
              Nenhum exercício adicionado. Toque em "+ Adicionar".
            </p>
          )}
        </div>

        <label className="mt-5 mb-1 block text-xs text-slate-500">Observações (opcional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="mb-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600"
          placeholder="Como se sentiu, recordes, etc."
        />

        <button
          onClick={finish}
          className="w-full rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 active:scale-[0.98]"
        >
          Finalizar treino
        </button>
      </div>

      {pickerOpen && (
        <ExercisePickerSheet onClose={() => setPickerOpen(false)} onPick={addExercise} />
      )}
    </div>
  )
}
