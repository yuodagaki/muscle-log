---
id: architecture-body-map
title: 人体図の実装
category: architecture
status: draft

summary: 人体図SVGの構造（当たり判定のパス）、BodyFigureでの読み込み・イベント・配色の後付け、選択とヒートマップの2つのモード
related:
  - architecture/overview
  - architecture/record
  - architecture/aggregation
  - business/body-map

tags:
  - body-map
---

# 人体図の実装

業務上のルールは `business/body-map.md`。

## 置き場所

| 役割 | 場所 |
|---|---|
| SVG の素材 | `src/assets/body/anatomy-front.svg`・`anatomy-back.svg` |
| 素材の読み込み | `src/components/body-map/anatomySvg.ts` の `loadAnatomySvg()` |
| 描画と操作 | `src/components/body-map/BodyFigure.tsx` の `BodyFigure` |
| ホームの部位選択 | `src/components/body-map/BodyMapSelector.tsx`（正面・背面のタブ＋`BodyFigure`）、`src/components/body-map/PartSelector.tsx`（テキストのボタン） |
| レポートのヒートマップ | `src/components/report/BodyHeatmapSection.tsx` |
| スタイル | `src/index.css` の `.anatomy-figure .muscle-region` |

## SVG の構造

- 人体のイラストは SVG に埋め込んだ画像で、その上に部位ごとの透明な当たり判定のパス（`class="muscle-region"`・`data-muscle="<部位コード>"`）が重なっている
- 当たり判定のパスには、素材の時点で `role="button"`・`tabindex="0"`・`aria-label`（部位名）が付いている
- 部位の識別は `data-muscle` だけで行う。素材の `id` は使わない

## BodyFigure の処理

React の部品としてパスを描くのではなく、素材をそのまま差し込み、あとから DOM に手を入れる。

1. `loadAnatomySvg()` で SVG を文字列として取得する（面ごとにキャッシュ）。失敗したら「人体図を読み込めませんでした。」
2. `dangerouslySetInnerHTML` で差し込む
3. 差し込んだあと、`id` をすべて消す（正面・背面を同時に出したときの重複を避けるため）
4. モードごとに後付けする
   - `select`: パスに click と keydown（Enter・スペース）を付け、選択中のパスに `is-selected` と `aria-pressed` を付ける
   - `heatmap`: パスの操作用の属性を外し、SVG 全体を `role="img"` にする。部位ごとに灰色のヴェールを重ね、強度（`heatmapIntensities()`）が高いほどヴェールを薄くする（最大の不透明度は `HEATMAP_MAX_VEIL_OPACITY`）

## 選択の状態

- 選んでいる部位と面は `HomePage` が持ち、`BodyMapSelector` と `PartSelector` の両方に同じ値を渡す。面を切り替えても部位はそのまま
- 部位の色は `src/domain/constants.ts` の `BODY_PART_CATEGORY_COLORS`。イラスト側の色と合わせている

## テスト

人体図の部品にはテストが無い。jsdom では SVG の取得（`fetch`）と描画の確認が難しく、実機・ブラウザでの確認に頼っている。

## 参照

- 業務ルール: `business/body-map.md`
- ヒートマップの強度: `architecture/aggregation.md`
