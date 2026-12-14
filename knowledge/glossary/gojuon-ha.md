---
id: glossary-gojuon-ha
title: 用語（は行）
category: glossary
status: draft

summary: 部位・バックアップの意味とコード上の名前
related:
  - glossary/index

tags:
  - glossary
---

# 用語（は行）

## 部位

- 意味: 記録を付ける体の区分。胸・背中・肩・腕・腹・脚の6つ。左右は分けない。1件の記録は代表する1部位にだけ属する
- コード: `BODY_PARTS`・`BodyPart`（`src/domain/types.ts`）。表示名は `BODY_PART_LABELS`（`src/domain/constants.ts`）
- コード値: `chest`・`back`・`shoulders`・`arms`・`abs`・`legs`

## バックアップ

- 意味: 書き出した JSON ファイルを利用者が保存したと確認した状態。端末内への保存（IndexedDB）とは別のもの
- コード: `BackupMetaRow` の `lastBackupConfirmedAt`・`lastBackupRevision`（`src/domain/types.ts`）、`src/storage/metaRepo.ts` の `confirmBackup()`
