---
id: business-overview
title: Business Overview
category: business
status: draft

summary: アプリの目的と設計方針、想定規模、利用者、主要機能（記録・人体図・レポート・バックアップ・PWA）の一覧
related:
  - README
  - architecture/overview
  - business/aggregation
  - business/backup
  - business/body-map
  - business/record
  - business/report
  - glossary/index
  - workflows/index

tags:
  - business
  - overview
---

# Business Overview

## このプロダクトとは

筋トレの回数を部位別に手早く記録し、積み重ね・継続・部位間の偏りを見えるようにする個人用の Web アプリ（PWA）。主な利用環境は iPhone の Safari と、ホーム画面に追加した PWA。

方針:

- 正確な負荷の測定より、続けて記録できることを優先する。種目・セット・重量・消費カロリーは扱わない
- 1回の入力では代表する1部位だけを選ぶ。どの部位にするかは利用者に任せる
- 回数の比率を医学的・健康上の評価として扱わない（「均等が理想」などの評価文言を出さない）
- アカウント・バックエンド・クラウド同期は持たない。記録は端末内に保存し、利用者が JSON ファイルで書き出して持つ

## 想定利用規模

利用者は1人（自分の端末で使う個人用）。記録は1日に数件程度で、全件をメモリに読み込んで集計する前提で作っている（`architecture/overview.md`「データの流れ」）。取り込める JSON ファイルの上限は 10MB（`src/domain/constants.ts` の `MAX_IMPORT_FILE_SIZE_BYTES`）。

## 対象ユーザー（ロール）

ロール・権限は無い。端末の利用者1人がすべての操作を行う。

## 主要機能一覧

| 機能 | 概要 | 詳細ドキュメント |
|---|---|---|
| 記録 | ホーム画面で日付と部位を選び、回数を記録する。「入力して記録」と、定型値（+5・+10・+20）を即保存する「ワンタップ」の2つの方式。同じ日・同じ部位の記録も1件ずつ別の履歴として残る。履歴は1件単位で編集・削除できる。未来の日付は選べない | `business/record.md` |
| 人体図 | 前面・背面を切り替えられる人体の SVG で部位を選ぶ。テキストのボタンでも同じ操作ができる。部位は胸・背中・肩・腕・腹・脚の6つで、左右は分けない | `business/body-map.md` |
| レポート | 期間（今週・今月・今年・全期間）ごとの総回数・運動日数・1日あたり平均・運動実施率・部位別の回数と比率、日別・週別・月別の推移、継続カレンダー、部位別の回数を色の濃さで示す人体図 | `business/report.md`（画面）、`business/aggregation.md`（数値の定義） |
| バックアップ | 全記録を JSON ファイルに書き出す。保存できたかは利用者に確認してもらい、確認後に記録が変わると「未バックアップ」と表示し、最終確認から7日以上たつとホームと設定でバックアップを促す。JSON の取り込みは検証とプレビューのあと全件を置き換える | `business/backup.md` |
| PWA | ホーム画面に追加でき、オフラインでも起動・記録・閲覧できる。設定画面にホーム画面への追加の案内がある | `architecture/pwa.md` |

新しい機能の文書を書いたら、この表にも追記する。

## 参照

- 技術的な実現方法: `architecture/overview.md`
- 用語: `glossary/index.md`
- 構築の進め方: `roadmap.md`
