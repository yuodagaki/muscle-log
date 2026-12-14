---
id: templates-finding
title: findings（未解決の疑問・問題）の型
category: templates
status: stable

summary: findings/に置く未解決の疑問・問題の章立てと、ADRへの昇格・削除の基準
related:
  - README

tags:
  - templates
  - findings
---

# findings（未解決の疑問・問題）の型

例: `findings/_example-export-timezone-mismatch.md`

運用ルール（孤立させる・INDEXに載せない・statusの値）は`README.md`の「findingsの運用ルール」。

## いつ書くか

- 調査や作業の途中で、意図した仕様か不具合か判断できないものを見つけたとき
- プロダクトの仕様・設計の方針で、まだ決まっていないものがあるとき（一緒に決まる単位で1ファイル。「何が起きるか」には、決まっていないことで何が止まる・ぶれるかを書く）
- 規約の違反を見つけたが、今の作業の範囲では直さないとき（「ついでに直さない」の受け皿）
- AIエージェントは**案をユーザーに見せ、承認されてから書く**

## frontmatter

- `category: findings`、`status: open`（判断待ち）か`investigating`（調査・対応の途中）、`related: []`
- summaryには「何が起きているか」を書く（結論が出ていないので、判断は書かない）

## 章立て

```markdown
# <何が起きているかを表すタイトル>

<見つけたきっかけを1〜2文で>

## 何が起きるか
<どんな条件で、何が起きる（起きうる）か。確かめた事実と未確認を分ける>

## 該当箇所
- <実装の参照の形で>

## 対応案（未判断）
1. **<案>**: <利点と欠点>
2. **何もしない**: <その場合のリスク>

## 次のアクション
<判断に必要な情報、誰に何を確かめるか>
```

## 閉じ方

- 判断が出たら、`templates/adr.md`の形で`adr/`に書き直し、findingsは削除する（「対応しない」と決めた場合もADRにする）
- 本文に「未定（このfindings）」と書いた文書があれば、決まった内容に書き換える（残っていると`--lint`が知らせる）
- 調べた結果、問題ではなかったと分かったら、そのまま削除する
- 定期点検（`workflows/knowledge-audit.md`）で、30日以上`open`のままのものはユーザーに判断を求める
