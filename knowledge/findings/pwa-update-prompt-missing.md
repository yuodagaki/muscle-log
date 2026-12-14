---
id: findings-pwa-update-prompt-missing
title: PWAの更新を適用する画面が無く、新しい版がすぐには反映されない可能性
category: findings
status: open

summary: Service Worker は更新の確認待ち（prompt）の設定だが、更新を知らせて適用する画面が無い
related: []

tags:
  - findings
  - pwa
---

# PWAの更新を適用する画面が無く、新しい版がすぐには反映されない可能性

knowledge の `architecture/overview.md` を書く途中で、PWA の設定とコードを見比べて見つけた。

## 何が起きるか

- `vite.config.ts` の `VitePWA()` は `registerType: 'prompt'`（利用者の操作で更新を適用する方式）になっている
- `src/` には `virtual:pwa-register` を使う箇所が無く、更新を知らせる画面も、新しい Service Worker に `SKIP_WAITING` を送る処理も無い
- 手元の古いビルド（`dist/`）では、登録は自動で差し込まれた `registerSW.js` が行い、`sw.js` は `SKIP_WAITING` のメッセージを受けたときだけ待機を解除する
- このため、新しい版を公開しても、新しい Service Worker は待機したままになり、アプリの画面をすべて閉じるまで古い版が使われ続けると考えられる
- 未確認: iPhone のホーム画面版 PWA で実際にどうなるか（アプリを閉じて開き直すだけで更新されるか）。最新のビルドでも同じ出力になるか
- 仕様書（`muscle-log-handoff/SPEC.md` の 8）は「更新通知を出す場合は、記録保存処理中の強制リロードを避ける」とだけあり、更新通知を出すかどうかは決めていない（`[暫定]`）

## 該当箇所

- 設定: リポジトリ直下の `vite.config.ts` の `VitePWA()`（ソースの `pathPrefixes` の外）
- 画面: `src/App.tsx`（更新を知らせる部品は無い）

## 対応案（未判断）

1. **更新を知らせる画面を足す**: `virtual:pwa-register` の `needRefresh` を受けて控えめなバナーを出し、利用者の操作で更新する。保存処理中は更新を待たせる必要がある
2. **`registerType: 'autoUpdate'` にする**: 画面は要らない。ただし記録の保存中に再読み込みが起きないかを確かめる必要がある
3. **何もしない**: 更新の反映が遅れるが、記録データ（IndexedDB）には影響しない

## 次のアクション

- 実機（iPhone のホーム画面版）で、新しい版を公開したあとに何回起動すると反映されるかを確かめる
- その結果を見て、更新を知らせる必要があるかをオーナーと決める
