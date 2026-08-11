import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, PROFILE_ID, saveProfile } from '../db'
import Header from '../components/Header'
import { computeStats } from '../lib/stats'
import { clearEverything, clearHistory, downloadBackup, restoreBackup } from '../lib/backup'
import { getTheme, setTheme, type Theme } from '../lib/theme'
import { CARD, INPUT, LABEL, SECTION_TITLE, TONE } from '../lib/ui'

export default function Account() {
  const profile = useLiveQuery(() => db.profile.get(PROFILE_ID), [])
  const sessions = useLiveQuery(() => db.sessions.toArray(), [])
  const templateCount = useLiveQuery(() => db.templates.count(), [])
  const stats = useMemo(() => computeStats(sessions ?? []), [sessions])

  const [name, setName] = useState('')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [goal, setGoal] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)

  useEffect(() => {
    if (!profile || loaded) return
    setName(profile.name ?? '')
    setWeight(profile.weightKg ? String(profile.weightKg) : '')
    setHeight(profile.heightCm ? String(profile.heightCm) : '')
    setGoal(profile.goal ?? '')
    setLoaded(true)
  }, [profile, loaded])

  async function save() {
    await saveProfile({
      name: name.trim() || undefined,
      weightKg: weight ? Number(weight) : undefined,
      heightCm: height ? Number(height) : undefined,
      goal: goal.trim() || undefined,
    })
    setSavedAt(Date.now())
    setTimeout(() => setSavedAt(null), 2500)
  }

  return (
    <div>
      <Header title="Conta" subtitle="Seu perfil e seus dados" />
      <div className="space-y-5 px-4 py-4">
        <ProfileSummary
          name={name}
          total={stats.total}
          since={stats.firstWorkout ?? profile?.createdAt}
        />

        <section>
          <h2 className={`${SECTION_TITLE} mb-2`}>Perfil</h2>
          <div className={`${CARD} space-y-3 px-4 py-4`}>
            <div>
              <label className={LABEL} htmlFor="acc-name">
                Nome
              </label>
              <input
                id="acc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como quer ser chamado"
                className={INPUT}
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className={LABEL} htmlFor="acc-weight">
                  Peso (kg)
                </label>
                <input
                  id="acc-weight"
                  type="number"
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="75"
                  className={INPUT}
                />
              </div>
              <div className="flex-1">
                <label className={LABEL} htmlFor="acc-height">
                  Altura (cm)
                </label>
                <input
                  id="acc-height"
                  type="number"
                  inputMode="numeric"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="178"
                  className={INPUT}
                />
              </div>
            </div>
            <div>
              <label className={LABEL} htmlFor="acc-goal">
                Objetivo
              </label>
              <input
                id="acc-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Ex: ganhar massa, perder peso, condicionamento"
                className={INPUT}
              />
            </div>
            <button
              onClick={save}
              className={`w-full rounded-xl py-3 text-sm font-semibold transition-transform active:scale-[0.98] ${TONE.blue.solid}`}
            >
              {savedAt ? 'Salvo!' : 'Salvar alterações'}
            </button>
          </div>
        </section>

        <WeeklyGoal current={profile?.weeklyGoal ?? 3} thisWeek={stats.thisWeek} />

        <AppearanceSection />

        <DataSection sessionCount={stats.total} templateCount={templateCount ?? 0} />

        <p className="pb-2 text-center text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
          Seus treinos ficam salvos apenas neste aparelho, sem conta na nuvem.
          <br />
          Faça um backup de vez em quando para não perder nada.
        </p>
      </div>
    </div>
  )
}

function ProfileSummary({
  name,
  total,
  since,
}: {
  name: string
  total: number
  since?: number
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?'
  return (
    <div className={`rounded-2xl px-5 py-5 ${TONE.blue.solid}`}>
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
          {initial}
        </span>
        <div className="min-w-0">
          <div className="truncate text-lg font-bold">{name.trim() || 'Sem nome'}</div>
          <div className="text-sm opacity-90">
            {total} {total === 1 ? 'treino registrado' : 'treinos registrados'}
          </div>
          {since && (
            <div className="text-xs opacity-75">
              desde{' '}
              {new Date(since).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function WeeklyGoal({ current, thisWeek }: { current: number; thisWeek: number }) {
  const options = [2, 3, 4, 5, 6]
  const done = Math.min(thisWeek, current)
  return (
    <section>
      <h2 className={`${SECTION_TITLE} mb-2`}>Meta semanal</h2>
      <div className={`${CARD} px-4 py-4`}>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
          Quantos treinos por semana você quer fazer?
        </p>
        <div className="mb-4 flex gap-2">
          {options.map((n) => (
            <button
              key={n}
              onClick={() => saveProfile({ weeklyGoal: n })}
              className={`h-11 flex-1 rounded-xl border text-sm font-semibold transition-colors ${
                n === current
                  ? TONE.green.chipActive
                  : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
              style={{ width: `${(done / current) * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {thisWeek}/{current}
          </span>
        </div>
      </div>
    </section>
  )
}

function AppearanceSection() {
  const [theme, setThemeState] = useState<Theme>('light')
  useEffect(() => setThemeState(getTheme()), [])

  function pick(next: Theme) {
    setTheme(next)
    setThemeState(next)
  }

  return (
    <section>
      <h2 className={`${SECTION_TITLE} mb-2`}>Aparência</h2>
      <div className={`${CARD} flex gap-2 px-4 py-4`}>
        {(
          [
            { key: 'light', label: 'Claro' },
            { key: 'dark', label: 'Escuro' },
          ] as const
        ).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => pick(key)}
            className={`h-11 flex-1 rounded-xl border text-sm font-semibold transition-colors ${
              theme === key
                ? TONE.blue.chipActive
                : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

function DataSection({
  sessionCount,
  templateCount,
}: {
  sessionCount: number
  templateCount: number
}) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ tone: 'green' | 'red'; text: string } | null>(null)

  function flash(tone: 'green' | 'red', text: string) {
    setMessage({ tone, text })
    setTimeout(() => setMessage(null), 4000)
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const result = await restoreBackup(await file.text())
      flash(
        'green',
        `Backup restaurado: ${result.sessions} treinos e ${result.templates} modelos.`,
      )
    } catch (error) {
      flash('red', error instanceof Error ? error.message : 'Não foi possível ler o arquivo.')
    }
  }

  async function onClearHistory() {
    if (!confirm(`Apagar os ${sessionCount} treinos registrados? Seus modelos continuam salvos.`))
      return
    await clearHistory()
    flash('green', 'Histórico apagado.')
  }

  async function onClearEverything() {
    if (!confirm('Apagar TUDO: perfil, modelos de treino e histórico. Não dá para desfazer.')) return
    if (!confirm('Tem certeza mesmo? Faça um backup antes se quiser guardar seus dados.')) return
    await clearEverything()
    flash('green', 'Tudo apagado. O catálogo de exercícios será recarregado.')
    setTimeout(() => location.reload(), 1200)
  }

  return (
    <section>
      <h2 className={`${SECTION_TITLE} mb-2`}>Backup e dados</h2>
      <div className={`${CARD} divide-y divide-slate-100 dark:divide-slate-800`}>
        <Row
          title="Exportar backup"
          detail={`${sessionCount} treinos · ${templateCount} modelos`}
          tone="green"
          icon={<DownloadIcon className="h-5 w-5" />}
          onClick={downloadBackup}
        />
        <Row
          title="Importar backup"
          detail="Restaura de um arquivo .json"
          tone="blue"
          icon={<UploadIcon className="h-5 w-5" />}
          onClick={() => fileInput.current?.click()}
        />
        <Row
          title="Apagar histórico"
          detail="Remove os treinos registrados"
          tone="amber"
          icon={<EraserIcon className="h-5 w-5" />}
          onClick={onClearHistory}
        />
        <Row
          title="Apagar tudo"
          detail="Zera o aplicativo por completo"
          tone="red"
          icon={<TrashIcon className="h-5 w-5" />}
          onClick={onClearEverything}
        />
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        onChange={onPickFile}
        className="hidden"
      />

      {message && (
        <p
          className={`mt-2 rounded-xl border px-4 py-2.5 text-sm ${TONE[message.tone].soft} ${
            TONE[message.tone].text
          }`}
        >
          {message.text}
        </p>
      )}
    </section>
  )
}

function Row({
  title,
  detail,
  tone,
  icon,
  onClick,
}: {
  title: string
  detail: string
  tone: 'blue' | 'green' | 'amber' | 'red'
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-slate-50 dark:active:bg-slate-800"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONE[tone].chip}`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-slate-900 dark:text-slate-50">{title}</span>
        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{detail}</span>
      </span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600"
      >
        <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function DownloadIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M12 3v12M7 11l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 20h16" strokeLinecap="round" />
    </svg>
  )
}

function UploadIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M12 20V8M7 12l5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 4h16" strokeLinecap="round" />
    </svg>
  )
}

function EraserIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M4 16 14 6l5 5-9 9H7l-3-3Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 20h10" strokeLinecap="round" />
    </svg>
  )
}

function TrashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
