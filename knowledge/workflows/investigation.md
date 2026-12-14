---
id: workflows-investigation
title: 調査の進め方（仕様・原因・影響範囲）
category: workflows
status: stable

summary: コードを変更せずに仕様・不具合の原因・変更の影響範囲を調べて報告する手順と、レポートの形、findingsへの記録
related:
  - workflows/index
  - workflows/bugfix

tags:
  - workflows
  - investigation
---

# 調査の進め方

`/investigate`スキルの正本。「〜を調べて」「〜の原因は？」「影響範囲を知りたい」といった依頼で使う。

## 原則

- **コード・設定・knowledgeを変更しない**。調べて報告するまでが範囲。修正が必要なら、報告の最後に提案し、ユーザーの判断を待つ（修正は`workflows/bugfix.md`）
- **確かめた事実だけを書く**。コード・設定・git履歴・テスト結果で確かめたことと、確かめていないこと（推測）を分け、推測には「未確認」と書く
- knowledgeとコードが食い違ったらコードが正。食い違いは報告に含め、knowledgeの修正を提案する

## 手順

1. 依頼を「何が知りたいか（仕様／原因／影響範囲）」と「対象の機能」に言い直す。曖昧なら、調べ始める前に確認する
2. `INDEX.md`で関連文書を選び、`business/<domain>.md` → `architecture/<domain>.md` → その`related`の順に必要なところだけ読む。過去の判断は`adr/index.md`、未解決の疑問は`findings/`を見る
3. knowledgeが指す実装を読む。ファイルを丸ごと読む前に、検索（grepなど）でクラス・関数の場所を絞る。どのソースのコードかは`knowledge.config.json`の`sources`で確かめる
4. 必要なら動かして確かめる。テスト・REPL・ログなど、そのプロジェクトで使える手段は`workflows/testing.md`を見る。確かめるために書いた一時的なテストやファイルは、作業ツリーの外に置くか、終わったら消す
5. 影響範囲を調べるときは、呼び出し元（画面・API・バッチ・非同期処理・イベントの購読側）と、ソースをまたぐ呼び出し（フロントからAPIなど）、テストの有無まで追う
6. レポートを書く（次節）

## レポートの形

- **結論**（1〜3行）
- **根拠**: 実装の参照は「ファイルパス＋メソッド名」を主にし、行番号は補助にする（書き方は`README.md`の「実装の参照」）
- **未確認のこと**と、確かめるには何が要るか
- **提案**（修正・knowledgeの更新・findingsへの記録）。実施はしない

## findingsへの記録

結論が出ない疑問や、意図した仕様か不具合か判断できないものは、`findings/<topic>.md`の案（`templates/finding.md`の形）をレポートに含める。書くのはユーザーの承認後。運用は`README.md`の「findingsの運用ルール」に従う。
