---
id: workflows-knowledge-audit
title: knowledgeの定期点検（lint・記載のないPR・行番号・外部参照・findings）
category: workflows
status: stable

summary: knowledgeとコードのずれを定期的に見つける点検の手順。lint、記載のないマージ済みPRの仕分け、行番号参照の抜き取り確認、外部参照の確認、findingsの棚卸し、結果の保存
related:
  - workflows/index
  - workflows/knowledge-sync
  - templates/snapshot-knowledge-audit

tags:
  - workflows
  - knowledge
  - audit
---

# knowledgeの定期点検

`/knowledge-audit`スキルの正本。**月1回、またはリリース前**に実行する。気づいたときに直すのではなく、定期的にずれを洗い出すための点検。

## 原則

- **knowledgeの文書は編集しない**。書くのは点検結果（`snapshots/knowledge-audit/YYYY-MM-DD.md`）だけで、修正は提案にとどめる。承認後の修正は通常の作業（`/knowledge-sync`など）で行う
- コードが正。判定の根拠（ファイルパス＋メソッド名、コミット）を書く

## 手順

### 1. lint

`node <knowledgeのパス>/scripts/generate-index.mjs --lint`を実行し、警告を仕分ける。

- **実装パスが無い**: 「本当のずれ（knowledgeの誤り）」と「正当な記述（削除済みファイルの経緯、生成されるファイルの説明など）」に分ける。前者は修正案、後者は行末に`<!-- path-check: ignore -->`を付ける案を出す
- **実装パスの前置きが無い**: どのソースのパスかを確かめ、`<name>:`を付ける案を出す
- **外部参照のパスが無い**: 移動か削除かを確かめ（4.のスクリプトが移動先の候補を出す）、`path`の修正案か、登録と本文の削除案を出す
- **未登録の外部参照・使われていない外部参照**: 登録する案、名前の誤りを直す案、登録を消す案のどれかを出す
- **無いfindingsへの参照**: 判断が出て消えたfindingsを「未定」の置き場所として指したままになっている。決まった内容（ADRなど）に書き換える案を出す
- **summaryが長い・relatedのリンク切れ・idの重複**: 件数と前回からの増減を書く。summaryは`README.md`の書き方に沿った短縮案を、件数が多ければ数件ずつ出す
- **例（example）が残っている**: 実際の文書がそろっていれば、削除を提案する

### 2. 記載のないマージ済みPR

`node <knowledgeのパス>/scripts/unrecorded-prs.mjs`を実行する（既定では前回の点検結果の日付以降を見て、前回の点検結果に載っているPRは仕分け済みとして除く。初回は`--since YYYY-MM-DD`を指定する）。PRを拾えない運用なら、`knowledge.config.json`の`prDetection`・`prPattern`を見直す。

まず、前回の点検結果で「反映が必要」としたPRがknowledgeに反映されたかを確かめる（スクリプトは前回分を除くので、未反映でも出てこない）。未反映なら今回の「反映が必要」に再掲する。

そのうえで、出てきたPRを1件ずつ次の3つに仕分ける。

| 仕分け | 判断の材料 |
|---|---|
| 反映が必要 | 業務ルール・構造・手順・設計判断が変わったのに、knowledgeに無いか古い |
| 反映不要 | タイポ・整形・見た目の微調整・テストだけ・依存更新だけなど（`workflows/knowledge-sync.md`の対象外の基準と同じ） |
| 反映済み | 番号・ブランチ名以外の書き方（範囲の表記、機能名など）でknowledgeに書かれている |

PRの中身は、マージコミットなら`git log --format=%s <マージコミット>^1..<マージコミット>^2`（コミットの一覧）と`git diff --stat <マージコミット>^1 <マージコミット>`（変更ファイル）、squashなら`git show --stat <コミット>`で見る。knowledgeの該当箇所は`INDEX.md`と`grep`で探す。

### 3. 行番号参照の抜き取り確認

本文の`L.<数字>`の参照から5件を無作為に選び（`grep -rnoE 'L\.[0-9]+' <knowledgeのパス> --include='*.md' --exclude=INDEX.md --exclude-dir=snapshots | shuf -n 5`）、指している行が、文書の説明しているメソッドや処理のままかを確かめる。ずれていたら、正しい行と、「ファイルパス＋メソッド名」主体の書き方への修正案を出す。

### 4. 外部参照の確認

`externals`が登録されていれば、`node <knowledgeのパス>/scripts/external-changes.mjs`を実行する（起点は2.と同じ。初回は`--since`を指定する）。

- **変更あり・履歴なし**: 中身を読み、`purpose`と、それを指す本文の説明（`grep -rn 'ext:<名前>' <knowledgeのパス>`）が今も合っているかを確かめる。合わなければ修正案を出す
- **無い**: 移動なら`path`の修正案、削除なら登録と本文の削除案を出す

### 5. findingsの棚卸し

`findings/`の各ファイル（`status: example`を除く）について、`status`と作成日（`git log --diff-filter=A --format=%ad --date=short -- <ファイル>`）を一覧にする。

- 作成から30日以上たって`open`のままのものは、ユーザーに判断（対応する／「対応しない」をADRにして閉じる／削除する）を求める
- `status`が`open`・`investigating`以外のもの、対応済みに見えるものは、ADRへの昇格か削除を提案する

### 6. 点検結果を保存して報告する

`templates/snapshot-knowledge-audit.md`の形で`snapshots/knowledge-audit/YYYY-MM-DD.md`に保存する。この日付が次回の`unrecorded-prs.mjs`の既定の起点になるので、**2.で仕分けたPRは全件を表に残す**。

最後に要点（反映が必要なPR、本当のずれ、合わなくなった外部参照、判断を求めるfindings）をユーザーに報告する。コミットは頼まれたときだけ。
