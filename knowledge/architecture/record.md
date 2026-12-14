---
id: architecture-record
title: 記録の実装
category: architecture
status: draft

summary: 記録の追加・編集・削除の流れ（HomePage・useRecordActions・recordsRepo）、保存ロック、検証の位置、テストの範囲
related:
  - architecture/overview
  - architecture/body-map
  - business/record
  - adr/manual-input-keep-value-after-submit
  - adr/today-refresh-on-date-change

tags:
  - record
  - home
---

# 記録の実装

業務上のルールは `business/record.md`。

## 置き場所

| 役割 | 場所 |
|---|---|
| 画面と状態（選んだ日付・部位・方式・入力値） | `src/pages/HomePage.tsx` の `HomePage` |
| 日付の選択 | `src/components/layout/DateSelector.tsx` の `DateSelector` |
| 今日の日付 | `src/hooks/useTodayLocalDate.ts` の `useTodayLocalDate()` |
| 入力（2つの方式） | `src/components/record-entry/RecordEntryCard.tsx` の `RecordEntryCard`（中に `ManualEntryForm`・`QuickAddButtons`） |
| 履歴と編集・削除 | `src/components/record-entry/HistoryList.tsx` の `HistoryList`・`HistoryItem` |
| 保存結果の表示 | `src/components/common/SaveStatusInline.tsx`、削除の確認は `src/components/common/ConfirmDialog.tsx` |
| 保存の制御 | `src/hooks/useRecordActions.ts` の `useRecordActions()` |
| 保存 | `src/storage/recordsRepo.ts` の `addRecord()`・`updateRecord()`・`deleteRecord()` |

## 保存の流れ

1. 部品が `HomePage` 経由で `useRecordActions()` の `add`・`edit`・`remove` を呼ぶ
2. `useRecordActions()` の `run()` が保存ロック（`lockedRef`）を取り、保存中なら何もせず `false` を返す。状態を `saving` にする
3. `recordsRepo` が入力を検証し（`assertValidInput()`）、`records` と `meta` を同じトランザクションで更新して `revision` を増やす。`id` は `crypto.randomUUID()`、`createdAt`・`updatedAt` は保存時刻
4. 成功なら状態を `saved`、例外なら `error` にし、例外のメッセージを `SaveStatusInline` に出す
5. 画面の再描画は `liveQuery` による全件の配り直しで起きる（`architecture/overview.md`「データの流れ」）

保存の状態は `HomePage` に1つだけで、追加・編集・削除の結果はどれも入力カードの下に出る。

## 検証の位置

- 回数・日付の入力の検査は部品でも行い、不正ならボタンを押せなくする
- 最後の砦は `recordsRepo` の `assertValidInput()`（日付の形式と実在、部位コード、1以上の安全な整数）
- 未来の日付は部品の側（日付入力の `max` と `DateSelector` の次の日ボタン）でだけ止めていて、`recordsRepo` では検査していない

## 状態の持ち方の注意

- 今日の日付（`todayLocalDate`）は `useTodayLocalDate()` で決め、0時と画面の復帰で取り直す。日付が変わったら、選択日が前回の今日のときだけ新しい今日に合わせる（`HomePage` が前回の今日を状態に持ち、描画中に比べる）。理由は `adr/today-refresh-on-date-change.md`
- 「入力して記録」の入力欄の文字列は `ManualEntryForm` が、保存に使う回数は `HomePage` の `draftReps` が別々に持つ。「記録を追加」を押せるかは `isValidRepsText()` で表示の文字列から判定し、記録後も値は戻さない。`HomePage` の側から `draftReps` を変えると表示とずれるので注意（`adr/manual-input-keep-value-after-submit.md`）

## テスト

- `src/pages/HomePage.test.tsx`: 入力して記録で1件追加されること、ワンタップが別の1件になり同じ日・部位の合計が合算されること、保存に失敗したとき成功の表示を出さないこと、記録後も入力値が残り表示どおりの回数で保存されること、入力欄が空・0・負の数・小数のとき「記録を追加」を押せないこと
- `src/storage/recordsRepo.test.ts`: 追加・編集・削除と、不正な入力の拒否、`revision` の増加
- 履歴の編集・削除の画面の操作には、テストが無い

## 参照

- 業務ルール: `business/record.md`
- 部位の選択: `architecture/body-map.md`
