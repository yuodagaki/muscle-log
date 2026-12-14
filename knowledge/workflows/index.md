---
id: workflows-index
title: Workflows Index
category: workflows
status: draft

summary: 作業手順の索引。AIツールのskillの正本になっているworkflowと、プロジェクト固有の手順の一覧
related:
  - README
  - architecture/overview

tags:
  - workflows
  - index
---

# Workflows Index

## knowledgeを育てる手順（スターターキット由来）

| workflow | 概要 |
|---|---|
| `workflows/investigation.md` | 調査（仕様・原因・影響範囲）の進め方。`/investigate`スキルの正本 |
| `workflows/bugfix.md` | 不具合修正（再現テスト→修正→回帰テスト）。`/bugfix`スキルの正本 |
| `workflows/commit.md` | コミット（リポジトリの判定・メッセージの規約・しないこと）。`/commit`スキルの正本 |
| `workflows/knowledge-sync.md` | 作業ブランチの差分からknowledgeの更新案を出す。`/knowledge-sync`スキルの正本 |
| `workflows/knowledge-audit.md` | knowledgeの定期点検（lint・記載のないPR・行番号・findings）。月1回かリリース前。`/knowledge-audit`スキルの正本 |
| `workflows/ui-change.md` | UI改善の進め方。`/ui-change`スキルの正本（フロントのあるプロジェクトのみ） |

## プロジェクト固有の手順

| workflow | 概要 |
|---|---|
| `workflows/feature-development.md` | 機能追加の進め方（層の守り方・DB変更の規約・自動で走るチェック） |
| `workflows/branch-strategy.md` | 作業ブランチの作り方と命名規則 |
| `workflows/testing.md` | テストの実行方法・構成・落とし穴 |
| `workflows/release.md` | CI・ブランチ運用の実態・デプロイ |

<!-- 手順を足したら、この表に追記する -->

## 参照

- `architecture/overview.md`
- `roadmap.md`
