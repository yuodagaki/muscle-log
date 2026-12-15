---
id: architecture-pwa
title: PWAとオフライン
category: architecture
status: draft

summary: vite-plugin-pwaによるService Workerとmanifest、公開パスとの関係、オフラインで動く範囲、ホーム画面への追加の案内、更新の反映の未確認事項
related:
  - architecture/overview
  - workflows/release

tags:
  - pwa
  - offline
---

# PWA とオフライン

設定は `ext:vite-config` の `VitePWA()`（vite-plugin-pwa。Workbox で Service Worker を作る）。

## 何がキャッシュされるか

- ビルドした画面のファイル（`js`・`css`・`html`・`svg`・`png`・`ico`・`webmanifest`）を Service Worker が事前にキャッシュする（`workbox.globPatterns`）。2回目以降はネットワークが無くても起動できる
- 画面の遷移はすべて `index.html` に戻す（`navigateFallback`）
- 記録データは IndexedDB にあり、Service Worker のキャッシュには入れない。外部への通信も無いので、オフラインでも記録・閲覧・書き出しができる

## 公開パスとの関係

公開パス（Vite の `base`）は環境変数 `VITE_BASE_PATH` で決まり（既定は `/muscle-log/`）、manifest の `id`・`start_url`・`scope` と `navigateFallback` も同じ値を使う。公開先を変えるときはこの1か所を変える（`workflows/release.md`）。

## 更新の反映

- `registerType: 'prompt'`（利用者の操作で新しい版に切り替える方式）だが、更新を知らせる画面は作っていない。登録はビルド時に差し込まれる `registerSW.js` が行う
- そのため新しい版は、アプリの画面をすべて閉じるまで反映されないと考えられる。実機での確認と方針は `findings/pwa-update-prompt-missing.md`
- 更新しても IndexedDB の記録は消えない（キャッシュと保存領域は別）

## ホーム画面への追加

- iPhone では `beforeinstallprompt` が来ないので、設定画面に手順を出す（`src/components/settings/PwaInstallGuide.tsx` の `PwaInstallGuide`）。ホーム画面版で開いているとき（`display-mode: standalone`）は出さない
- 通常の Safari のタブとホーム画面版では、IndexedDB の保存領域が別になることがある。両方で同じ記録が見えるとは限らないと案内している
- `navigator.storage.persist()`（保存領域の永続化の依頼）は呼んでいない

## テスト

Service Worker と manifest にはテストが無い。ビルドして `dist/` の出力を見るか、実機で確かめる。

## 参照

- デプロイ: `workflows/release.md`
