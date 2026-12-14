---
id: glossary-gojuon-ka
title: 用語（か行）
category: glossary
status: draft

summary: 回数・記録・休息日・書き出しの意味とコード上の名前
related:
  - glossary/index

tags:
  - glossary
---

# 用語（か行）

## 回数

- 意味: 利用者が入力した数。1以上の整数。正確な負荷の値ではない
- コード: `WorkoutRecord` の `reps`（`src/domain/types.ts`）
- 表記ゆれ: レップ数

## 記録

- 意味: 日付・部位・回数の組1件。同じ日・同じ部位でも入力ごとに別の記録になり、集計で合算する
- コード: `WorkoutRecord`（`src/domain/types.ts`）。保存先は IndexedDB の `records`
- 表記ゆれ: 履歴（ホーム画面の一覧での呼び方）

## 休息日

- 意味: 記録が1件も無い日。1日あたり平均と運動実施率の分母に含める
- コード: 継続カレンダーの `rest`（`src/components/report/ContinuityCalendar.tsx`）

## 書き出し

- 意味: 全記録を JSON ファイルにして利用者に渡すこと。ファイルを保存できたかはアプリから分からないので、利用者の確認をもって「バックアップ済み」とする（は行「バックアップ」）
- コード: `src/storage/backup.ts` の `buildExportPayload()`、`src/components/settings/ExportSection.tsx`
- 表記ゆれ: エクスポート
