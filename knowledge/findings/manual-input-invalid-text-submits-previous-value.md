---
id: findings-manual-input-invalid-text-submits-previous-value
title: 入力欄が空や不正な値でも「記録を追加」が押せ、前の有効な回数で保存される
category: findings
status: investigating

summary: 入力欄を空・0・小数などにしても記録ボタンが押せ、表示に無い前の有効な回数（初期状態なら20回）で保存される
related: []

tags:
  - findings
  - record
---

# 入力欄が空や不正な値でも「記録を追加」が押せ、前の有効な回数で保存される

`findings/manual-input-not-reset-after-submit.md` の修正（PR #7）の途中で見つけ、一時的なテストで確かめた（テストは残していない）。

## 何が起きるか

- 手順: 「入力して記録」で入力欄を空にする →「記録を追加」を押す
- 結果: ボタンは押せる状態のままで、20回（初期値）の記録が1件保存される。「保存しました」と出る
- 空のほか、0・負の数・小数を入力した場合も、コードから読んだ範囲では同じ。直前の有効な値で保存される
- 画面仕様（`muscle-log-handoff/HOME_UI.md`）は「0以下や小数、不正な数値は記録不可」としている

## 該当箇所

- `src/components/record-entry/RecordEntryCard.tsx` の `ManualEntryForm`
  - 入力欄の文字列（`rawText`）が有効な整数のときだけ `onChangeDraftReps()` で回数を更新する（`commitText()`）。不正なときは回数が前の値のまま残る
  - ボタンを押せるかどうか（`isValid`）を、表示中の文字列ではなく回数（`draftReps`）で判定している
- 原因は PR #7 の件と同じで、入力欄の表示と保存する回数を別々に持っていること

## 対応案（未判断）

1. **表示中の文字列で判定する**: `ManualEntryForm` の `isValid` を `rawText` から求め、不正なら押せなくする。変更が小さい
2. **表示と回数を1つの状態にまとめる**: 入力欄の文字列を `HomePage` で持ち、回数はそこから求める。ずれの元が無くなるが、変更が大きい
3. **何もしない**: 表示に無い回数で記録され続ける

## 次のアクション

- 直し方を決め、`/knowledge-kit:bugfix` で再現テストを書いてから直す
