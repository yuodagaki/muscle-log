---
id: glossary-gojuon-a
title: 用語（あ行）
category: glossary
status: draft

summary: 運動日数・運動実施率・1日あたり平均・入力して記録の意味とコード上の名前
related:
  - glossary/index

tags:
  - glossary
---

# 用語（あ行）

## 運動日数

- 意味: 期間内に1件以上の記録がある、異なる日付の数。件数や部位の数は関係ない
- コード: `src/domain/aggregation.ts` の `workoutDayCount()`
- 記録の無い日は「休息日」と呼ぶ（か行）

## 運動実施率

- 意味: 運動日数 ÷ 期間の全暦日数 × 100（%）。未来の日は分母に含めない
- コード: `src/domain/aggregation.ts` の `exerciseRate()`

## 1日あたり平均

- 意味: 総回数 ÷ 期間の全暦日数（休息日を含む）。運動した日だけで割らない
- コード: `src/domain/aggregation.ts` の `averagePerDay()`
- 使わない言い方: 「運動日あたり平均」（分母が違う別の指標になるため）

## 入力して記録

- 意味: 回数を入力欄で決めてから「記録を追加」で保存する方式。もう一方は「ワンタップ」（わ行）
- コード: `InputMode` の `manual`（`src/components/record-entry/RecordEntryCard.tsx`）、`ManualEntryForm`
- 表記ゆれ: 手入力、数値入力
