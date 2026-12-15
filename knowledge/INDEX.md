<!-- このファイルは scripts/generate-index.mjs が生成する。手で編集しない -->
# knowledge INDEX

全文書のsummary一覧。読むべき文書を選ぶために使う。書き方・ディレクトリの意味は`README.md`を参照。
`findings/`（未解決の疑問・問題）と`snapshots/`（時点の記録）は載せない。必要なときだけ直接開く。

文書数: 45

## ルート

- `README.md` — knowledgeの各ディレクトリの役割、frontmatterとsummaryの書き方、実装の参照の書き方、編集後の手順
- `roadmap.md` — このプロジェクトのknowledgeをどの順番・粒度で埋めていくかの計画と、運用に入ってからの記録

## business — 業務ルール

- `business/aggregation.md` — レポートの集計期間と、総回数・運動日数・1日あたり平均・運動実施率・部位別比率・推移・ヒートマップ・継続カレンダーの定義
- `business/backup.md` — JSONファイルへの書き出しと保存の確認、取り込みの検証・プレビュー・全件置換、未バックアップの表示とリマインドの業務ルール
- `business/body-map.md` — 人体図での部位の選び方（正面・背面、テキストのボタンの併設）と、レポートのヒートマップの見せ方の業務ルール
- `business/overview.md` — アプリの目的と設計方針、想定規模、利用者、主要機能（記録・人体図・レポート・バックアップ・PWA）の一覧
- `business/record.md` — ホーム画面での記録の追加（入力して記録・ワンタップ）、日付の選び方、履歴の編集と削除、保存結果の伝え方の業務ルール
- `business/report.md` — レポート画面の構成（期間の切り替え、サマリー、部位のバランス、推移、部位別累計、継続状況）と、空の状態の見せ方

## architecture — 技術的な仕組み

- `architecture/aggregation.md` — 集計の関数（src/domain/aggregation.ts）の構成、レポート画面での呼び出しの流れ、丸めの位置、テストの範囲
- `architecture/backup.md` — 書き出し（スナップショット・JSON生成・ダウンロード・保存の確認）と取り込み（検証・プレビュー・全件置換）の流れ、revisionでの未バックアップ判定、テストの範囲
- `architecture/body-map.md` — 人体図SVGの構造（当たり判定のパス）、BodyFigureでの読み込み・イベント・配色の後付け、選択とヒートマップの2つのモード
- `architecture/dates.md` — 記録日はローカル暦日のYYYY-MM-DD文字列、日数は暦日の番号で数える、作成・更新日時はUTCのISO 8601、「今日」の取り直しの規約
- `architecture/overview.md` — 技術スタック、層（pages・components・hooks・storage・domain）の責務と依存の向き、データの流れ、実装時の規約の要約
- `architecture/pwa.md` — vite-plugin-pwaによるService Workerとmanifest、公開パスとの関係、オフラインで動く範囲、ホーム画面への追加の案内、更新の反映の未確認事項
- `architecture/record.md` — 記録の追加・編集・削除の流れ（HomePage・useRecordActions・recordsRepo）、保存ロック、検証の位置、テストの範囲
- `architecture/storage.md` — Dexieで定義するrecords・metaの2テーブル、revisionによる変更の追跡、スキーマを変えるときの規約（versionを足す・書き換えない）

## adr — 設計判断

- `adr/backup-reminder-after-7-days.md` — 未バックアップの状態は即時に表示し、最終確認から7日以上かつ変更ありのときだけホームと設定にリマインドのバナーを出す判断
- `adr/manual-input-keep-value-after-submit.md` — 「入力して記録」で記録後も入力値を既定値に戻さず、記録ボタンの可否を入力欄に表示中の文字列で判定する判断
- `adr/today-refresh-on-date-change.md` — 今日の日付を0時のタイマーと画面の復帰で取り直し、選択日が古い今日なら新しい今日に合わせ、選んだ過去の日付は保つ判断

## workflows — 作業手順

- `workflows/branch-strategy.md` — mainから変更1つにつき作業ブランチを切ってPRでマージする方針、prefixの命名規則、その方針にした理由
- `workflows/bugfix.md` — 不具合を失敗するテストで再現してから直し、回帰テストとして残す手順と、修正のときに守ること
- `workflows/commit.md` — 変更がどのgitリポジトリに属するかを判定し、規約に沿ったメッセージでリポジトリごとにコミットする手順と、しないこと
- `workflows/feature-development.md` — 新しい機能を追加するときに守る層の構造・データの変更の規約・テスト・使えるskillと自動で走るチェック
- `workflows/index.md` — 作業手順の索引。AIツールのskillの正本になっているworkflowと、プロジェクト固有の手順の一覧
- `workflows/investigation.md` — コードを変更せずに仕様・不具合の原因・変更の影響範囲を調べて報告する手順と、レポートの形、findingsへの記録
- `workflows/knowledge-audit.md` — knowledgeとコードのずれを定期的に見つける点検の手順。lint、記載のないマージ済みPRの仕分け、行番号参照の抜き取り確認、外部参照の確認、findingsの棚卸し、結果の保存
- `workflows/knowledge-sync.md` — 各ソースの作業ブランチとベースブランチの差分から、knowledgeの更新要否を仕分けて更新案を出す手順。findingsの昇格確認、反映先の目安、承認後の編集
- `workflows/release.md` — mainへのpushでGitHub Actionsがテスト・ビルドしてGitHub Pagesに公開する流れ、PRでのCIが無いこと、公開パス、戻し方
- `workflows/testing.md` — テスト・型検査・lintの実行コマンド、テストの置き場所と使う道具、IndexedDB・時刻・人体図SVGの扱いなど書くときの落とし穴
- `workflows/ui-change.md` — 画面の見た目・操作性・レスポンシブ対応を改善する手順。対象と条件の確認、読む文書、確かめ方、守ること

## glossary — 用語集

- `glossary/gojuon-a.md` — 運動日数・運動実施率・1日あたり平均・入力して記録の意味とコード上の名前
- `glossary/gojuon-ha.md` — 部位・バックアップの意味とコード上の名前
- `glossary/gojuon-ka.md` — 回数・記録・休息日・書き出しの意味とコード上の名前
- `glossary/gojuon-ma.md` — 未バックアップの意味とコード上の名前
- `glossary/gojuon-sa.md` — 集計期間・全件置換・人体図・選択日の意味とコード上の名前
- `glossary/gojuon-ta.md` — 取り込みの意味とコード上の名前
- `glossary/gojuon-wa.md` — ワンタップの意味とコード上の名前
- `glossary/index.md` — プロジェクト固有用語の索引ハブ。子ファイルは用語が登場した時点で作る

## templates — 成果物の形式

- `templates/adr.md` — adr/に置く設計判断の記録の章立てと、書くとき・書かないときの基準
- `templates/design-doc.md` — 機能追加の前に書く設計ドキュメントの章立てと、knowledgeの文書との書き方の違い
- `templates/finding.md` — findings/に置く未解決の疑問・問題の章立てと、ADRへの昇格・削除の基準
- `templates/issue.md` — バグ報告・機能要望をIssueにするときの型
- `templates/pr.md` — PR本文に書く内容の型と書くときの注意
- `templates/review-result.md` — コードレビューの指摘事項を報告するときの1件ごとの項目、並び順、心構え
- `templates/snapshot-knowledge-audit.md` — snapshots/knowledge-audit/YYYY-MM-DD.mdに保存する定期点検の結果の章立て

## 外部参照 — どのソースにも属さないファイル・ディレクトリ

本文では名前で指す。登録は`knowledge.config.json`の`externals`。パスはこのファイルからの相対。

| 名前 | 用途 | パス |
|---|---|---|
| `ext:deploy-workflow` | GitHub Actionsのワークフロー。mainへのpushでテスト・ビルドしてGitHub Pagesに公開する | `../.github/workflows/deploy.yml` |
| `ext:vite-config` | Viteの設定。公開パス（base）、PWA（vite-plugin-pwaのmanifest・Workbox）、Vitestの設定 | `../vite.config.ts` |
