---
id: glossary-gojuon-ma
title: 用語（ま行）
category: glossary
status: draft

summary: 未バックアップの意味とコード上の名前
related:
  - glossary/index
  - adr/backup-reminder-after-7-days

tags:
  - glossary
---

# 用語（ま行）

## 未バックアップ

- 意味: 最後にバックアップを確認した後に、記録が変わった状態（取り込みによる全件置換も含む）
- コード: `src/storage/metaRepo.ts` の `hasUnbackedChanges()`。記録の変更ごとに増える `revision` と、確認時の `lastBackupRevision` を比べる
- 状態表示とリマインドの違い: 未バックアップの状態はすぐ表示する。最終確認から7日以上たって未バックアップのときは、別にリマインドのバナーも出す（`src/storage/metaRepo.ts` の `shouldRemindBackup()`、`adr/backup-reminder-after-7-days.md`）
