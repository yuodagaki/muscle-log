---
id: ai-roadmap
title: 知識ベースの構築ロードマップ
category: ai
status: draft

summary: このプロジェクトのknowledgeをどの順番・粒度で埋めていくかの計画と、運用に入ってからの記録

related:
  - README

tags:
  - ai
  - knowledge-base
  - roadmap
---

# 知識ベースの構築ロードマップ

> 作業用の文書なので、1トピック・100行のルールは厳密には適用しない。参照される側の文書から先に書き、1機能ずつ`business/`・`architecture/`・`glossary/`をまとめて埋める。

## 1. 知識の出どころ（正／参考）

| 出どころ | 位置づけ | 主な行き先 |
|---|---|---|
| ソースコード（`knowledge.config.json`の`sources`） | **正** | `architecture/`・`business/`・`glossary/` |
| 実装仕様書（`muscle-log-handoff/SPEC.md`）と画面別の UI 資料（`HOME_UI.md`・`REPORT_UI.md`・`SETTINGS_UI.md`・`muscle-log-body-ui/BODY_UI.md`） | 参考（コードで裏取りしてから書く。`[暫定]` の項目は findings に起こす） | `business/`・`findings/` |
| `README.md`（リポジトリ直下） | 参考 | `workflows/`（開発・デプロイの手順） |

## 2. フェーズ計画

| Phase | 内容 | 対象 | 状態 |
|---|---|---|---|
| 0 | 土台（ハブファイル） | `business/overview`・`architecture/overview`・`glossary/index`・`workflows/index` | 着手中 |
| 1 | 小さく検証しやすい機能で型を試す | 集計（期間・合計・運動日数・1日平均・部位比率・推移） | 未着手 |
| 2 | 中核ドメイン | 記録（入力・即時加算・履歴の編集と削除）、人体図（部位選択・ヒートマップ） | 未着手 |
| 3 | 派生機能・管理機能 | レポート画面、バックアップ（書き出し・取り込みの全件置換・未バックアップ表示） | 未着手 |
| 4 | 横断的な規約・workflows | 日付の扱い、IndexedDB のスキーマと変更の規約、PWA とオフライン、テスト、デプロイ（GitHub Pages） | 未着手 |
| 5 | ADRの後追い・templatesの調整 | — | 未着手 |

## 3. 要相談・未決定事項

<!-- 知識ベースの作り方に関するものだけを書く。プロダクトの仕様・設計で決まっていないことは findings/ に置く（README「本文の書き方」） -->

- 仕様書の `[暫定]` 項目（PWA、保存方式、バックアップの促し、取り込みは全件置換のみ、技術スタック、プリセット値、日付の扱い）を、findings にまとめて起こすか、実装済みのものは ADR として後追いで記録するか
- Phase 1 の集計は、業務ルール（`business/`）と実装（`architecture/`）を1つずつに分けるか、まとめて1つにするか

## 4. 運用フェーズでの追記ログ

<!-- 構築が終わってからの大きな変化（構成の変更・ルールの見直し）を日付付きで追記する -->
