---
id: architecture-aggregation
title: 集計の実装
category: architecture
status: draft

summary: 集計の関数（src/domain/aggregation.ts）の構成、レポート画面での呼び出しの流れ、丸めの位置、テストの範囲
related:
  - architecture/overview
  - business/aggregation

tags:
  - aggregation
  - report
---

# 集計の実装

業務上の定義は `business/aggregation.md`。ここは実装の地図。

## 置き場所

- 集計の関数: `src/domain/aggregation.ts`。React・Dexie に依存しない純粋な関数で、引数の記録の配列と期間だけから計算する
- 日付の計算: `src/domain/dateUtils.ts`（`startOfWeekMonday()`・`enumerateDates()`・`daysBetweenInclusive()` など）。日付は `YYYY-MM-DD` の文字列のまま比べる
- 画面: `src/pages/ReportPage.tsx` の `ReportPage`、部品は `src/components/report/`

## 関数の構成

| 役割 | 関数 |
|---|---|
| 期間 | `resolvePeriodRange()`（期間の種類と今日から `PeriodRange` を作る。全期間で記録0件なら `null`）、`filterRecordsInRange()` |
| 合計 | `totalReps()`・`repsByPart()`。どちらも `safeSum()` で合計し、安全な整数を超えたら `AggregationOverflowError` |
| 日数 | `workoutDayCount()`（`distinctWorkoutDates()` の件数）、`totalCalendarDays()` |
| 割合 | `averagePerDay()`・`exerciseRate()`・`partRatio()`。分母が0以下なら0を返す |
| 推移 | `seriesForGranularity()` が `dailySeries()`・`weeklySeries()`・`monthlySeries()` に振り分ける。戻り値は `SeriesPoint` の配列 |
| ヒートマップ | `heatmapIntensities()`。最大の部位を1とした0〜1の値 |
| 継続カレンダー | `weekContinuityDays()`・`monthContinuityDays()`（日ごとの `ContinuityDay`。運動日・休息日・未来日、月の外は `outside`）、`monthlyContinuityRows()`・`yearlyContinuityRows()`（月ごと・年ごとの `ContinuityRow`。運動日数と日数） |

## 呼び出しの流れ

1. `ReportPage` が `useAppData()` から記録の全件を受け取る
2. `resolvePeriodRange()` で期間を決め、`filterRecordsInRange()` で期間内の記録に絞る。期間の終わりになる今日は `useTodayLocalDate()`（`src/hooks/useTodayLocalDate.ts`）で決め、日付が変わると取り直す（`adr/today-refresh-on-date-change.md`）
3. 期間内の記録から、合計・日数・割合・部位別・ヒートマップの値を計算する
4. 推移だけは全件と期間を `seriesForGranularity()` に渡し、関数の中で期間に絞る

記録が変わると `liveQuery` で全件が配り直され、毎回すべて計算し直す（`architecture/overview.md`「データの流れ」）。

## 丸めの位置

集計の関数は丸める前の値を返し、表示する側で丸める。

- 1日あたり平均: `ReportPage` で `roundToInt()`（`src/domain/format.ts`）
- 運動実施率: `ReportPage` で `roundToOneDecimal()`
- 部位別の比率: `src/components/report/BodyHeatmapSection.tsx` の `BodyHeatmapSection` で `partRatio()` を呼び、`roundToInt()` で丸める

## 継続カレンダー

`src/components/report/ContinuityCalendar.tsx` の `ContinuityCalendar` は表示だけを受け持つ。期間の種類ごとに domain の関数（上の表の「継続カレンダー」）を呼び、今週・今月は日付のマス（`DayGrid`）、今年・全期間は行の一覧（`RowList`）で出す。運動日の判定と、月末・年末・今日での切り取りは domain で行う。

## テスト

`src/domain/aggregation.test.ts` が、同じ部位の記録の合算、オーバーフロー、休息日を含む平均（仕様の例 500 ÷ 7）、0で割らないこと、各期間の範囲、0件の全期間、推移の0埋めと期間の端の週・月の切り取り、ヒートマップの強度を確かめている。部位別の回数と比率の表示（丸め、総回数0のとき）は `src/components/report/BodyHeatmapSection.test.tsx` が確かめている。継続カレンダーは、domain の関数の境目（月の外が無い月、うるう年の2月、年をまたぐ全期間）を `src/domain/aggregation.test.ts` が、表示を `src/components/report/ContinuityCalendar.test.tsx` が確かめている。

## 参照

- 業務上の定義: `business/aggregation.md`
- 全体の構成: `architecture/overview.md`
