---
id: workflows-release
title: CI・ブランチ運用の実態・デプロイ
category: workflows
status: draft

summary: CIで何が走るか、ブランチ運用の実態、本番へのデプロイ手順
related:
  - workflows/index
  - workflows/branch-strategy

tags:
  - workflows
  - release
---

# CI・ブランチ運用の実態・デプロイ

<!-- プロジェクトに合わせて埋める雛形。「こうあるべき」ではなく「実際にどうなっているか」を書く。分からないことは「不明」と書く -->

## CI

<!-- どこで（GitHub Actions など）、何をきっかけに、何が走るか。CIが無いなら、品質をどう担保しているか -->

## ブランチ運用の実態

<!-- 命名規則は workflows/branch-strategy.md。ここには git の履歴から見た実態とマージの流れ（例: feature → develop → main） -->

## デプロイ

<!-- 手順・誰がやるか・ロールバックの方法。インフラ構成は architecture/ の文書へ -->

## リリース前にやること

- knowledgeの定期点検（`workflows/knowledge-audit.md`）
