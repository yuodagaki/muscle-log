import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { ContinuityCalendar } from './ContinuityCalendar'
import type { WorkoutRecord } from '../../domain/types'

function rec(date: string): WorkoutRecord {
  return {
    id: date,
    date,
    part: 'chest',
    reps: 10,
    createdAt: `${date}T00:00:00.000Z`,
    updatedAt: `${date}T00:00:00.000Z`,
  }
}

function rowText(label: string): string {
  const item = screen.getByText(label).closest('li') as HTMLElement
  return within(item).getAllByText(/日$/)[0].textContent ?? ''
}

describe('ContinuityCalendar', () => {
  it('week: marks each day from Monday as workout, rest, or future relative to today', () => {
    // 2026-12-14 は月曜。今日を水曜(12-16)とする
    render(
      <ContinuityCalendar
        selectedPeriod="week"
        range={{ start: '2026-12-14', end: '2026-12-16' }}
        recordsInRange={[rec('2026-12-14'), rec('2026-12-14'), rec('2026-12-16')]}
        todayLocalDate="2026-12-16"
      />,
    )
    expect(screen.getByLabelText('2026-12-14は運動日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-15は休息日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-16は運動日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-17は未来日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-20は未来日')).toBeInTheDocument()
    expect(screen.queryByLabelText(/2026-12-21/)).not.toBeInTheDocument()
  })

  it('month: lays out the whole month in Monday-start weeks, leaving days outside the month blank', () => {
    // 2026-12-01 は火曜、12-31 は木曜。今日を 12-10 とする
    const { container } = render(
      <ContinuityCalendar
        selectedPeriod="month"
        range={{ start: '2026-12-01', end: '2026-12-10' }}
        recordsInRange={[rec('2026-12-01'), rec('2026-12-10')]}
        todayLocalDate="2026-12-10"
      />,
    )
    expect(screen.getByLabelText('2026-12-01は運動日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-02は休息日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-10は運動日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-11は未来日')).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-31は未来日')).toBeInTheDocument()
    // 11/30(月) から 1/3(日) までの5週＝35マス。月の外の4マス（11/30・1/1〜1/3）は空欄
    const cells = container.querySelectorAll('.grid.mt-1 > div')
    expect(cells).toHaveLength(35)
    expect(Array.from(cells).filter((c) => c.textContent === '')).toHaveLength(4)
  })

  it('year: counts workout days per month up to today, including Feb 29 in a leap year', () => {
    // 2028 はうるう年。今日を 3/5 とする
    render(
      <ContinuityCalendar
        selectedPeriod="year"
        range={{ start: '2028-01-01', end: '2028-03-05' }}
        recordsInRange={[rec('2028-01-31'), rec('2028-02-29'), rec('2028-02-29'), rec('2028-03-05')]}
        todayLocalDate="2028-03-05"
      />,
    )
    expect(rowText('1月')).toBe('1 / 31 日')
    expect(rowText('2月')).toBe('1 / 29 日')
    expect(rowText('3月')).toBe('1 / 5 日')
    expect(screen.queryByText('4月')).not.toBeInTheDocument()
  })

  it('all: counts workout days per year, clipping the first and last year to the period', () => {
    render(
      <ContinuityCalendar
        selectedPeriod="all"
        range={{ start: '2025-12-30', end: '2026-01-02' }}
        recordsInRange={[rec('2025-12-30'), rec('2025-12-31'), rec('2026-01-02')]}
        todayLocalDate="2026-01-02"
      />,
    )
    expect(rowText('2025年')).toBe('2 / 2 日')
    expect(rowText('2026年')).toBe('1 / 2 日')
  })

  it('shows a message when there is no period (no records for all time)', () => {
    render(<ContinuityCalendar selectedPeriod="all" range={null} recordsInRange={[]} todayLocalDate="2026-12-14" />)
    expect(screen.getByText('対象期間のデータがありません。')).toBeInTheDocument()
  })
})
