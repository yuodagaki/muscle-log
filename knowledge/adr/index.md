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

ADR数: 1

## 横断

| ADR | 判断 | status |
|---|---|---|
| [_example-pagination-cursor-based.md](_example-pagination-cursor-based.md) | 【例】（例）一覧のページングはオフセットではなくカーソル方式にした | example |
