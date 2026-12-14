---
id: workflows-branch-strategy
title: ブランチの作り方と命名規則
category: workflows
status: draft

summary: 作業ブランチの切り方・命名規則・マージ先と、その方針にした理由
related:
  - workflows/index
  - workflows/release

tags:
  - workflows
  - branch
---

# ブランチの作り方と命名規則

<!-- プロジェクトに合わせて埋める雛形。方針と理由と経緯を同じ文書に書く（理由が無いと、後から来た人が別の方針に変えてしまう） -->

## 方針

<!-- 例: 各ソースの baseBranch（knowledge.config.json）から作業ブランチを1本切り、PRでベースブランチへマージする -->

## 命名規則

| prefix | 用途 |
|---|---|
| `feature/*` | 機能追加 |
| `fix/*` | 不具合修正 |
| `refactor/*` | 外から見た挙動を変えない構造の整理 |
| `chore/*` | 依存更新・設定・不要なものの削除など |

<!-- 上はキットの既定値。チケット番号を使うならその形式も書く -->

## なぜこの方針か

<!-- 例: 並行作業が少ないので worktree は使わない、など -->

## 経緯

<!-- 方針を変えたきっかけ（事故・運用の変化）を日付付きで -->
