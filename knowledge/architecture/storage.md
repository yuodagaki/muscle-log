---
id: architecture-storage
title: IndexedDBのスキーマと変更の規約
category: architecture
status: draft

summary: Dexieで定義するrecords・metaの2テーブル、revisionによる変更の追跡、スキーマを変えるときの規約（versionを足す・書き換えない）
related:
  - architecture/overview
  - architecture/record
  - architecture/backup
  - workflows/feature-development

tags:
  - storage
  - indexeddb
  - convention
---

# IndexedDB のスキーマと変更の規約

記録は端末のブラウザの IndexedDB（データベース名 `muscle-log`）にだけ保存する。定義は `src/storage/db.ts` の `MuscleLogDB`（Dexie）。

## テーブル

| テーブル | 主キー・索引 | 中身 |
|---|---|---|
| `records` | 主キー `id`。索引 `date`・`part`・`[date+part]` | 記録1件ずつ（`src/domain/types.ts` の `WorkoutRecord`: `id`・`date`・`part`・`reps`・`createdAt`・`updatedAt`） |
| `meta` | 主キー `id`（常に `1` の1行だけ） | バックアップの管理情報（`BackupMetaRow`: `revision`・`lastBackupConfirmedAt`・`lastBackupRevision`）。行が無ければ `EMPTY_META` とみなす |

- `id` は `crypto.randomUUID()` で作る（`src/storage/recordsRepo.ts`）
- 今のスキーマは `version(1)` だけ

## 変更の追跡（revision）

- 記録を変える操作（追加・編集・削除・全件置換）は、`records` と `meta` を同じトランザクションで更新し、`meta.revision` を1増やす（`src/storage/recordsRepo.ts`、`src/storage/backup.ts` の `replaceAllRecords()`）
- 未バックアップかどうかは `revision` と `lastBackupRevision` を比べて決める（`architecture/backup.md`）
- 集計値（累計など）を保存しない。表示のたびに `records` 全件から計算する

## スキーマを変えるときの規約

利用者の端末にはすでにデータが保存されていて、開発者が消したり直したりできない。

- **既存の `version(1)` の定義を書き換えない**。変えるときは `this.version(2).stores({...})` を足し、データの移し替えが要るなら `.upgrade()` を書く
- 索引の追加だけでも version を上げる
- テーブルや項目を消すと、古いデータは読めなくなる。消す前に、書き出しの JSON（`version: 1`）との互換をどうするかを決める
- 書き出しの JSON の形を変えるなら `src/domain/constants.ts` の `EXPORT_SCHEMA_VERSION` を上げ、古い版のファイルを取り込めるようにするか決める（今の取り込みは `version: 1` だけを受け付ける）
- 変更前に必ずオーナーに確認する（`CLAUDE.md`「触ってはいけない場所」）

## テスト

- テストは `fake-indexeddb` の上で本物の Dexie を動かす（`src/test/setup.ts`）。各テストの前後で `db.records.clear()`・`db.meta.clear()` する
- `src/storage/persistence.test.ts`: 新しい接続（再読み込み相当）でも記録が見えること
- version を足したら、古い version で書いたデータが新しい version で開けることをテストする

## 参照

- 記録の書き込み: `architecture/record.md`
- 全件置換: `architecture/backup.md`
