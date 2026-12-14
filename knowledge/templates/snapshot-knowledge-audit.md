---
id: templates-snapshot-knowledge-audit
title: 定期点検の結果（snapshot）の型
category: templates
status: stable

summary: snapshots/knowledge-audit/YYYY-MM-DD.mdに保存する定期点検の結果の章立て
related:
  - workflows/knowledge-audit

tags:
  - templates
  - snapshot
  - audit
---

# 定期点検の結果（snapshot）の型

`workflows/knowledge-audit.md`の最後の手順で、`snapshots/knowledge-audit/YYYY-MM-DD.md`に保存する。この日付が次回の点検の起点になるので、**仕分けたPRは全件を表に残す**。書いた後は書き換えない。

## frontmatter

```yaml
---
id: snapshot-knowledge-audit-YYYY-MM-DD
title: knowledgeの定期点検（YYYY-MM-DD）
category: snapshot
status: stable
summary: YYYY-MM-DD時点のknowledgeとコードのずれの点検結果
related: []
tags:
  - snapshot
  - knowledge-audit
---
```

## 章立て

```markdown
# knowledgeの定期点検（YYYY-MM-DD）

## 対象
- ソースごとに: ベースブランチと先頭のコミット、PRを見た期間

## lintの結果
| 種類 | 件数 | 前回からの増減 |
|---|---|---|
| summaryが長い | | |
| relatedのリンク切れ | | |
| 実装パスが無い | | |
| 実装パスの前置きが無い | | |
| 外部参照のパスが無い | | |
| 未登録の外部参照 | | |
| 使われていない外部参照 | | |
| 無いfindingsへの参照 | | |
| idの重複 | | |
| 例（example）が残っている | | |

## 記載のないPRの仕分け
| ソース | PR | ブランチ | 仕分け（反映が必要／反映不要／反映済み） | 根拠 |
|---|---|---|---|---|

## 行番号の抜き取り確認
| 文書 | 参照 | 結果 | 修正案 |
|---|---|---|---|

## 外部参照の確認
| 名前 | 結果（変更あり／無い／履歴なし） | 用途・本文と合っているか | 修正案 |
|---|---|---|---|

## findingsの棚卸し
| ファイル | status | 作成日 | 経過日数 | 提案 |
|---|---|---|---|---|

## 修正の提案（優先度順）
1. ...
```
