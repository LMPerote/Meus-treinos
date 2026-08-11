import { useEffect, useRef } from 'react'
import { buildDayRange, startOfDay } from '../lib/stats'
import { CARD, SECTION_TITLE } from '../lib/ui'

const DAYS = 84 // 12 weeks
const DAY_W = 30
const PAD_X = 16
const MONTH_Y = 12
const WEEKDAY_Y = 32
const BASELINE_Y = 58
const DATE_Y = 84
const HEIGHT = 96

/** Sunday-first initials, indexed by Date#getDay(). */
const WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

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

  // Recent days matter most, so the strip opens scrolled to today.
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])

  const x = (index: number) => PAD_X + index * DAY_W + DAY_W / 2

  return (
    <div className={`${CARD} py-4`}>
      <div className="mb-1 flex items-baseline justify-between px-4">
        <h2 className={SECTION_TITLE}>Linha cronológica</h2>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">últimas 12 semanas</span>
      </div>

      <div ref={scroller} className="overflow-x-auto">
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label="Dias treinados nas últimas 12 semanas"
        >
          {/* month name at each month boundary */}
          {days.map((day, i) => {
            const date = new Date(day)
            if (i !== 0 && date.getDate() !== 1) return null
            return (
              <g key={`m${day}`}>
                {i > 0 && (
                  <line
                    x1={x(i) - DAY_W / 2}
                    x2={x(i) - DAY_W / 2}
                    y1={MONTH_Y + 4}
                    y2={DATE_Y - 8}
                    className="stroke-slate-200 dark:stroke-slate-700"
                    strokeWidth={1}
                  />
                )}
                <text
                  x={x(i) - DAY_W / 2 + 5}
                  y={MONTH_Y}
                  className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase dark:fill-slate-500"
                >
                  {date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                </text>
              </g>
            )
          })}

          {/* today's column, highlighted behind everything else */}
          {days.map((day, i) =>
            day === today ? (
              <rect
                key="today-bg"
                x={x(i) - DAY_W / 2 + 2}
                y={WEEKDAY_Y - 13}
                width={DAY_W - 4}
                height={DATE_Y - WEEKDAY_Y + 18}
                rx={8}
                className="fill-blue-50 dark:fill-blue-500/10"
              />
            ) : null,
          )}

          {/* weekday initial above each day */}
          {days.map((day, i) => {
            const weekday = new Date(day).getDay()
            const isWeekend = weekday === 0 || weekday === 6
            return (
              <text
                key={`w${day}`}
                x={x(i)}
                y={WEEKDAY_Y}
                textAnchor="middle"
                className={`text-[11px] font-semibold ${
                  isWeekend
                    ? 'fill-slate-300 dark:fill-slate-600'
                    : 'fill-slate-400 dark:fill-slate-500'
                }`}
              >
                {WEEKDAY_INITIALS[weekday]}
              </text>
            )
          })}

          {/* the continuous chronological axis */}
          <line
            x1={PAD_X}
            x2={width - PAD_X}
            y1={BASELINE_Y}
            y2={BASELINE_Y}
            className="stroke-slate-200 dark:stroke-slate-700"
            strokeWidth={2}
            strokeLinecap="round"
          />

          {days.map((day, i) => {
            const count = workoutsByDay.get(day) ?? 0
            const trained = trainedDays.has(day)
            const isToday = day === today

            return (
              <g key={day}>
                {trained ? (
                  <>
                    <circle
                      cx={x(i)}
                      cy={BASELINE_Y}
                      r={11}
                      className="fill-emerald-500/15"
                    />
                    <circle
                      cx={x(i)}
                      cy={BASELINE_Y}
                      r={8}
                      className="fill-emerald-500"
                    />
                    {count > 1 && (
                      <text
                        x={x(i)}
                        y={BASELINE_Y + 4}
                        textAnchor="middle"
                        className="fill-white text-[10px] font-bold"
                      >
                        {count}
                      </text>
                    )}
                  </>
                ) : (
                  <circle
                    cx={x(i)}
                    cy={BASELINE_Y}
                    r={isToday ? 5 : 3}
                    className={
                      isToday
                        ? 'fill-white stroke-blue-500 dark:fill-slate-900'
                        : 'fill-slate-300 dark:fill-slate-700'
                    }
                    strokeWidth={isToday ? 2 : 0}
                  />
                )}
                <title>
                  {`${new Date(day).toLocaleDateString('pt-BR')} — ${
                    trained ? `${count} ${count === 1 ? 'treino' : 'treinos'}` : 'sem treino'
                  }`}
                </title>

                {/* day of month below */}
                <text
                  x={x(i)}
                  y={DATE_Y}
                  textAnchor="middle"
                  className={`text-[11px] tabular-nums ${
                    isToday
                      ? 'fill-blue-600 font-bold dark:fill-blue-400'
                      : trained
                        ? 'fill-slate-700 font-semibold dark:fill-slate-200'
                        : 'fill-slate-400 dark:fill-slate-500'
                  }`}
                >
                  {new Date(day).getDate()}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-4 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          dia treinado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
          sem treino
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-blue-500" />
          hoje
        </span>
      </div>
    </div>
  )
}
