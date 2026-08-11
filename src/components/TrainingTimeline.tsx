import { useEffect, useRef } from 'react'
import { buildDayRange, startOfDay } from '../lib/stats'

const DAYS = 84 // 12 weeks
const DAY_W = 12
const PAD_X = 14
const BASELINE_Y = 42
const HEIGHT = 78

export default function TrainingTimeline({
  trainedDays,
  workoutsByDay,
}: {
  trainedDays: Set<number>
  workoutsByDay: Map<number, number>
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const days = buildDayRange(DAYS)
  const today = startOfDay(Date.now())
  const width = days.length * DAY_W + PAD_X * 2

  // The most recent days matter most, so open the strip scrolled to today.
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])

  const x = (index: number) => PAD_X + index * DAY_W + DAY_W / 2

  const monthTicks = days
    .map((day, i) => ({ day, i }))
    .filter(({ day, i }) => i === 0 || new Date(day).getDate() === 1)

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 py-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex items-baseline justify-between px-4">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Linha cronológica
        </h2>
        <span className="text-[11px] text-slate-500">últimas 12 semanas</span>
      </div>

      <div ref={scroller} className="overflow-x-auto">
        <svg width={width} height={HEIGHT} role="img" aria-label="Dias treinados nas últimas 12 semanas">
          {/* month separators, drawn under the axis */}
          {monthTicks.map(({ day, i }) => (
            <g key={`m${day}`}>
              {i > 0 && (
                <line
                  x1={x(i) - DAY_W / 2}
                  x2={x(i) - DAY_W / 2}
                  y1={16}
                  y2={BASELINE_Y + 14}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth={1}
                />
              )}
              <text
                x={x(i) - DAY_W / 2 + 4}
                y={12}
                className="fill-slate-400 text-[10px] dark:fill-slate-500"
              >
                {new Date(day)
                  .toLocaleDateString('pt-BR', { month: 'short' })
                  .replace('.', '')}
              </text>
            </g>
          ))}

          {/* the continuous chronological axis */}
          <line
            x1={PAD_X}
            x2={width - PAD_X}
            y1={BASELINE_Y}
            y2={BASELINE_Y}
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth={2}
            strokeLinecap="round"
          />

          {days.map((day, i) => {
            const count = workoutsByDay.get(day) ?? 0
            const trained = trainedDays.has(day)
            const isToday = day === today
            if (!trained) {
              return (
                <circle
                  key={day}
                  cx={x(i)}
                  cy={BASELINE_Y}
                  r={isToday ? 3 : 1.5}
                  className={
                    isToday
                      ? 'fill-slate-50 stroke-cyan-500 dark:fill-slate-900'
                      : 'fill-slate-300 dark:fill-slate-700'
                  }
                  strokeWidth={isToday ? 2 : 0}
                >
                  <title>{`${new Date(day).toLocaleDateString('pt-BR')} — sem treino`}</title>
                </circle>
              )
            }
            const r = count > 1 ? 6 : 5
            return (
              <g key={day}>
                <circle cx={x(i)} cy={BASELINE_Y} r={r + 3} className="fill-cyan-500/15" />
                <circle
                  cx={x(i)}
                  cy={BASELINE_Y}
                  r={r}
                  className={`fill-cyan-500 ${isToday ? 'stroke-cyan-300' : ''}`}
                  strokeWidth={isToday ? 3 : 0}
                >
                  <title>
                    {`${new Date(day).toLocaleDateString('pt-BR')} — ${count} ${
                      count === 1 ? 'treino' : 'treinos'
                    }`}
                  </title>
                </circle>
                {count > 1 && (
                  <text
                    x={x(i)}
                    y={BASELINE_Y + 3.5}
                    textAnchor="middle"
                    className="fill-slate-950 text-[9px] font-bold"
                  >
                    {count}
                  </text>
                )}
              </g>
            )
          })}

          <text
            x={width - PAD_X}
            y={BASELINE_Y + 24}
            textAnchor="end"
            className="fill-slate-400 text-[10px] dark:fill-slate-500"
          >
            hoje
          </text>
        </svg>
      </div>

      <p className="mt-1 px-4 text-[11px] text-slate-500">
        Cada ponto cheio é um dia treinado. Arraste para o lado para ver semanas anteriores.
      </p>
    </div>
  )
}
