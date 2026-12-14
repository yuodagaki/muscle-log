import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useTodayLocalDate } from './useTodayLocalDate'

afterEach(() => {
  vi.useRealTimers()
})

describe('useTodayLocalDate', () => {
  it('returns the local date at mount', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 14, 12, 0, 0))
    const { result } = renderHook(() => useTodayLocalDate())
    expect(result.current).toBe('2026-12-14')
  })

  it('updates at local midnight while the page stays open', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 14, 23, 59, 0))
    const { result } = renderHook(() => useTodayLocalDate())
    expect(result.current).toBe('2026-12-14')

    act(() => {
      vi.advanceTimersByTime(2 * 60 * 1000)
    })
    expect(result.current).toBe('2026-12-15')
  })

  it('re-reads the date when the page becomes visible again (e.g. resumed from background)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 14, 22, 0, 0))
    const { result } = renderHook(() => useTodayLocalDate())
    expect(result.current).toBe('2026-12-14')

    // バックグラウンド中はタイマーが止まることがあるため、時刻だけを翌朝に進めて復帰を再現する
    vi.setSystemTime(new Date(2026, 11, 15, 7, 0, 0))
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(result.current).toBe('2026-12-15')
  })
})
