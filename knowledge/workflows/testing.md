---
id: workflows-testing
title: テストの実行方法と書き方
category: workflows
status: draft

summary: テスト・型検査・lintの実行コマンド、テストの置き場所と使う道具、IndexedDB・時刻・人体図SVGの扱いなど書くときの落とし穴
related:
  - workflows/index
  - workflows/bugfix
  - architecture/storage
  - architecture/dates

tags:
  - workflows
  - testing
---

# テストの実行方法と書き方

## 実行コマンド

リポジトリのルートで実行する。

| 用途 | コマンド |
|---|---|
| 全テスト | `npx vitest run`（`npm run test` は watch で止まらない） |
| 絞り込み | `npx vitest run src/domain/aggregation.test.ts`、`npx vitest run -t "<テスト名の一部>"` |
| 型検査 | `npx tsc -b --noEmit` |
| lint | `npm run lint`（oxlint）。ファイルを指定するなら `npx oxlint <files>` |
| ビルド | `npm run build`（型検査を含む） |

Claude Code の作業終了時には、`.claude/knowledge-kit.json` の `verify` で型検査・lint・全テストが走る。

## テストの構成と置き場所

- テストは対象と同じディレクトリに `<対象>.test.ts(x)` で置く。E2E テストは無い
- 道具: Vitest（`globals: true`）、jsdom、Testing Library、`@testing-library/jest-dom`、`fake-indexeddb`。設定は `ext:vite-config` の `test`、準備は `src/test/setup.ts`
- 層ごとの書き方
  - domain: 純粋関数を直接呼ぶ（`src/domain/` の `*.test.ts`）
  - storage: fake-indexeddb の上で本物の Dexie を動かす（`src/storage/` の `*.test.ts`）
  - 画面・部品: 描画して、利用者に見える文言やラベルで探す（`src/pages/`・`src/components/` の `*.test.tsx`）

## 規約テスト

無い。層の依存の向き（`architecture/overview.md`）は機械では検査していない。

## 書くときの落とし穴

- **IndexedDB はテストの間で共有される**。DB を使うテストは `beforeEach`・`afterEach` で `db.records.clear()`・`db.meta.clear()` する
- **時刻**: 「今日」に依存するテストは `vi.useFakeTimers()`＋`vi.setSystemTime(new Date(年, 月-1, 日, 時))` でローカル時刻を固定する。Dexie や Testing Library の待ち合わせを止めたくないときは `vi.useFakeTimers({ toFake: ['Date'] })` にする（`src/pages/HomePage.test.tsx`）
- **人体図の SVG** は jsdom で取得できないので、比率など SVG 以外を見るテストでは `vi.mock('../body-map/BodyFigure', ...)` で消す（`src/components/report/BodyHeatmapSection.test.tsx`）
- **レイアウト**（横幅・はみ出し）は jsdom では再現しない。iPhone 実機で確かめる（`architecture/overview.md`「実装時の規約」の `min-w-0`）
- **Service Worker・ダウンロード・共有シート**もテストできない（`architecture/pwa.md`、`architecture/backup.md`）
- テストで値を確かめたいとき `console.log` は出力に出ないことがある。失敗する `expect` のメッセージで見る
