import { useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate, useParams } from 'react-router-dom'
import { db, uid, type WorkoutTemplateItem } from '../db'
import Header from '../components/Header'
import ExercisePickerSheet from '../components/ExercisePickerSheet'
import type { Exercise } from '../data/types'

export default function WorkoutEditor() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const existing = useLiveQuery(() => (id ? db.templates.get(id) : undefined), [id])

  const [name, setName] = useState('')
  const [items, setItems] = useState<WorkoutTemplateItem[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [loadedExisting, setLoadedExisting] = useState(!isEdit)

  useEffect(() => {
    if (existing && !loadedExisting) {
      setName(existing.name)
      setItems(existing.items)
      setLoadedExisting(true)
    }
  }, [existing, loadedExisting])

  const exercises = useLiveQuery(() => db.exercises.toArray(), [])
  const exerciseMap = useMemo(() => {
    const map = new Map<string, string>()
    exercises?.forEach((e) => map.set(e.id, e.name))
    return map
  }, [exercises])

  function addExercise(exercise: Exercise) {
    setItems((prev) => [
      ...prev,
      {
        exerciseId: exercise.id,
        targetSets: 3,
        targetReps: exercise.kind === 'cardio' ? '20 min' : '8-12',
      },
    ])
    setPickerOpen(false)
  }

  function updateItem(index: number, patch: Partial<WorkoutTemplateItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  async function save() {
    if (!name.trim()) {
      alert('Dê um nome para o treino.')
      return
    }
    if (items.length === 0) {
      alert('Adicione pelo menos um exercício.')
      return
    }
    if (isEdit && id) {
      await db.templates.update(id, { name: name.trim(), items })
    } else {
      await db.templates.add({ id: uid('tpl'), name: name.trim(), items, createdAt: Date.now() })
    }
    navigate('/treinos')
  }

  return (
    <div>
      <Header title={isEdit ? 'Editar treino' : 'Novo treino'} back />
      <div className="px-4 py-4">
        <label className="mb-1 block text-xs text-slate-500">Nome do treino</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Treino A - Peito e Tríceps"
          className="mb-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-600"
        />

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Exercícios ({items.length})</h2>
          <button
            onClick={() => setPickerOpen(true)}
            className="rounded-full bg-cyan-500 px-3 py-1.5 text-xs font-medium text-slate-950"
          >
            + Adicionar
          </button>
        </div>

        <ul className="mb-6 space-y-2">
          {items.map((it, idx) => (
            <li key={idx} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="font-medium text-slate-900 dark:text-slate-100">{exerciseMap.get(it.exerciseId) ?? '...'}</span>
                <button onClick={() => removeItem(idx)} className="text-xs text-red-600 dark:text-red-400">
                  remover
                </button>
              </div>
              <div className="flex gap-3">
                <label className="flex-1 text-xs text-slate-500">
                  Séries
                  <input
                    type="number"
                    min={1}
                    value={it.targetSets}
                    onChange={(e) => updateItem(idx, { targetSets: Number(e.target.value) || 1 })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
                <label className="flex-1 text-xs text-slate-500">
                  Repetições
                  <input
                    value={it.targetReps}
                    onChange={(e) => updateItem(idx, { targetReps: e.target.value })}
                    placeholder="8-12"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
              </div>
            </li>
          ))}
          {items.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-800">
              Nenhum exercício adicionado ainda.
            </p>
          )}
        </ul>

        <button
          onClick={save}
          className="w-full rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 active:scale-[0.98]"
        >
          Salvar treino
        </button>
      </div>

      {pickerOpen && (
        <ExercisePickerSheet onClose={() => setPickerOpen(false)} onPick={addExercise} />
      )}
    </div>
  )
}
