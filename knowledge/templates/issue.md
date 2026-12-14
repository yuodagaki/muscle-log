---
id: templates-issue
title: Issueの型
category: templates
status: stable

summary: バグ報告・機能要望をIssueにするときの型
related:
  - workflows/bugfix
  - workflows/feature-development

tags:
  - templates
  - issue
---

# Issueの型

## バグ報告

```markdown
## 概要
<何が起きているか、1〜2文で>

## 再現手順
1. ...
2. ...

## 期待する挙動
<本来どうあるべきか>

## 実際の挙動
<実際に何が起きるか>

## 根本原因（調査済みの場合）
<実装の参照（ファイルパス＋メソッド名）で該当箇所を示す。コード片は貼らない>

## 修正方針
1. 再現する失敗テストを先に書く（対象: <テストの置き場所>）
2. 最小限の修正を行う
3. 既存のテストが壊れていないことを確かめる
```

## 機能要望

```markdown
## Problem
<誰が、どんな場面で、何に困っているか>

## Solution
<解決策の概要>

## User Stories
- As a <役割>, I want to <したいこと>, so that <得られる価値>

## Implementation Decisions
<主要な設計判断を箇条書きで。データ設計・権限・上限値など、実装時に迷いそうな論点を先に決めておく>
```

## 参照

- 不具合修正の手順: `workflows/bugfix.md`
- 調査の手順: `workflows/investigation.md`
