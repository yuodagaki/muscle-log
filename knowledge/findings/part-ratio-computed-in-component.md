---
id: findings-part-ratio-computed-in-component
title: 部位別の比率を画面の部品が直接計算し、domainのpartRatio()が使われていない
category: findings
status: open

summary: 部位別の比率をBodyHeatmapSectionの中で直接計算しており、domainのpartRatio()は画面から使われていない
related: []

tags:
  - findings
  - aggregation
---

# 部位別の比率を画面の部品が直接計算し、domainのpartRatio()が使われていない

knowledge の `architecture/aggregation.md` を書く途中で見つけた。今の作業の範囲では直さない。

## 何が起きるか

- 部位別の比率（%）は、レポートの部品の中で `Math.round(部位の回数 / 総回数 * 100)` と直接計算している
- domain には同じ計算をする `partRatio()` があり、テストもあるが、画面からは呼ばれていない
- 計算結果は同じで、表示の不具合は無い。総回数0のときは部品の側で「記録がありません。」を出すので0で割ることもない
- 集計を domain に集める層の分け方（`architecture/overview.md`「層の構成」）から外れていて、定義を変えるときに直す場所が2つになる

## 該当箇所

- 部品: `src/components/report/BodyHeatmapSection.tsx` の `BodyHeatmapSection`
- domain: `src/domain/aggregation.ts` の `partRatio()`

## 対応案（未判断）

1. **部品から `partRatio()` を呼ぶ**: 丸めは部品の側で `roundToInt()` を使う。変更は数行で、既存のテストがそのまま効く
2. **`partRatio()` を消す**: 使われていない関数を残さない。ただし計算が部品の中に残り、テストが無くなる
3. **何もしない**: 表示は正しいままだが、定義が2か所に分かれたまま残る

## 次のアクション

- 次にレポート画面を触るときに、1 で直すかを決める
