import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppDataProvider } from '../hooks/AppDataContext'
import { HomePage } from './HomePage'
import { db } from '../storage/db'

beforeEach(async () => {
  await db.records.clear()
  await db.meta.clear()
})

afterEach(async () => {
  await db.records.clear()
  await db.meta.clear()
})

function renderHome() {
  return render(
    <AppDataProvider>
      <HomePage onNavigate={() => {}} />
    </AppDataProvider>,
  )
}

describe('HomePage', () => {
  it('manual add creates one history entry with the default 20 reps for the selected (default) part', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.click(await screen.findByRole('button', { name: '記録を追加' }))

    const list = await screen.findByRole('list')
    const item = within(list).getAllByRole('listitem')[0]
    expect(within(item).getByText('胸')).toBeInTheDocument()
    expect(within(item).getByText('20回')).toBeInTheDocument()
  })

  it('quick add creates an independent history entry without touching the manual draft value, and totals accumulate for the same part/day', async () => {
    const user = userEvent.setup()
    renderHome()

    // 手入力で20回記録
    await user.click(await screen.findByRole('button', { name: '記録を追加' }))
    await screen.findByRole('list')

    // ワンタップモードへ切替して+10
    await user.click(screen.getByRole('tab', { name: 'ワンタップ' }))
    await user.click(await screen.findByRole('button', { name: '+10' }))

    // 履歴が2件になる
    await screen.findByText('今日の履歴')
    const list = screen.getByRole('list')
    await within(list).findAllByRole('listitem')
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)

    // 合計は20+10=30回
    const summaryCard = screen.getByText('今日の合計').closest('div') as HTMLElement
    expect(within(summaryCard).getByText('30回')).toBeInTheDocument()
  })

  it('keeps the manual input value after a successful add, so the next add saves the value shown in the input', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.click(await screen.findByRole('button', { name: '+5' }))
    const input = screen.getByLabelText('回数') as HTMLInputElement
    expect(input.value).toBe('25')

    await user.click(screen.getByRole('button', { name: '記録を追加' }))
    const list = await screen.findByRole('list')
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1))

    // 記録後も入力値は維持される
    expect(input.value).toBe('25')

    await user.click(screen.getByRole('button', { name: '記録を追加' }))
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(2))

    // 2件とも入力欄に表示されていた25回で保存される
    for (const item of within(list).getAllByRole('listitem')) {
      expect(within(item).getByText('25回')).toBeInTheDocument()
    }
  })

  it.each([
    ['empty', ''],
    ['zero', '0'],
    ['negative', '-3'],
    ['decimal', '1.5'],
  ])('disables manual add when the input shows an invalid value (%s), instead of saving the previous valid value', async (_label, text) => {
    const user = userEvent.setup()
    renderHome()

    const input = (await screen.findByLabelText('回数')) as HTMLInputElement
    await user.clear(input)
    if (text) await user.type(input, text)

    expect(screen.getByRole('button', { name: '記録を追加' })).toBeDisabled()
  })

  it('shows a save failure message instead of a success state when the write fails', async () => {
    const user = userEvent.setup()
    const originalAdd = db.records.add.bind(db.records)
    db.records.add = (() =>
      Promise.reject(new Error('書き込みに失敗しました'))) as unknown as typeof db.records.add

    renderHome()
    await user.click(await screen.findByRole('button', { name: '記録を追加' }))

    expect(await screen.findByText('書き込みに失敗しました')).toBeInTheDocument()
    expect(screen.queryByText('保存しました')).not.toBeInTheDocument()

    db.records.add = originalAdd
  })

  it('shows the backup reminder banner when 7+ days have passed since the last confirmation and records changed after it', async () => {
    await db.meta.put({
      id: 1,
      revision: 5,
      lastBackupConfirmedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      lastBackupRevision: 3,
    })
    renderHome()

    expect(await screen.findByText(/最後のバックアップ確認から7日以上/)).toBeInTheDocument()
  })

  it('does not show the backup reminder banner within 7 days, while still showing the unbacked status', async () => {
    await db.meta.put({
      id: 1,
      revision: 5,
      lastBackupConfirmedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      lastBackupRevision: 3,
    })
    renderHome()

    expect(await screen.findByText('バックアップ後に記録が変更されています。')).toBeInTheDocument()
    expect(screen.queryByText(/最後のバックアップ確認から7日以上/)).not.toBeInTheDocument()
  })

  it('moves the selected date to the new day when the page becomes visible after midnight and "today" was selected', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 14, 22, 0, 0))
    renderHome()

    const dateInput = (await screen.findByLabelText('記録する日付')) as HTMLInputElement
    expect(dateInput.value).toBe('2026-12-14')

    vi.setSystemTime(new Date(2026, 11, 15, 7, 0, 0))
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })

    await waitFor(() => expect(dateInput.value).toBe('2026-12-15'))
    expect(dateInput.max).toBe('2026-12-15')
    expect(screen.getByText('今日の合計')).toBeInTheDocument()
    vi.useRealTimers()
  })

  it('keeps a past date the user picked when the day changes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 14, 22, 0, 0))
    const user = userEvent.setup()
    renderHome()

    await user.click(await screen.findByRole('button', { name: '前の日' }))
    const dateInput = screen.getByLabelText('記録する日付') as HTMLInputElement
    expect(dateInput.value).toBe('2026-12-13')

    vi.setSystemTime(new Date(2026, 11, 15, 7, 0, 0))
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })

    await waitFor(() => expect(dateInput.max).toBe('2026-12-15'))
    expect(dateInput.value).toBe('2026-12-13')
    vi.useRealTimers()
  })
})
