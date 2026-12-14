---
id: templates-review-result
title: レビュー結果の型
category: templates
status: stable

summary: コードレビューの指摘事項を報告するときの1件ごとの項目、並び順、心構え
related:
  - workflows/feature-development

tags:
  - templates
  - review
---

# レビュー結果の型

コードレビューの結果は、1件ずつ次の項目で整理する。

## 1指摘あたりの構成

| 項目 | 内容 |
|---|---|
| `file` | 指摘対象のリポジトリ相対パス |
| `line` | 該当行（1始まり） |
| `category` | 種別（kebab-case。例: `correctness`, `simplification`, `efficiency`, `test-coverage`, `security`） |
| `summary` | 欠陥そのものを1文で（何が問題か） |
| `failure_scenario` | 「どんな入力・状態のときに」「何が壊れる／間違った結果になるか」を具体的に |
| `short_summary` | 60文字以内の短いラベル（結論のみ。理由や影響は含めない） |
| `verdict` | 検証を経た場合のみ: `CONFIRMED`（確実）／`PLAUSIBLE`（疑わしいが未確証） |

## 並び順

指摘は**深刻度が高い順**に並べる。指摘が無ければ空として報告する（無理に指摘を作らない）。

## 心構え

- 実際に起きうる失敗シナリオを言えない指摘は載せない（「べき論」だけの指摘を避ける）
- 1つの指摘は1つの欠陥に絞る（複数の懸念を1件にまとめない）
- 修正を実際に適用した場合は、`outcome`（`fixed`／`skipped`／`no_change_needed`）を添えて報告し直す

## 参照

- 機能追加の進め方: `workflows/feature-development.md`
