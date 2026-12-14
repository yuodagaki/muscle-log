---
id: adr-backup-reminder-after-7-days
title: 未バックアップの状態表示はすぐ出し、7日経過後にだけリマインドのバナーを出す
category: adr
status: stable

summary: 未バックアップの状態は即時に表示し、最終確認から7日以上かつ変更ありのときだけホームと設定にリマインドのバナーを出す判断
related:
  - business/overview
  - architecture/overview
  - glossary/gojuon-ma

tags:
  - adr
  - backup
---

# 未バックアップの状態表示はすぐ出し、7日経過後にだけリマインドのバナーを出す

## 決定

- 未バックアップかどうか（最終確認の後に記録が変わったか）の**状態表示**は、日数に関係なくすぐ出す。ホームの「バックアップ後に記録が変更されています。」と、設定の「未バックアップ変更 あり」
- それとは別に、最終確認から7日以上たち、かつその後に変更があるときだけ、ホームと設定に控えめな**リマインドのバナー**を出す。ホームのバナーから設定画面に移れる
- 一度もバックアップを確認していないときは、バナーを出さない。状態表示の「未作成」と、設定への導線で案内する
- 日数は暫定値の7日。通知許可やプッシュ通知は使わない

## 背景

実装仕様書（`muscle-log-handoff/SPEC.md` の 2.2・6.4）は「7日経過し、未バックアップ変更がある場合に控えめに促す」としていたが、実装には7日の条件が無く、状態表示だけがすぐに出ていた。knowledge を書く途中で食い違いとして見つけ、findings に起こした。

画面仕様を読み直すと、状態表示とリマインドは別のものとして書かれていた。

- 状態表示: `HOME_UI.md` の6、`SETTINGS_UI.md` の2・3。未バックアップ変更の有無をすぐ示す。表示文言の例に「バックアップ後に記録が変更されています」がある
- リマインド: `SETTINGS_UI.md` の6。7日以上かつ変更ありで、ホームと設定に控えめなバナー。一度も確認が無ければ「未作成」と表示して書き出しを案内する

既存の状態表示は仕様どおりで、欠けていたのはリマインドのバナーだった。

## 却下した案

- **状態表示そのものを7日経過後にだけ出す**: 表示が増えないが、未バックアップの状態をすぐ示すという画面仕様から外れ、データを失う危険に気づくのが遅れる
- **何もしない**: 仕様書とコードが食い違ったまま残り、長くバックアップしない利用者に促す手段が無い

## 実装

- 判定: `src/storage/metaRepo.ts` の `shouldRemindBackup()`（状態表示の判定 `hasUnbackedChanges()` の隣）
- 日数: `src/domain/constants.ts` の `BACKUP_REMINDER_DAYS`
- バナー: `src/components/common/BackupReminderBanner.tsx` の `BackupReminderBanner`
- 表示: `src/pages/HomePage.tsx` の `HomePage`、`src/pages/SettingsPage.tsx` の `SettingsPage`
- テスト: `src/storage/metaRepo.test.ts`、`src/pages/HomePage.test.tsx`、`src/pages/SettingsPage.test.tsx`

## 注意点

- 経過日数は、最終確認の時刻（`lastBackupConfirmedAt`、UTC）から今までの経過時間で数える（暦日ではない）。7日ちょうどで出る
- 判定は画面を描画するたびに今の時刻で行う。画面を開いたまま7日を過ぎても、再描画されるまでバナーは出ない
- 取り込み（全件置換）も変更として数えるので、取り込み後7日以上たつとバナーが出る（最終確認から7日以上の場合）

## 参照

- 用語: `glossary/gojuon-ma.md`（未バックアップ）
