---
id: glossary-index
title: Glossary Index
category: glossary
status: draft

summary: プロジェクト固有用語の索引ハブ。子ファイルは用語が登場した時点で作る

related:
  - README
  - architecture/overview
  - business/overview
  - glossary/gojuon-a
  - glossary/gojuon-ka
  - glossary/gojuon-sa
  - glossary/gojuon-ta
  - glossary/gojuon-ha
  - glossary/gojuon-ma
  - glossary/gojuon-wa

tags:
  - glossary
  - index
---

# Glossary Index

## 運用ルール

- 用語が実際にコード・ドキュメントに登場した時点で、該当する子ファイルを作る（空ファイルを先回りして作らない）
- **英字・略語**: `glossary/alphabet-a-f.md`のようにアルファベットの範囲で分割する（範囲は実際の用語数を見ながら調整する）
- **日本語**: 50音の行単位で分割する（`glossary/gojuon-a.md`＝あ行、`glossary/gojuon-ka.md`＝か行 …）
- 1つの用語には、意味・コード上の名前（クラス名・Enum値など、実装の参照の形で）・表記ゆれ・使わない言い方を書く

## 索引

| ファイル | 用語 |
|---|---|
| `glossary/gojuon-a.md` | 運動日数、運動実施率、1日あたり平均、入力して記録 |
| `glossary/gojuon-ka.md` | 回数、記録、休息日、書き出し |
| `glossary/gojuon-sa.md` | 集計期間、全件置換、人体図、選択日 |
| `glossary/gojuon-ta.md` | 取り込み |
| `glossary/gojuon-ha.md` | 部位、バックアップ |
| `glossary/gojuon-ma.md` | 未バックアップ |
| `glossary/gojuon-wa.md` | ワンタップ |

`business/`・`architecture/`を書く中で出てきた用語をここに追記していく。

## 参照

- `business/overview.md`
- `architecture/overview.md`
