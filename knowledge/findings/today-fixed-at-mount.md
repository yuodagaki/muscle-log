---
id: findings-today-fixed-at-mount
title: 画面を開いたまま日付が変わると、「今日」が前日のまま残る可能性
category: findings
status: open

summary: ホームとレポートは今日の日付を初回描画時に1回だけ決めるため、開いたまま日付をまたぐと前日を今日として扱う可能性がある
related: []

tags:
  - findings
  - record
  - date
---

# 画面を開いたまま日付が変わると、「今日」が前日のまま残る可能性

knowledge の `architecture/record.md` を書く途中で、コードを読んで気づいた。

## 何が起きるか

- `HomePage`・`ReportPage` は、今日の日付を `useMemo(() => todayLocalDateString(), [])` で初回描画時に1回だけ決めている
- コードから読み取れる範囲では、日付をまたいでも再読み込みするまで次のようになる
  - ホームの「今日」と既定の日付が前日のまま。日付の上限も前日なので、新しい日の記録を付けられない
  - レポートの期間の終わりも前日のまま
- 未確認: iPhone のホーム画面版 PWA で、バックグラウンドから戻ったときに画面が作り直されるかどうか。作り直されないなら、夜に開いて朝に使う場合に起きる
- タブを切り替えると `HomePage` は作り直されるので、タブを行き来すれば直る（コードから読んだ範囲）

## 該当箇所

- `src/pages/HomePage.tsx` の `HomePage`（`todayLocalDate`）
- `src/pages/ReportPage.tsx` の `ReportPage`（`todayLocalDate`）

## 対応案（未判断）

1. **画面が表に戻ったとき（`visibilitychange`）に今日の日付を取り直す**: 選んでいる日付が古い「今日」だったら新しい今日に合わせる
2. **何もしない**: タブの切り替えか再読み込みで直る。実機で起きないと分かればこれでよい

## 次のアクション

- 実機（iPhone のホーム画面版）で、夜に開いたまま翌朝に戻ったときの表示を確かめる
