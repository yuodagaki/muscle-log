---
id: findings-continuity-calendar-logic-in-component
title: 継続カレンダーの日数の計算が部品の中にあり、テストが無い
category: findings
status: open

summary: 継続カレンダーの月ごと・年ごとの運動日数と日数を部品の中で計算しており、domainの関数にもテストにもなっていない
related: []

tags:
  - findings
  - aggregation
---

# 継続カレンダーの日数の計算が部品の中にあり、テストが無い

knowledge の `architecture/aggregation.md` を書く途中で見つけた。今の作業の範囲では直さない。

## 何が起きるか

- 継続カレンダーは、期間の種類ごとに表示を組み立てている。今年は月ごと、全期間は年ごとに「運動日数 / 日数」を出し、今週・今月は各日を運動日・休息日・未来の日に分ける
- この判定と日数の計算（月末・年末での切り取り、今日で止めること）を部品の中で行っていて、domain の集計の関数になっていない
- 部品にもテストが無い。月末・年の境目・うるう年で正しいかは、コードを読んで確かめるしかない
- 未確認: 今の表示に誤りがあるかどうか（実機・テストのどちらでも確かめていない）
- 集計を domain に集める層の分け方（`architecture/overview.md`「層の構成」）から外れている

## 該当箇所

- `src/components/report/ContinuityCalendar.tsx` の `ContinuityCalendar`

## 対応案（未判断）

1. **月ごと・年ごとの集計を domain に移してテストを書く**: `src/domain/aggregation.ts` に関数を足し、境目のテストを付ける。部品は表示だけにする
2. **部品のままテストだけ足す**: 変更は小さいが、層の分け方からは外れたまま
3. **何もしない**: 今のところ不具合の報告は無いが、境目の誤りに気づきにくい

## 次のアクション

- 次にレポート画面を触るときに、1 か 2 で直すかを決める
