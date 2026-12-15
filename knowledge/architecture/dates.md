---
id: architecture-dates
title: 日付の扱い
category: architecture
status: draft

summary: 記録日はローカル暦日のYYYY-MM-DD文字列、日数は暦日の番号で数える、作成・更新日時はUTCのISO 8601、「今日」の取り直しの規約
related:
  - architecture/overview
  - architecture/aggregation
  - architecture/record
  - adr/today-refresh-on-date-change

tags:
  - date
  - convention
---

# 日付の扱い

日付の計算は `src/domain/dateUtils.ts` に集め、画面や storage で `Date` を直接計算しない。

## 2種類の日付

| 種類 | 形式 | 使う場所 |
|---|---|---|
| 記録日・期間の端 | 端末のローカル暦日の `YYYY-MM-DD` 文字列 | `WorkoutRecord.date`、集計期間、カレンダー |
| 作成・更新・確認の時刻 | ISO 8601（UTC。`new Date().toISOString()`） | `createdAt`・`updatedAt`、`meta.lastBackupConfirmedAt`、書き出しの `exportedAt` |

- 記録日を UTC に変換して決めない。日本で朝に記録しても前日にならないように、「今日」は `todayLocalDateString()` が端末のローカルの年・月・日から作る
- 時刻を画面に出すときは `src/domain/format.ts` の `formatDateTimeLocal()` でローカル時刻にする
- 記録日の文字列は辞書順に比べてよい（`compareDateStrings()`・`isBefore()`・`isAfter()`）

## 日数の数え方

- 日数や日付の加算は、日付を暦日の通し番号（`toDayNumber()`・`fromDayNumber()`。UTC の日の番号）に直して行う。ミリ秒の差を24時間で割らない（夏時間・タイムゾーンで1日ずれるため）
- 期間の日数は両端を含める（`daysBetweenInclusive()`）。日付の列は `enumerateDates()`
- 週は月曜始まり（`startOfWeekMonday()`）。月末は `endOfMonth()`、うるう年は `isLeapYear()`
- 実在しない日付（2月30日など）は `isValidDateString()` で弾く。入力と取り込みの検証で使う

## 「今日」の取り直し

アプリを開いたまま日付が変わることがあるので、画面は `src/hooks/useTodayLocalDate.ts` の `useTodayLocalDate()` で「今日」を受け取る。次のローカルの0時と、画面が再び表示されたとき（`visibilitychange`）に取り直す。ホームの選択日が「今日」だったときは新しい今日に合わせる（`adr/today-refresh-on-date-change.md`）。

- 新しい画面で「今日」が要るときは、描画のたびに `todayLocalDateString()` を呼ばず、このフックを使う

## テスト

- `src/domain/dateUtils.test.ts`: 実在しない日付、週・月・年・うるう年の境目、両端を含む日数、ローカルの年月日から「今日」を作ること
- 時刻に依存するテストは `vi.useFakeTimers()` と `vi.setSystemTime()` で端末の時刻を固定する（`workflows/testing.md`）

## 参照

- 集計期間の定義: `business/aggregation.md`
