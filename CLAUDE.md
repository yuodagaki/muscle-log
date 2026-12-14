# muscle-log

## 必須ルール

- 応答・文書・コードコメント・コミットメッセージは日本語。識別子は英語
- コミットメッセージは `<prefix>: <要約>`。prefix は `feat` / `fix` / `refactor` / `perf` / `test` / `docs` / `chore` / `style`
- **knowledge とコードが食い違ったらコードが正**。気づいたらユーザーに伝え、knowledge の修正を提案する
- コミットはユーザーに頼まれたときだけ。push・PR作成はユーザーが行う

## 触ってはいけない場所

- `.env` などのシークレット（値は書かず、`.env.example` に項目だけ足す）
- `knowledge/INDEX.md`・`knowledge/adr/index.md`（生成物）と、その生成元を含む `knowledge/scripts/`（plugin の同梱物）。生成物は元の文書の frontmatter を直して生成し直す。文言を変えるよう頼まれても、スクリプトを書き換える前に必ずユーザーに確認する
- `src/storage/db.ts` の IndexedDB（Dexie）スキーマ。利用者の端末に保存済みのデータに影響するので、変更前に確認する
- `.github/workflows/deploy.yml`（main への push で GitHub Pages に公開される）
- `muscle-log-handoff/`（依頼時に受け取った仕様・UI参考資料。参照のみ）

## プロジェクト概要

- 筋トレの記録をつける PWA（ホーム・レポート・設定の3画面、データは端末内に保存）。詳しくは knowledge/business/overview.md
- React 19 + TypeScript + Vite + Tailwind CSS v4、Dexie（IndexedDB）、Recharts、vite-plugin-pwa。詳しくは knowledge/architecture/overview.md
- ソースの場所は `knowledge/knowledge.config.json` の `sources`（ディレクトリ名はそこにだけ書く）

## knowledge

`knowledge/` はAIと人がプロジェクトを理解するための知識ベース（正本）。読む文書は `knowledge/INDEX.md` で選び、書くときは `knowledge/README.md` に従う。

## 情報の探し方

| 作業 | 最初に読むもの・使うもの |
|---|---|
| 質問への回答・軽微な修正 | 必要になるまで読まない |
| 仕様・原因・影響範囲の調査 | `/knowledge-kit:investigate` |
| 不具合修正 | `/knowledge-kit:bugfix` |
| UI改善 | `/knowledge-kit:ui-change` |
| knowledgeへの反映 | `/knowledge-kit:knowledge-sync` |
| knowledgeの定期点検（月1回・リリース前） | `/knowledge-kit:knowledge-audit` |
| コミット | `/knowledge-kit:commit` |
| 業務ドメインの機能追加・修正 | `knowledge/business/<domain>.md` → `knowledge/architecture/<domain>.md` → その `related` |
| 新しいクラス・画面の配置、層の規約 | `knowledge/architecture/overview.md` |
| テストの書き方・実行 | `knowledge/workflows/testing.md` |
| ブランチ作成・リリース | `knowledge/workflows/branch-strategy.md`・`knowledge/workflows/release.md` |
| 過去の設計判断 | `knowledge/adr/index.md` |
| どれを読むか迷ったとき | `knowledge/INDEX.md` |

## よく使うコマンド

```bash
npm run dev                 # 開発サーバ
npx vitest run              # テスト（vitest。npm run test は watch になる）
npx tsc -b --noEmit         # 型検査
npm run lint                # oxlint
npm run build               # 本番ビルド（dist/）
node knowledge/scripts/generate-index.mjs          # knowledge の INDEX を生成（--check で最新か確かめる、--lint で警告の一覧）
```
