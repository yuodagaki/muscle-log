---
id: workflows-bugfix
title: 不具合修正の進め方（再現テスト→修正→回帰テスト）
category: workflows
status: stable

summary: 不具合を失敗するテストで再現してから直し、回帰テストとして残す手順と、修正のときに守ること
related:
  - workflows/index
  - workflows/investigation
  - workflows/knowledge-sync

tags:
  - workflows
  - bugfix
---

# 不具合修正の進め方

`/bugfix`スキルの正本。「〜が動かないので直して」「findingsの〜の対応を進めて」といった依頼で使う。

## 手順

1. **原因を特定する**。まだ特定できていなければ`workflows/investigation.md`の手順で調べ、原因と直し方の方針をユーザーに示して合意してから進む。findingsが起点なら、そのファイルの「対応案」と、判断済みかどうかを確かめる
2. **ブランチを切る**。対象のソースのベースブランチ（`knowledge.config.json`の`baseBranch`）が最新であることを確かめ、`workflows/branch-strategy.md`の命名規則で作業ブランチを切る
3. **失敗するテストで再現する（Red）**。不具合の症状をそのまま確かめるテストを書き、修正前に**失敗すること**を実行して確かめる。置き場所と書き方は`workflows/testing.md`
4. **修正する（Green）**。層の規約（`architecture/overview.md`）を守る。再現テストが通ることを確かめる
5. **回帰を確かめる**。触ったソースの全テストと、静的解析・型検査があればそれも通ることを確かめる（コマンドは`workflows/testing.md`）
6. **報告する**。原因、直したこと、再現テストの名前、修正前に失敗したことを確かめた結果を書く。画面の見た目や操作の確認が要るものは、何を見ればよいかを具体的に書いてユーザーに確認を頼む
7. findingsが起点の修正や、設計判断を含む修正なら、`/knowledge-sync`でknowledgeへの反映案を出す

## 守ること

- 不具合と関係ない既存の違反・気になる点は**ついでに直さない**。報告に含め、必要ならfindingsの案を出す
- テストを通すために、テストの期待値や規約テストの除外リストを書き換えない。書き換えが必要だと判断したら、理由を示してユーザーに確認する
- コミットはユーザーに頼まれたときだけ（`workflows/commit.md`）。pushやPRの作成をするかはプロジェクトの決まり（`CLAUDE.md`など）に従う
