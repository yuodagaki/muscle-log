---
id: ai-readme
title: knowledgeの書き方とディレクトリの意味
category: ai
status: stable

summary: knowledgeの各ディレクトリの役割、frontmatterとsummaryの書き方、実装の参照の書き方、編集後の手順
related:
  - architecture/overview
  - business/overview
  - glossary/index
  - workflows/index

tags:
  - ai
  - knowledge-base
  - documentation
---

# knowledgeの書き方とディレクトリの意味

このディレクトリは、AIエージェントと人がプロジェクトを理解するための知識ベース（正本）。特定のAIツールに依存しない内容だけを置く（ツール固有の設定は`.claude/`等の各ツールのディレクトリで管理する）。

どの文書を読むかは`INDEX.md`（全文書のsummary一覧）で選ぶ。このREADMEは**書くとき**に読む。

## 大原則

- **コードが正**。knowledgeとコードが食い違ったらコードに合わせて直す。knowledgeは「コードを読めば分かること」の地図と、「コードを読んでも分からないこと」（業務上の理由・却下した案・経緯）の記録である
- **1ファイル1トピック**。業務ルールと技術詳細は分ける（`business/`と`architecture/`）
- **読む人が選べるようにする**。全文書にsummaryを付け、`INDEX.md`から読む文書を選べるようにする

## ディレクトリ

| ディレクトリ | 内容 |
|---|---|
| `business/` | 業務ドメインごとのルール（業務ルール・業務フロー）。ドメイン単位で1ファイル。業務を持たないプロジェクト（ライブラリ・CLIなど）では使わなくてよい |
| `architecture/` | 技術的な仕組み・構造（構成・責務・規約）。ドメイン単位のファイルと横断的なファイル（DB規約・ログ規約・日時の扱い・フロントの構成など）がある |
| `adr/` | 設計判断の記録（採用した理由・却下した案）。一覧は`adr/index.md`（自動生成）。型は`templates/adr.md` |
| `workflows/` | 作業手順。AIツールのskill（`.claude/skills/`など）はここを正本として参照する |
| `glossary/` | プロジェクト固有の用語・略語・表記ゆれ |
| `templates/` | AIが作る成果物（ADR・findings・Issue・PR・設計書・レビュー結果・点検結果）の形式 |
| `findings/` | 調査で見つかった未解決の疑問・問題（後述の運用ルール）。型は`templates/finding.md` |
| `snapshots/` | 点検結果などの時点の記録（後述の運用ルール） |
| `scripts/` | INDEX生成・lint・点検用のスクリプト（Node 18以上、依存パッケージなし）。スターターキットの同梱物なので、変える前にユーザーに確認する |
| `INDEX.md` | 全文書のsummary一覧。自動生成なので手で編集しない |
| `changelog.md` | knowledge自体（構成・規約）の変更履歴 |
| `roadmap.md` | 知識ベースの構築計画と、その経緯の記録 |
| `knowledge.config.json` | 実装（ソースコード）と外部参照の場所、ルールの値（後述） |

### findingsの運用ルール

- まだ設計判断にも業務ルールにも至っていないもの（意図した仕様か不具合か未確定な「気になる点」、まだ決まっていない方針）を置く
- 決まっていない方針は、質問ごとではなく、一緒に決まる単位で1ファイルにする（例: 認証とロール）
- 通常の参照から孤立させる。他の文書の`related`からリンクせず、各ファイルの`related`は`[]`にする。`INDEX.md`にも載せない
- `status`は`open`（判断待ち）か`investigating`（調査・対応の途中）
- 判断が出たら`adr/`に昇格させるか、削除する

### snapshotsの運用ルール

- `snapshots/<種類>/YYYY-MM-DD.md`に置き、`category`は`snapshot`にする（例: 定期点検の結果`snapshots/knowledge-audit/`）
- 書いた時点の記録なので、後から最新の内容に書き換えない（新しい日付のファイルを足す）。`INDEX.md`には載せない

### 例の文書（example）

- `_example-*.md`は書き方の見本で、`status: example`が付いている。`INDEX.md`には「【例】」付きで載る
- 実際の文書を書いたら削除する

## frontmatter

全文書の先頭に置く。次の7つが必須（欠けると`scripts/generate-index.mjs`がエラーで止まる）。

```yaml
---
id: architecture-order              # 一意なID（<category>-<ファイル名> が目安）
title: 注文                          # 文書の題
category: architecture              # ディレクトリ名と同じ（ルートの文書は ai）
status: stable                      # draft / stable（覆ったADRは superseded、findingsは open / investigating、例は example）
summary: 注文の作成から確定までの実装構造   # 後述
related:                            # 関連文書（knowledgeからの相対パス、拡張子なし）。無ければ []
  - business/order
tags:
  - order
---
```

### summaryの書き方

- `INDEX.md`に載り、「この文書を読むべきか」を判断する材料になる。上限は`knowledge.config.json`の`rules.summaryMaxLength`（既定100字）
- **何が書いてあるか**だけを書く。経緯・日付・ブランチ名・PR番号・実装状況は書かない（それらは本文に書き、まとまった変遷は末尾の`## 経緯`節にまとめる）

## 本文の書き方

- 100行程度を目安に、長くなったら分割して`related`でつなぐ
- コードの引用や簡略化したコードは書かない（実装とずれて誤情報になりやすいため）。実装は次の「実装の参照」の形で指す
- ADRの「却下した案」など、コードから確かめられない経緯は、わかる範囲で書けばよい
- **分からないこと・決まっていないことは推測で埋めない**。本文には「未確認」（調べれば分かる）か「未定」（まだ決まっていない）とだけ書き、内容は`findings/`に置いて「未定（`findings/auth-policy.md`）」のように場所を添える。会話の中だけの番号（Q1など）は書かない <!-- path-check: ignore -->
- ソースのディレクトリ名（clone時の名前）をパスに書かない。名前は`knowledge.config.json`の`sources[].path`にだけ書く（clone時に名前が変わっても文書を直さずに済むようにするため）

### 実装の参照

- **「ファイルパス＋メソッド名（関数名）」を主にし、行番号は補助にする**（例: `src/services/order.ts`の`confirm()`内の在庫の引き当て（L.47）） <!-- path-check: ignore -->
- 行番号はコードが少し変わるだけで黙って別の行を指すようになり、パスやメソッド名と違って機械的に検出できないため
- パスは各ソースのルートからの相対パスで書く
  - ソースが1つ: 前置きしない（`src/services/order.ts`） <!-- path-check: ignore -->
  - ソースが2つ以上: `knowledge.config.json`の論理名を前置きする（`backend:app/Services/Order.php`、`frontend:src/hooks/useOrder.ts`）。後からソースが増える見込みがあるなら、1つのうちから前置きしておくとよい <!-- path-check: ignore -->
- どのソースにも属さないファイルは、パスではなく次の「外部参照」の名前で指す
- 削除済みのファイルへの言及など、存在しないことが正しいパスには行末に`<!-- path-check: ignore -->`を付ける

### 外部参照（ソースの外のファイル）

ルートの設定ファイルやAPIの定義など、どのソースにも属さないファイル・ディレクトリは、置き場所も存在理由も変わりやすい。`knowledge.config.json`の`externals`に名前・パス・用途を1対1で登録し、本文では`ext:<名前>`（例: `ext:api-spec`）と書く。パスを直すのは登録の1か所で済む。 <!-- path-check: ignore -->

- 登録するのは**本文から参照するものだけ**。ソース外のファイルを網羅しない（一覧の維持が負担になり、ずれの元になる）
- 中のファイルをいくつも参照する場所（`infra/`など）は、外部参照ではなく`sources`に加える
- 名前と用途の対応表は`INDEX.md`の末尾に自動で載る
- パスが無い・未登録・使われていないものは`--lint`で出る。中身や存在理由が変わっていないかは、定期点検（`workflows/knowledge-audit.md`）で確かめる

## knowledge.config.json

実装の場所と、lintなどで使うルールの値を書く。AIツールに依存しない（スクリプトもAIツールの設定も、ここを唯一の情報源として読む）。

| キー | 内容 |
|---|---|
| `sources[].name` | ソースの論理名（前置きに使う） |
| `sources[].path` | knowledgeからの相対パス |
| `sources[].baseBranch` | 作業ブランチの分岐元・マージ先 |
| `sources[].pathPrefixes` | 本文中のこの先頭部分を持つパスを、実装パスとしてlintで照合する |
| `sources[].prDetection` | マージ済みPRの見つけ方（`merge-commit`か`squash`）。merge-commitはBacklog・GitHub・Bitbucket・GitLabのマージコミットの件名に対応する |
| `sources[].prPattern` | 上のどれにも当たらない運用向けの、PRを見つける正規表現（`(?<number>...)`が必須） |
| `externals[].name` | 外部参照の名前（本文の`ext:<名前>`） |
| `externals[].path` | knowledgeからの相対パス |
| `externals[].purpose` | 何のためのものか（`INDEX.md`に載る） |
| `rules.summaryMaxLength` | summaryの上限の字数 |

手元だけパスが違う場合は`knowledge.config.local.json`（git管理しない）で`sources.<name>.path`・`externals.<name>.path`を上書きする。キーの詳細とエディタの補完は`scripts/knowledge.config.schema.json`。

## 編集したら

1. `node <knowledgeのパス>/scripts/generate-index.mjs`でINDEXを再生成する（`--check`を付けると、最新かどうかだけを確かめる。`--lint`で警告の一覧を出す）
2. 構成や規約を変えたら`changelog.md`に1行追記する
