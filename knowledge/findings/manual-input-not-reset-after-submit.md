---
id: findings-manual-input-not-reset-after-submit
title: 「入力して記録」の後、入力欄の表示と実際に保存される回数がずれる
category: findings
status: open

summary: 記録後に内部の回数だけ20に戻り入力欄の表示は前の値のまま残るため、続けて押すと表示と違う回数で保存される
related: []

tags:
  - findings
  - record
---

# 「入力して記録」の後、入力欄の表示と実際に保存される回数がずれる

knowledge の `architecture/record.md` を書く途中で、コードを読んで気づき、一時的なテストで確かめた（テストは残していない）。

## 何が起きるか

- 手順: 「入力して記録」で +5 を押す（入力欄は25）→「記録を追加」→ もう一度「記録を追加」
- 結果: 1件目は25回で保存される。その後も入力欄は25と表示されたままだが、2件目は20回で保存される
- 入力欄に直接数字を打った場合も、記録後は同じように表示だけが残る
- 初期値の20のまま記録するときは、ずれが見えない
- 利用者は表示を見て押すので、気づかずに違う回数が記録される。保存結果の表示は「保存しました」なので、気づく手がかりが無い

## 該当箇所

- `src/pages/HomePage.tsx` の `handleManualSubmit()`: 保存に成功すると `draftReps` を `DEFAULT_DRAFT_REPS`（20）に戻す
- `src/components/record-entry/RecordEntryCard.tsx` の `ManualEntryForm`: 入力欄の文字列（`rawText`）を自前で持ち、初回だけ `draftReps` から作る。外から `draftReps` が変わっても `rawText` を更新しない

## 対応案（未判断）

1. **記録後に入力欄の表示も20に戻す**: 画面仕様（`muscle-log-handoff/HOME_UI.md` の操作5「入力値は既定値20へ戻す（画面仕様の暫定値）」）どおりの動き。`rawText` を `draftReps` に追従させる
2. **記録後も入力値を残す**: 同じ回数を続けて記録しやすい。`handleManualSubmit()` で20に戻すのをやめる。画面仕様の暫定値を変えることになる
3. **何もしない**: 表示と違う回数が記録され続ける

## 次のアクション

- 1 か 2 かを決めて、`/knowledge-kit:bugfix` で再現テストを書いてから直す
