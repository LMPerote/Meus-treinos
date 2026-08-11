import { buildDayGrid, startOfDay } from '../lib/stats'

const WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
const WEEKS = 10

export default function TrainingGrid({ trainedDays }: { trainedDays: Set<number> }) {
  const rows = buildDayGrid(WEEKS)
  const today = startOfDay(Date.now())

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Últimas {WEEKS} semanas
        </h2>
        <span className="text-[11px] text-slate-500">seg → dom</span>
      </div>

      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((d, i) => (
            <span key={i} className="text-center text-[10px] text-slate-400 dark:text-slate-600">
              {d}
            </span>
          ))}
        </div>
        {rows.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((day) => {
              const trained = trainedDays.has(day)
              const future = day > today
              const isToday = day === today
              return (
                <div
                  key={day}
                  title={new Date(day).toLocaleDateString('pt-BR')}
                  className={`aspect-square rounded-[4px] ${
                    trained
                      ? 'bg-cyan-500'
                      : future
                        ? 'bg-slate-100 dark:bg-slate-800/40'
                        : 'bg-slate-200 dark:bg-slate-800'
                  } ${isToday ? 'ring-2 ring-cyan-400 ring-offset-1 ring-offset-slate-50 dark:ring-offset-slate-900' : ''}`}
                />
              )
            })}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
        <span className="h-3 w-3 rounded-[4px] bg-slate-200 dark:bg-slate-800" />
        <span>sem treino</span>
        <span className="ml-2 h-3 w-3 rounded-[4px] bg-cyan-500" />
        <span>treinou</span>
      </div>
    </div>
  )
}
