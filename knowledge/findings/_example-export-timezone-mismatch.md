---
id: findings-example-export-timezone-mismatch
title: （例）CSV出力の日時だけがUTCのまま出ている
category: findings
status: example

summary: 書き方の見本。画面では日本時間で表示される注文日時が、CSV出力ではUTCのまま出ている
related: []

tags:
  - example
  - findings
---

> **これは書き方の例（example）。架空の内容で、このプロジェクトの問題ではない。** 実際のfindingsを書いたら削除する。本物のfindingsの`status`は`open`か`investigating`にする。

# （例）CSV出力の日時だけがUTCのまま出ている

注文一覧の不具合を調べている途中で見つけた。今回の修正の範囲外なので、判断を待つためにここに残す。

## 何が起きるか

- 画面の注文一覧では、注文日時が日本時間（UTC+9）で表示される
- 同じ一覧の「CSVで出力」では、注文日時がUTCのまま出る（9時間ずれる）
- 未確認: 経理がこのCSVを取り込む前提で時刻を補正しているかどうか。補正しているなら、直すと逆にずれる

## 該当箇所

- 画面の表示: `frontend:src/features/order/formatDate.ts`の`formatOrderDate()`で日本時間に変換している <!-- path-check: ignore -->
- CSV出力: `backend:app/Services/OrderExportService.php`の`toRows()`は保存値（UTC）をそのまま書き出している <!-- path-check: ignore -->

## 対応案（未判断）

1. **CSVも日本時間にする**: 画面と揃う。ただし取り込み側で補正していると二重に補正される
2. **列名に「(UTC)」を付ける**: 挙動は変えずに誤解を防ぐ
3. **何もしない**: 問い合わせが来るまで現状のまま

## 次のアクション

経理の担当者に、CSVの取り込み時に時刻を補正しているかを確かめる。
