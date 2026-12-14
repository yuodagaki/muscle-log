---
id: adr-manual-input-keep-value-after-submit
title: 入力して記録の回数は記録後も維持し、記録できるかは入力欄の表示で判定する
category: adr
status: stable

summary: 「入力して記録」で記録後も入力値を既定値に戻さず、記録ボタンの可否を入力欄に表示中の文字列で判定する判断
related:
  - business/record
  - architecture/record

tags:
  - adr
  - record
---

# 入力して記録の回数は記録後も維持し、記録できるかは入力欄の表示で判定する

## 決定

- 「入力して記録」で記録に成功しても、入力欄の回数を既定値（20）に戻さない。次の記録も同じ回数のまま続けられる
- 「記録を追加」を押せるかどうかは、保存に使う回数（`draftReps`）ではなく、入力欄に表示している文字列で判定する。空・0以下・小数・数でない文字列は押せない

## 背景

入力欄の表示（`ManualEntryForm` の `rawText`）と、保存に使う回数（`HomePage` の `draftReps`）を別々の状態で持っていたため、表示と違う回数で保存される不具合が2件あった。

- 記録に成功すると `draftReps` だけが20に戻り、表示は前の値のまま残った。続けて押すと、表示と違う20回で保存された（PR #7 で修正）
- 入力欄を空や不正な値にしても `draftReps` は前の有効な値のまま残り、ボタンの可否を `draftReps` で判定していたため押せてしまい、表示に無い回数で保存された（PR #8 で修正）

画面仕様（`muscle-log-handoff/HOME_UI.md` の操作5）は、記録後に「入力値は既定値20へ戻す（画面仕様の暫定値）」としていた。同じ回数を続けて記録しやすいことを優先し、この暫定値から変えた。

## 却下した案

- **記録後に入力欄の表示も20に戻す**: 画面仕様の暫定値どおりだが、同じ回数を続けて記録するたびに入力し直す必要がある
- **表示と回数を1つの状態にまとめる**（入力欄の文字列を `HomePage` で持ち、回数はそこから求める）: ずれの元は無くなるが、`HomePage` と `RecordEntryCard` の受け渡しが変わり、不具合の修正としては変更が大きい
- **何もしない**: 表示と違う回数が記録され、「保存しました」と出るので利用者が気づけない

## 実装

- 記録後に値を戻さない: `src/pages/HomePage.tsx` の `handleManualSubmit()`
- 表示の文字列での判定: `src/components/record-entry/RecordEntryCard.tsx` の `isValidRepsText()`（`ManualEntryForm` の `isValid` と `commitText()` が使う）
- 再現テスト: `src/pages/HomePage.test.tsx` の `keeps the manual input value after a successful add, so the next add saves the value shown in the input` と `disables manual add when the input shows an invalid value (%s), instead of saving the previous valid value`

## 注意点

- 表示と回数を別々に持つ構造は残っている。`HomePage` の側から `draftReps` を変える処理を足すと、入力欄の表示が追従せず、また同じずれが起きる。足すなら、表示と回数を1つの状態にまとめる案を検討し直す
- 入力欄が不正な値のときに +5 などの調整ボタンを押すと、最後に有効だった値に足される（例: 20 → 空 → +5 で 25）

## 参照

- 業務ルール: `business/record.md`
- 実装: `architecture/record.md`
