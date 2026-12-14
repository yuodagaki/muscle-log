---
id: glossary-gojuon-sa
title: 用語（さ行）
category: glossary
status: draft

summary: 集計期間・全件置換・人体図・選択日の意味とコード上の名前
related:
  - glossary/index

tags:
  - glossary
---

# 用語（さ行）

## 集計期間

- 意味: レポートの期間。今週（月曜から今日まで）・今月（1日から今日まで）・今年（1月1日から今日まで）・全期間（最古の記録の日から今日まで）
- コード: `ReportPeriodKey`（`src/domain/types.ts`）、`src/domain/aggregation.ts` の `resolvePeriodRange()`

## 全件置換

- 意味: JSON の取り込みで、端末の記録をすべてファイルの内容に置き換えること。追記・統合はしない。検証に失敗したら何も変えない
- コード: `src/storage/backup.ts` の `replaceAllRecords()`

## 人体図

- 意味: 前面・背面を切り替えられる人体の SVG。ホームでは部位の選択、レポートでは部位別の回数を色の濃さで示す（ヒートマップ）
- コード: `src/components/body-map/`、`src/components/report/BodyHeatmapSection.tsx`

## 選択日

- 意味: ホーム画面で選んでいる日付。記録の追加先と、履歴・合計の表示の対象になる。今日以外を選ぶと「<日付>（選択日）」と表示する
- コード: `src/pages/HomePage.tsx` の `selectedDate`
