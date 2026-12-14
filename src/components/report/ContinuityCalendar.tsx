import type { ReportPeriodKey, WorkoutRecord } from '../../domain/types'
import {
  distinctWorkoutDates,
  monthContinuityDays,
  monthlyContinuityRows,
  weekContinuityDays,
  yearlyContinuityRows,
  type ContinuityDay,
  type ContinuityDayStatus,
  type ContinuityRow,
  type PeriodRange,
} from '../../domain/aggregation'

const WEEKDAY_LABELS = ['月', '火', '水', '木', '金', '土', '日']

function DayChip({ date, status }: { date: string; status: ContinuityDayStatus }) {
  const day = Number(date.split('-')[2])
  const style: Record<ContinuityDayStatus, string> = {
    workout: 'bg-accent text-white',
    rest: 'bg-slate-100 text-slate-500',
    future: 'border border-dashed border-slate-200 text-slate-300',
    outside: 'text-transparent',
  }
  const label: Record<ContinuityDayStatus, string> = {
    workout: `${date}は運動日`,
    rest: `${date}は休息日`,
    future: `${date}は未来日`,
    outside: '',
  }
  return (
    <div
      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium ${style[status]}`}
      style={status === 'workout' ? { backgroundColor: 'var(--color-accent)' } : undefined}
      aria-label={label[status]}
      title={label[status]}
    >
      {status === 'outside' ? '' : day}
    </div>
  )
}

export function ContinuityCalendar({
  selectedPeriod,
  range,
  recordsInRange,
  todayLocalDate,
}: {
  selectedPeriod: ReportPeriodKey
  range: PeriodRange
  recordsInRange: WorkoutRecord[]
  todayLocalDate: string
}) {
  if (range === null) {
    return <p className="text-sm text-slate-400">対象期間のデータがありません。</p>
  }

  const workoutDates = distinctWorkoutDates(recordsInRange)

  if (selectedPeriod === 'week') {
    return <DayGrid days={weekContinuityDays(range, todayLocalDate, workoutDates)} />
  }
  if (selectedPeriod === 'month') {
    return <DayGrid days={monthContinuityDays(range, todayLocalDate, workoutDates)} />
  }
  if (selectedPeriod === 'year') {
    return <RowList rows={monthlyContinuityRows(todayLocalDate, workoutDates)} unit="月" />
  }
  return <RowList rows={yearlyContinuityRows(range, workoutDates)} unit="年" />
}

function DayGrid({ days }: { days: ContinuityDay[] }) {
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-400">
        {WEEKDAY_LABELS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map(({ date, status }) => (
          <DayChip key={date} date={date} status={status} />
        ))}
      </div>
    </div>
  )
}

function RowList({ rows, unit }: { rows: ContinuityRow[]; unit: '月' | '年' }) {
  return (
    <ul className="space-y-1 text-sm">
      {rows.map((row) => (
        <li key={row.key} className="flex justify-between text-slate-700">
          <span>
            {row.key}
            {unit}
          </span>
          <span className="text-slate-500">
            {row.workoutDayCount} / {row.totalDays} 日
          </span>
        </li>
      ))}
    </ul>
  )
}
