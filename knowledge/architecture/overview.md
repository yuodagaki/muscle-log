---
id: architecture-overview
title: Architecture Overview
category: architecture
status: draft

summary: 技術スタックと層の構成、実装時の規約の要約。詳細は各ドメインの architecture/<domain>.md へ

related:
  - README
  - business/overview
  - glossary/index
  - workflows/index

tags:
  - architecture
  - overview
---

# Architecture Overview

<!-- 技術のハブ。Phase 0 で最初に埋める。ここは要約に留め、詳しいことは個別の文書に分けて related でつなぐ -->

## 構成

<!-- ソースの構成（knowledge.config.json の sources と対応させる）。例: backend（API）と frontend（SPA）の2つ -->

## 技術スタック

| レイヤー | 採用技術 |
|---|---|
| <!-- Backend / Frontend / DB / キャッシュ / テスト / 静的解析 など --> | <!-- 名前とメジャーバージョン --> |

## 層の構成

<!-- 層と依存の向き（例: Controller → Service → Repository）、各層の置き場所（実装の参照の形で）と責務 -->

## 実装時の規約

<!-- 新しいコードを書くときに守ること。理由がある規約は ADR へのリンクを添える -->

## 主要ドメイン

<!-- ドメインの一覧と、横断的な文書（DB規約・ログ規約・日時の扱い・フロントの構成など）の一覧 -->

## 参照

- 業務知識: `business/overview.md`
- 構築の進め方: `roadmap.md`
