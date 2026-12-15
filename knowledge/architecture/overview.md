---
id: architecture-overview
title: Architecture Overview
category: architecture
status: draft

summary: 技術スタック、層（pages・components・hooks・storage・domain）の責務と依存の向き、データの流れ、実装時の規約の要約
related:
  - README
  - architecture/aggregation
  - architecture/backup
  - architecture/body-map
  - architecture/dates
  - architecture/pwa
  - architecture/record
  - architecture/storage
  - business/overview
  - glossary/index
  - workflows/index

tags:
  - architecture
  - overview
---

# Architecture Overview

## 構成

ソースは `app` の1つ。バックエンドを持たない、ブラウザだけで完結する SPA（PWA）。記録は端末の IndexedDB にだけ保存し、外部へは送らない。バックアップは利用者の操作による JSON の書き出し・取り込みで行う。

- ビルドと配信: `main` への push で GitHub Actions がテスト・ビルドし、GitHub Pages に公開する（`workflows/release.md`）
- 公開パス（Vite の `base`）は環境変数 `VITE_BASE_PATH` で決まり、manifest の `start_url`・`scope` と Service Worker の `navigateFallback` も同じ値にそろえる

## 技術スタック

| レイヤー | 採用技術 |
|---|---|
| UI | React 19、TypeScript 7、Tailwind CSS 4 |
| ビルド | Vite 8 |
| 保存 | IndexedDB（Dexie 4） |
| グラフ | Recharts 3 |
| PWA | vite-plugin-pwa 2（Workbox。`registerType: 'prompt'`） |
| テスト | Vitest 5、Testing Library、jsdom、fake-indexeddb |
| 静的解析 | oxlint 1 |

## 層の構成

依存の向きは pages → components → hooks → storage → domain。domain はどこにも依存しない（React・Dexie を import しない）。

| 層 | 置き場所 | 責務 |
|---|---|---|
| アプリの骨組み | `src/App.tsx`、`src/components/layout/` | 下部ナビの3タブ（ホーム・レポート・設定）の切り替え。ルーターは使わない。レポート画面だけ遅延読み込み |
| 画面 | `src/pages/` | 画面ごとの組み立てと状態。`HomePage`・`ReportPage`・`SettingsPage` |
| 部品 | `src/components/<機能>/` | `body-map`（SVG人体図）、`record-entry`（入力・履歴）、`report`（グラフ・カレンダー）、`settings`（書き出し・取り込み）、`common` |
| フック | `src/hooks/` | 読み取りは `AppDataContext.tsx` の `AppDataProvider`／`useAppData()`、記録の書き込みは `useRecordActions.ts` の `useRecordActions()` |
| 保存 | `src/storage/` | Dexie の DB 定義（`db.ts`）、記録の CRUD（`recordsRepo.ts`）、バックアップ状態（`metaRepo.ts`）、書き出し・全件置換（`backup.ts`） |
| ドメイン | `src/domain/` | 型と部位の定義（`types.ts`・`constants.ts`）、集計（`aggregation.ts`）、日付計算（`dateUtils.ts`）、入力・取り込みの検証（`validation.ts`）、表示の整形（`format.ts`） |

例外: 設定画面の書き出し・取り込み（`src/components/settings/ExportSection.tsx`・`ImportSection.tsx`）と、未バックアップ表示（`hasUnbackedChanges()`）は、フックを通さず storage を直接呼ぶ。

## データの流れ

- **読み取り**: `AppDataProvider` が Dexie の `liveQuery`（`src/hooks/useLiveQuery.ts`）で `records` 全件と `meta` を購読し、Context で配る。書き込みがあれば自動で再描画される。集計はこの全件を受け取った画面側で domain の関数を呼んで行う
- **書き込み**: `useRecordActions()` が保存ロックで二重送信を防ぎ、IndexedDB のコミットが終わってから「保存済み」にする
- **変更の追跡**: `meta` の `revision` を記録の変更ごとに1増やし、利用者が書き出しを確認したときの値（`lastBackupRevision`）と比べて未バックアップかを判定する（`src/storage/metaRepo.ts` の `hasUnbackedChanges()`）

## 実装時の規約

- 記録の変更（追加・編集・削除・全件置換）は、`records` と `meta` を同じ Dexie トランザクションで更新し、`revision` を増やす（`src/storage/recordsRepo.ts`・`src/storage/backup.ts` の `replaceAllRecords()`）
- 保存前に domain の検証を通す。不正な入力は `InvalidRecordInputError` で止める（`src/storage/recordsRepo.ts` の `assertValidInput()`）
- 日付は端末のローカル暦日の `YYYY-MM-DD` 文字列で扱い、UTC に変換して日付を決めない（`src/domain/dateUtils.ts` の `todayLocalDateString()`）。`createdAt`・`updatedAt` だけが ISO 8601（UTC）。詳しくは `architecture/dates.md`
- 部位は6つの固定コード（`BODY_PARTS`）。左右は分けない
- DB スキーマ（`src/storage/db.ts`）を変えるときは、既存の `version()` を書き換えず新しい version を足す。利用者の端末に保存済みのデータがあるため。詳しくは `architecture/storage.md`
- 記録データを Service Worker のキャッシュや外部サービスへ送らない
- 入力欄（特に `type="date"`・`type="number"`）を `flex-1` で横に並べるときは `min-w-0` を付ける。iPhone Safari では入力欄が中身に応じた最小幅より縮まず、隣のボタンを画面の外へ押し出すため。`type="date"` は幅の指定が効くよう `appearance-none` も付ける（`src/components/layout/DateSelector.tsx` の `DateSelector`）。jsdom のテストでは見つからないので、実機で確かめる

## 主要ドメイン

| ドメイン | 文書 |
|---|---|
| 記録（入力・編集・削除） | `architecture/record.md` |
| 人体図（部位選択・ヒートマップ） | `architecture/body-map.md` |
| 集計とレポート | `architecture/aggregation.md` |
| バックアップ（書き出し・取り込み） | `architecture/backup.md` |
| PWA とオフライン | `architecture/pwa.md` |
| 日付の扱い | `architecture/dates.md` |
| IndexedDB のスキーマと変更の規約 | `architecture/storage.md` |

## 参照

- 業務知識: `business/overview.md`
- 構築の進め方: `roadmap.md`
