---
id: workflows-feature-development
title: 機能追加の進め方
category: workflows
status: draft

summary: 新しい機能を追加するときに守る層の構造・データの変更の規約・テスト・使えるskillと自動で走るチェック
related:
  - workflows/index
  - architecture/overview
  - architecture/storage
  - workflows/testing

tags:
  - workflows
  - feature-development
---

# 機能追加の進め方

<!-- プロジェクトに合わせて埋める雛形。見出しは残し、当てはまらない節は「該当なし」と書くか削除する -->

## 始める前に

- 対象の機能の`business/<domain>.md` → `architecture/<domain>.md` → その`related`を読む
- 方針を決めて合意する必要がある規模なら、`templates/design-doc.md`の形で設計を書く

## 層の構造を守る

<!-- 例: Controller → Service → Repository の一方向。入力の検証はどこに書くか。詳しくは architecture/overview.md -->

## データの変更（マイグレーションなど）

IndexedDB のスキーマ（`src/storage/db.ts`）は既存の version を書き換えず、新しい version を足す。変える前にオーナーに確認する。詳しくは `architecture/storage.md`

## テスト

層ごとの書き方・実行方法・落とし穴は `workflows/testing.md`

## 使えるskill

- `/investigate`・`/bugfix`・`/knowledge-sync`・`/commit` — 調査・不具合修正・knowledgeへの反映・コミットの入口。手順の正本は`workflows/index.md`の各workflow

## 自動で走るチェック

<!-- AIツールのhooksやCIで、保存時・作業終了時に何が検査されるか。knowledgeスターターキットのpluginを使うなら、.claude/knowledge-kit.json に書いた整形・検査と、knowledgeのINDEXの検査が走る -->

## 終わったら

- knowledgeに反映が必要な変更なら`/knowledge-sync`で更新案を出す
