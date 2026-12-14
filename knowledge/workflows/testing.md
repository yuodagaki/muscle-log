---
id: workflows-testing
title: テストの実行方法と書き方
category: workflows
status: draft

summary: ソースごとのテスト・静的解析・型検査の実行コマンド、テストの構成と置き場所、規約テスト、書くときの落とし穴
related:
  - workflows/index
  - workflows/bugfix

tags:
  - workflows
  - testing
---

# テストの実行方法と書き方

<!-- プロジェクトに合わせて埋める雛形。bugfix・investigation・ui-change の各workflowが、コマンドをここから読む -->

## 実行コマンド

| ソース | 用途 | コマンド |
|---|---|---|
| <!-- backend --> | 全テスト | <!-- 例: php artisan test --parallel / pytest / go test ./... --> |
| <!-- backend --> | 絞り込み | <!-- --> |
| <!-- backend --> | 静的解析・型検査 | <!-- --> |
| <!-- frontend --> | 型検査・lint・整形の検査 | <!-- --> |

<!-- 作業ディレクトリ（ソースのルートで実行するか）も書く -->

## テストの構成と置き場所

<!-- 単体・結合・E2Eの区分と、それぞれの置き場所（実装の参照の形で） -->

## 規約テスト

<!-- 層の依存方向などを機械で検査するテストがあれば、その場所と内容。除外リストを勝手に書き換えない -->

## 書くときの落とし穴

<!-- テスト用DB・並列実行・時刻・外部サービスの差し替えなど、ハマったことを書き足していく -->
