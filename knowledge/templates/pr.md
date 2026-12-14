---
id: templates-pr
title: プルリクエストの型
category: templates
status: stable

summary: PR本文に書く内容の型と書くときの注意
related:
  - workflows/release
  - workflows/feature-development

tags:
  - templates
  - pr
---

# プルリクエストの型

リポジトリにPRテンプレート（`.github/PULL_REQUEST_TEMPLATE.md`など）があればそちらを優先し、無ければこの型を使う。 <!-- path-check: ignore -->

## 本文構成

```markdown
## Summary
<変更内容を1〜3個の箇条書きで。「何を」「なぜ」を中心に、「どうやって」はdiffに譲る>

## Test plan
<確かめたことのチェックリスト。実行したコマンドと、対象のテストの名前を書く>
```

## 書くときの注意

- タイトルは70文字以内
- `Summary`には変更の背景（なぜ必要になったか）を含める。変更点の列挙だけにしない
- `Test plan`には実行したコマンドを具体的に書く（テストの実行方法は`workflows/testing.md`）
- 共有済みのファイルを変えてはいけない種類の変更（マイグレーションなど）を含むなら、新規作成で対応したことが分かるようにする
- knowledgeに反映が必要な変更なら、その旨か反映したknowledgeの文書を書く

## 参照

- CI・リリースの実態: `workflows/release.md`
- 機能追加の進め方: `workflows/feature-development.md`
