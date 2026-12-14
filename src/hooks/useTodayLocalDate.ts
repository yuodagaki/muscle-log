import { useEffect, useState } from 'react'
import { todayLocalDateString } from '../domain/dateUtils'

/** 次のローカル日付の0時までのミリ秒。 */
function msUntilNextLocalMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return next.getTime() - now.getTime()
}

/**
 * 端末のローカル暦日（今日）を YYYY-MM-DD で返し、日付が変わったら更新する。
 * - 画面を開いたまま0時を過ぎたとき（次の0時にタイマーで取り直す）
 * - バックグラウンドから戻ったとき（iPhoneのPWAなどはバックグラウンド中にタイマーが止まるため、visibilitychangeで取り直す）
 */
export function useTodayLocalDate(): string {
  const [today, setToday] = useState(() => todayLocalDateString())

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const refresh = () => {
      setToday(todayLocalDateString())
      if (timer !== undefined) clearTimeout(timer)
      // 0時ちょうどの直前に発火して日付が変わらないことを避けるため、少し後ろにずらす
      timer = setTimeout(refresh, msUntilNextLocalMidnight(new Date()) + 1000)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh()
    }

    timer = setTimeout(refresh, msUntilNextLocalMidnight(new Date()) + 1000)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      if (timer !== undefined) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return today
}
