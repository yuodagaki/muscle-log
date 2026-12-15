---
id: workflows-branch-strategy
title: ブランチの作り方と命名規則
category: workflows
status: draft

summary: mainから変更1つにつき作業ブランチを切ってPRでマージする方針、prefixの命名規則、その方針にした理由
related:
  - workflows/index
  - workflows/release

tags:
  - workflows
  - branch
---

# ブランチの作り方と命名規則

## 方針

`main`（`knowledge.config.json` の `baseBranch`）から、変更1つにつき作業ブランチを1本切り、PR で `main` へマージする。ソースと knowledge は同じリポジトリなので、ソースの変更とその knowledge への反映は、同じブランチに入れてよい。

## 命名規則

`<prefix>/<内容を表す英語のケバブケース>`（例: `fix/today-refresh-on-date-change`）。

| prefix | 用途 |
|---|---|
| `feature/*` | 機能追加 |
| `fix/*` | 不具合修正 |
| `refactor/*` | 外から見た挙動を変えない構造の整理 |
| `docs/*` | knowledge・README など文書だけの変更 |
| `chore/*` | 依存更新・設定・不要なものの削除など |

チケット番号は使わない。

## なぜこの方針か

- `main` へのマージがそのまま公開になる（`workflows/release.md`）。1つの PR を1つの変更にしておけば、問題が出たときにその PR だけ戻せる
- 開発者は1人で、並行作業が少ないので、`develop` などの中間ブランチや worktree は使わない

## 経緯

- 2026-12-14: knowledge の導入に合わせて PR での運用を始め、文書だけの変更に `docs/*` を使い始めた（それまでは `main` に直接コミットしていた）
