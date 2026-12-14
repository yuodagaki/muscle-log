---
id: adr-index
title: ADR索引（ドメイン別）
category: adr
status: stable

summary: 設計判断の記録をドメイン別に並べた表。scripts/generate-index.mjsが生成する

related:
  - README

tags:
  - adr
  - index
---

<!-- このファイルは scripts/generate-index.mjs が生成する。手で編集しない -->
# ADR索引（ドメイン別）

ドメインは各ADRの`related`のうち最初の`business/`・`architecture/`の文書名から決めている（無ければ「その他」、`overview`は「横断」）。型は`templates/adr.md`。

ADR数: 4

## record

| ADR | 判断 | status |
|---|---|---|
| [manual-input-keep-value-after-submit.md](manual-input-keep-value-after-submit.md) | 入力して記録の回数は記録後も維持し、記録できるかは入力欄の表示で判定する | stable |
| [today-refresh-on-date-change.md](today-refresh-on-date-change.md) | 今日の日付は0時と画面の復帰で取り直し、古い今日を選んでいたら新しい今日に合わせる | stable |

## 横断

| ADR | 判断 | status |
|---|---|---|
| [_example-pagination-cursor-based.md](_example-pagination-cursor-based.md) | 【例】（例）一覧のページングはオフセットではなくカーソル方式にした | example |
| [backup-reminder-after-7-days.md](backup-reminder-after-7-days.md) | 未バックアップの状態表示はすぐ出し、7日経過後にだけリマインドのバナーを出す | stable |
