---
id: workflows-knowledge-sync
title: knowledgeへの反映の進め方（作業ブランチの差分→更新案）
category: workflows
status: stable

summary: 各ソースの作業ブランチとベースブランチの差分から、knowledgeの更新要否を仕分けて更新案を出す手順。findingsの昇格確認、反映先の目安、承認後の編集
related:
  - workflows/index
  - workflows/bugfix
  - workflows/investigation

tags:
  - workflows
  - knowledge
---

# knowledgeへの反映の進め方

`/knowledge-sync`スキルの正本。機能追加・不具合修正のあとに「knowledgeに反映して」と頼まれたときに使う。**更新案の提示までで止まり、編集はユーザーの承認後に行う。コミットはしない。**

## 1. 判断が出たのに残っているfindingsの確認（差分の有無に関わらず毎回）

- `findings/*.md`のうち、`status`が`open`・`investigating`・`example`以外のもの（`resolved`など）は、判断が出たのに運用（ADRへの昇格か削除）が素通りしたもの。昇格案を更新案に含める
  - 昇格案: findingsの「何が起きるか」「対応案」と出た判断から、`templates/adr.md`の形で`adr/`を新規作成し、元のfindingsは削除する
  - そのfindingsを本文で参照している文書（`grep -rl "findings/<ファイル名>" <knowledgeのパス>`）があれば、参照先を新しいADRに張り替える
- 今回の差分でfindingsの問題が解消されたなら、そのfindingsも昇格か削除の対象にする

## 2. 差分を把握する

- 比較対象は各ソースの`baseBranch`（別のブランチを指定されたらそれ）。ソースごとに`git diff <baseBranch>...HEAD --stat -- <ソースのパス>`で範囲をつかみ、ファイル・ドメイン単位で`git diff <baseBranch>...HEAD -- <path>`を読む。大きい差分は一度に読まず、ドメインごとに区切る
- 差分が空、またはベースブランチそのものにいるなら、差分からの更新案は無いと伝える（1.の結果だけ示す）

## 3. knowledgeの書き方を読み直す

判断・執筆の前に`README.md`を毎回実際に読む（frontmatter・summaryの書き方・実装の参照の書き方・findingsの運用は更新されうるため、記憶で済ませない）。コードが正。

## 4. 更新の要否を仕分ける

| 差分の性質 | 反映先の目安 |
|---|---|
| 業務ルール・入力の検証・区分値（Enumなど）の追加／変更 | `business/`・`glossary/` |
| 層の構造の変化、新しいドメイン、ソース間の連携、インフラ構成の変更 | `architecture/` |
| 開発手順・CI・デプロイ手順の変更 | `workflows/` |
| ソース外のファイルの移動・削除・役割の変更 | `knowledge.config.json`の`externals`と、それを指す本文 |
| 採用理由・却下した案がはっきりした設計判断 | `adr/`（`templates/adr.md`） |
| knowledgeの記載とコードの実態のずれを見つけた | 既存の文書を、コードを正として直す |

タイポ・整形だけ・外から見た構造が変わらないリファクタ・テストの追加だけ・依存の更新だけは対象外。それしかなければ「更新不要」と報告して終わる（1.の昇格案があればそれだけ示す）。

## 5. 既存の文書との整合を確かめる

- 同じトピックの文書があれば、新規作成せずそちらを更新する（`INDEX.md`で探す）
- 新規作成するなら、関連する既存文書の`related`にも相互リンクを足すか確かめる（findingsへはリンクしない）
- `business/overview.md`の主要機能一覧・`architecture/overview.md`の主要ドメインに載せるべきものか確かめる

## 6. 更新案を示して止まる

対象ファイル（新規／既存）、変更の概要（1〜2文）、根拠（ソースの差分のファイルパス＋メソッド名、またはコミット。昇格案なら元のfindings）を箇条書きで示し、承認を待つ。一部だけ承認されたら、その範囲だけ進める。

## 7. 承認後に反映する

承認された変更だけを編集し、`node <knowledgeのパス>/scripts/generate-index.mjs`でINDEXを再生成する（lintの警告が増えていないかも見る）。knowledgeの構成や規約を変えた場合は`changelog.md`にも追記する。変更点を要約して報告する。コミットは頼まれたときだけ（`workflows/commit.md`）。
