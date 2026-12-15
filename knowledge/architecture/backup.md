---
id: architecture-backup
title: バックアップの実装
category: architecture
status: draft

summary: 書き出し（スナップショット・JSON生成・ダウンロード・保存の確認）と取り込み（検証・プレビュー・全件置換）の流れ、revisionでの未バックアップ判定、テストの範囲
related:
  - architecture/overview
  - business/backup
  - adr/backup-reminder-after-7-days

tags:
  - backup
  - settings
---

# バックアップの実装

業務上のルールは `business/backup.md`。

## 置き場所

| 役割 | 場所 |
|---|---|
| 書き出しの画面 | `src/components/settings/ExportSection.tsx` の `ExportSection`（ダウンロードは同じファイルの `triggerDownload()`） |
| 取り込みの画面 | `src/components/settings/ImportSection.tsx` の `ImportSection` |
| スナップショット・JSON の生成・全件置換・プレビュー | `src/storage/backup.ts` の `readExportSnapshot()`・`buildExportPayload()`・`exportFileName()`・`replaceAllRecords()`・`buildImportPreview()` |
| 取り込みの検証 | `src/domain/validation.ts` の `validateImportPayload()`（記録1件ずつは `validateWorkoutRecordShape()`） |
| バックアップの状態 | `src/storage/metaRepo.ts` の `confirmBackup()`・`hasUnbackedChanges()`・`shouldRemindBackup()` |
| 状態の表示 | `src/pages/SettingsPage.tsx`、`src/pages/HomePage.tsx`、`src/components/common/BackupReminderBanner.tsx` |
| JSON の形式 | `src/domain/types.ts` の `ExportPayload`、`src/domain/constants.ts` の `EXPORT_SCHEMA_VERSION`・`MAX_IMPORT_FILE_SIZE_BYTES` |

設定画面の部品はフックを通さず storage を直接呼ぶ（`architecture/overview.md`「層の構成」の例外）。

## 書き出しの流れ

1. `readExportSnapshot()` が読み取りトランザクションで `records` 全件と `meta.revision` を一緒に読む（記録とリビジョンがずれないように）
2. `buildExportPayload()` が全件を検証し、`version`・`exportedAt`（UTC の ISO 8601）・`records` の JSON を作る。不正な記録があれば `SnapshotValidationError`
3. `triggerDownload()` が Blob の URL を作って `<a download>` をクリックする。Safari の共有シートが開く時間を見て、2秒後に URL を解放する
4. 書き出した時点の `revision` を状態に持ち、確認のダイアログで「保存した」なら `confirmBackup(その revision)` を呼ぶ。今の revision ではなく書き出した時点の値を記録するので、確認待ちの間の変更は未バックアップのまま残る

## 取り込みの流れ

1. 隠した `<input type="file">` をボタンから `click()` で開く。`<label>` で囲まない（iOS Safari で二重に開き、選んだあとの change が来なくなる不具合があったため。部品内のコメント）
2. サイズ（`MAX_IMPORT_FILE_SIZE_BYTES`）→ `file.text()` → `JSON.parse()` → `validateImportPayload()` の順に検査し、どこかで失敗したらその理由の文言を出して終える。検証は全件を見て、1件でも不正なら全体を拒否する（部分的に取り込まない）
3. `buildImportPreview()` で件数と期間を作り、確認のダイアログに出す
4. 「復元する」で `replaceAllRecords()` が1つのトランザクションで `records` を空にして一括追加し、`revision` を増やす。失敗すれば Dexie がロールバックし、元の記録が残る

## 未バックアップの判定

`meta` の `revision`（記録の変更ごとに1増える）と `lastBackupRevision`（確認した書き出しの時点の値）を比べる。詳しくは `architecture/overview.md`「データの流れ」と `adr/backup-reminder-after-7-days.md`。

## テスト

- `src/storage/backup.test.ts`: 書き出した JSON が取り込みの検証を通ること、確認したときだけバックアップ済みになり確認後の変更は未バックアップになること、全件置換、不正なファイルで記録が変わらないこと、プレビュー
- `src/domain/validation.test.ts`: 回数・部位・日付・時刻の検証、バージョン違い、ID の重複、形の崩れた JSON の拒否
- `src/components/settings/ImportSection.test.tsx`: ファイル選択が1回だけ開くこと、不正な JSON・不正な内容で記録が変わらないこと、確認してはじめて置き換わること
- `src/storage/metaRepo.test.ts`・`src/pages/SettingsPage.test.tsx`: リマインドの判定と表示
- 書き出しの画面（`ExportSection`）の操作と、ダウンロード・共有シートの動きにはテストが無い（実機で確かめる）

## 参照

- 業務ルール: `business/backup.md`
- 全体の構成: `architecture/overview.md`
