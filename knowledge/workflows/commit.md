---
id: workflows-commit
title: コミットの進め方（リポジトリの判定・メッセージの規約）
category: workflows
status: stable

summary: 変更がどのgitリポジトリに属するかを判定し、規約に沿ったメッセージでリポジトリごとにコミットする手順と、しないこと
related:
  - workflows/index
  - workflows/branch-strategy

tags:
  - workflows
  - commit
---

# コミットの進め方

`/commit`スキルの正本。ユーザーに「コミットして」と頼まれたときだけ使う。

## リポジトリの判定

knowledge・各ソース・AIツールの設定は、同じリポジトリのこともあれば別々のリポジトリのこともある。変更したファイルを含むgitリポジトリ（`git rev-parse --show-toplevel`）ごとに、別のコミットにする。

- ソースの場所は`knowledge.config.json`の`sources`
- AIツールのskillには、起動時に各リポジトリの状態が表示される

## メッセージ

<!-- プロジェクトの規約に合わせて書き換える。以下はキットの既定値 -->

- `<prefix>: <要約>`。prefixは`feat`・`fix`・`refactor`・`perf`・`test`・`docs`・`chore`・`style`
- 要約は「何をしたか」を1行で。必要なら空行のあとに箇条書きで理由・内容を足す
- AIエージェントがコミットする場合は、ツールが指定する帰属表示（`Co-Authored-By`など）を末尾に付ける

## 手順

1. 各リポジトリの`git status`で変更を確かめ、コミットに含めるファイルを決める。依頼と関係ない変更（他の作業の途中のもの）は含めない
2. コミット前に確かめる
   - ソース: ベースブランチ（`baseBranch`）や本番用のブランチに直接コミットしない。ベースブランチにいるなら作業ブランチを切る（`workflows/branch-strategy.md`）
   - knowledge: `node <knowledgeのパス>/scripts/generate-index.mjs --check`が通ること
   - シークレット（`.env`・鍵・認証情報）が含まれていないこと
3. **ファイルを個別に指定してステージする**（`git add <path>`）。`git add -A`・`git add .`・`git commit -a`は使わない（意図しないファイルが混ざるのを防ぐため）
4. コミットし、`git log -1`と`git status`で結果を確かめて報告する

## しないこと

- push・PRの作成（頼まれた場合と、プロジェクトの決まりで許されている場合を除く）
- `--no-verify`や`--amend`（頼まれた場合を除く）
