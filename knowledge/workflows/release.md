---
id: workflows-release
title: CI・ブランチ運用の実態・デプロイ
category: workflows
status: draft

summary: mainへのpushでGitHub Actionsがテスト・ビルドしてGitHub Pagesに公開する流れ、PRでのCIが無いこと、公開パス、戻し方
related:
  - workflows/index
  - workflows/branch-strategy
  - architecture/pwa

tags:
  - workflows
  - release
---

# CI・ブランチ運用の実態・デプロイ

## CI

GitHub Actions の `ext:deploy-workflow` だけがある。

- きっかけ: `main` への push（PR のマージを含む）。PR を開いたときには何も走らない
- 内容: Node 24 で `npm ci` → `npm run test -- --run` → `npm run build`（`tsc -b` を含む）→ GitHub Pages へ公開
- lint（oxlint）は CI では走らない。手元か、Claude Code の作業終了時の検査で確かめる
- テストかビルドが失敗したら公開されず、前の版が残る

## ブランチ運用の実態

- 作業ブランチを `main` から切り、PR を作り、オーナーが GitHub 上で通常のマージ（マージコミット）をする
- `main` に直接コミットしない（最初の構築のコミットを除く）
- マージ後は、マージ済みのブランチをローカルとリモートから消す。PR がマージ済みになったことを確かめてから消す（開いている PR のブランチを消すと PR が閉じる）
- 命名は `workflows/branch-strategy.md`

## デプロイ

- `main` にマージすれば自動で公開される。手で公開する手順は無い
- 公開先は `https://<ユーザー>.github.io/<リポジトリ名>/`。ワークフローが `VITE_BASE_PATH` をリポジトリ名から設定する（`architecture/pwa.md`「公開パスとの関係」）
- リポジトリの Settings → Pages → Source は「GitHub Actions」
- 戻すとき: 問題のマージを `git revert` する PR を作ってマージする
- 公開してもアプリを開いている端末にはすぐ反映されないことがある（`findings/pwa-update-prompt-missing.md`）
- `ext:deploy-workflow` を変えると公開に直接影響するので、変える前にオーナーに確認する（`CLAUDE.md`「触ってはいけない場所」）

## リリース前にやること

- knowledgeの定期点検（`workflows/knowledge-audit.md`）
- 画面を変えたときは、iPhone の実機（Safari とホーム画面版）で崩れが無いか確かめる
