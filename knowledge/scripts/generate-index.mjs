#!/usr/bin/env node
// knowledge/INDEX.md（全文書のsummary一覧）と adr/index.md（ADRのドメイン別の表）を生成する。
// 依存パッケージなし（Node 18以上）。
//
// 使い方（knowledge/ の外からでも実行できる）:
//   node knowledge/scripts/generate-index.mjs          生成物を書き出す
//   node knowledge/scripts/generate-index.mjs --check  生成物が最新かだけを確かめる（古ければexit 1、書き込まない）
//   node knowledge/scripts/generate-index.mjs --lint   lintの警告を一覧で出す（生成物は書き出す）
//
// 実装の場所とsummaryの上限は knowledge.config.json から読む（scripts/lib.mjs）。
// frontmatterが壊れている文書が1つでもあるか、設定が壊れていれば、何も書かずにexit 1で終わる。
// lint（summaryの長さ・relatedのリンク先・本文の実装パス・実装パスの前置き・外部参照・findingsへの参照・idの重複・例の残り）は警告だけで、
// 終了コードには影響しない。通常は件数だけを出し、--lint で一覧を出す。
// --check のときはlintを出さない（AIツールの作業終了時の検査の出力を増やさないため）。
// 出力には日付を含めない（同じ入力からは常に同じ出力になり、--checkが安定する）。

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ROOT, loadConfig, parseCodeRef, parseExternalRef, isPlaceholderPath, EXTERNAL_PREFIX } from './lib.mjs';

const REQUIRED_KEYS = ['id', 'title', 'category', 'status', 'summary', 'related', 'tags'];
// 読み込まないもの（snapshotsは時点の記録、scriptsは文書ではない）
const EXCLUDED_DIRS = new Set(['.git', 'snapshots', 'scripts', 'node_modules']);
// 読み込まないファイル（生成物自身と、frontmatterを持たない変更履歴）
const EXCLUDED_FILES = new Set(['INDEX.md', 'adr/index.md', 'changelog.md']);
// frontmatterは検査するがINDEXには載せないディレクトリ（findingsは通常の参照から孤立させる運用。README参照）
const NOT_IN_INDEX = new Set(['findings']);
// 書き方の例（README「例の文書」）。INDEXには印を付けて載せ、残っている件数をlintで知らせる
const EXAMPLE_STATUS = 'example';
const EXAMPLE_LABEL = '【例】';
// INDEXでの並び順。ここに無いディレクトリは末尾にアルファベット順で並ぶ
const SECTION_ORDER = ['.', 'business', 'architecture', 'adr', 'workflows', 'glossary', 'templates'];
const SECTION_LABEL = {
  '.': 'ルート',
  business: 'business — 業務ルール',
  architecture: 'architecture — 技術的な仕組み',
  adr: 'adr — 設計判断',
  workflows: 'workflows — 作業手順',
  glossary: 'glossary — 用語集',
  templates: 'templates — 成果物の形式',
};
const PATH_IGNORE_MARK = '<!-- path-check: ignore -->';
// 本文中のバッククォートで囲まれた文字列（実装パスかどうかは lib.mjs の parseCodeRef で判定する）
const CODE_SPAN_RE = /`([^`\s]+)`/g;

const toPosix = (p) => p.split(sep).join('/');

function listMarkdown(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) {
      if (!EXCLUDED_DIRS.has(name)) out.push(...listMarkdown(abs));
    } else if (name.endsWith('.md')) {
      const rel = toPosix(relative(ROOT, abs));
      if (!EXCLUDED_FILES.has(rel)) out.push(rel);
    }
  }
  return out;
}

function unquote(v) {
  const m = v.match(/^(["'])(.*)\1$/);
  return m ? m[2] : v;
}

// 知識ベースで使っている範囲のYAML（`key: value` と `key:` + `  - item` のリスト）だけを読む
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return { error: 'frontmatterがない（1行目が---ではない）' };
  const end = lines.indexOf('---', 1);
  if (end === -1) return { error: 'frontmatterの終わりの---がない' };
  const data = {};
  const body = lines.slice(end + 1);
  let listKey = null;
  for (const line of lines.slice(1, end)) {
    if (line.trim() === '') continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(unquote(item[1].trim()));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) return { error: `解釈できない行: ${line}` };
    const [, key, value] = kv;
    // `related: []` は空のリスト
    if (value === '' || value === '[]') {
      data[key] = [];
      listKey = value === '' ? key : null;
    } else {
      data[key] = unquote(value.trim());
      listKey = null;
    }
  }
  // bodyStart: 本文の1行目がファイルの何行目か（1始まり）
  return { data, body, bodyStart: end + 2 };
}

function loadDocs() {
  const docs = [];
  const errors = [];
  for (const path of listMarkdown(ROOT).sort()) {
    const { data, body, bodyStart, error } = parseFrontmatter(readFileSync(join(ROOT, path), 'utf8'));
    if (error) {
      errors.push(`${path}: ${error}`);
      continue;
    }
    const missing = REQUIRED_KEYS.filter((k) => !(k in data));
    const empty = ['id', 'title', 'summary'].filter((k) => k in data && (typeof data[k] !== 'string' || data[k] === ''));
    if (missing.length) errors.push(`${path}: 必須キーがない: ${missing.join(', ')}`);
    if (empty.length) errors.push(`${path}: 値が空: ${empty.join(', ')}`);
    if (!missing.length && !empty.length) docs.push({ path, ...data, body, bodyStart });
  }
  return { docs, errors };
}

const section = (path) => (path.includes('/') ? path.split('/')[0] : '.');
const sectionRank = (s) => {
  const i = SECTION_ORDER.indexOf(s);
  return i === -1 ? SECTION_ORDER.length : i;
};
const isExample = (d) => d.status === EXAMPLE_STATUS;
// 表やリストを壊さないよう、改行と|をエスケープする
const cell = (s) => String(s).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');

function renderIndex(docs, externals) {
  const groups = new Map();
  const listed = docs.filter((d) => !NOT_IN_INDEX.has(section(d.path)));
  for (const d of listed) {
    const s = section(d.path);
    if (!groups.has(s)) groups.set(s, []);
    groups.get(s).push(d);
  }
  const names = [...groups.keys()].sort((a, b) => sectionRank(a) - sectionRank(b) || a.localeCompare(b));
  const examples = listed.filter(isExample).length;
  const out = [
    '<!-- このファイルは scripts/generate-index.mjs が生成する。手で編集しない -->',
    '# knowledge INDEX',
    '',
    '全文書のsummary一覧。読むべき文書を選ぶために使う。書き方・ディレクトリの意味は`README.md`を参照。',
    '`findings/`（未解決の疑問・問題）と`snapshots/`（時点の記録）は載せない。必要なときだけ直接開く。',
    '',
    `文書数: ${listed.length}` + (examples ? `（うち${EXAMPLE_LABEL}書き方の例 ${examples}。実際の文書を書いたら削除する）` : ''),
  ];
  for (const s of names) {
    out.push('', `## ${SECTION_LABEL[s] ?? s}`, '');
    for (const d of groups.get(s)) out.push(`- \`${d.path}\` — ${isExample(d) ? EXAMPLE_LABEL : ''}${cell(d.summary)}`);
  }
  if (externals.length) {
    out.push('', '## 外部参照 — どのソースにも属さないファイル・ディレクトリ', '', '本文では名前で指す。登録は`knowledge.config.json`の`externals`。パスはこのファイルからの相対。', '');
    out.push('| 名前 | 用途 | パス |', '|---|---|---|');
    for (const x of [...externals].sort((a, b) => (a.name < b.name ? -1 : 1))) out.push(`| \`${EXTERNAL_PREFIX}:${x.name}\` | ${cell(x.purpose)} | \`${cell(x.configPath)}\` |`);
  }
  return out.join('\n') + '\n';
}

// ADRのドメイン = relatedのうち最初に出てくるbusiness/かarchitecture/の文書名
function adrDomain(d) {
  const first = (Array.isArray(d.related) ? d.related : []).find((r) => /^(business|architecture)\//.test(r));
  if (!first) return 'その他';
  const name = first.split('/').pop();
  return name === 'overview' ? '横断' : name;
}

function renderAdrIndex(docs) {
  const adrs = docs.filter((d) => section(d.path) === 'adr');
  const groups = new Map();
  for (const d of adrs) {
    const k = adrDomain(d);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(d);
  }
  // 横断・その他は末尾、それ以外はアルファベット順
  const tail = ['横断', 'その他'];
  const names = [...groups.keys()].sort((a, b) => tail.indexOf(a) - tail.indexOf(b) || a.localeCompare(b));
  const out = [
    '---',
    'id: adr-index',
    'title: ADR索引（ドメイン別）',
    'category: adr',
    'status: stable',
    '',
    'summary: 設計判断の記録をドメイン別に並べた表。scripts/generate-index.mjsが生成する',
    '',
    'related:',
    '  - README',
    '',
    'tags:',
    '  - adr',
    '  - index',
    '---',
    '',
    '<!-- このファイルは scripts/generate-index.mjs が生成する。手で編集しない -->',
    '# ADR索引（ドメイン別）',
    '',
    'ドメインは各ADRの`related`のうち最初の`business/`・`architecture/`の文書名から決めている（無ければ「その他」、`overview`は「横断」）。型は`templates/adr.md`。',
    '',
    `ADR数: ${adrs.length}`,
  ];
  for (const k of names) {
    out.push('', `## ${k}`, '', '| ADR | 判断 | status |', '|---|---|---|');
    for (const d of groups.get(k)) {
      const file = d.path.replace(/^adr\//, '');
      out.push(`| [${file}](${file}) | ${isExample(d) ? EXAMPLE_LABEL : ''}${cell(d.title)} | ${cell(d.status)} |`);
    }
  }
  return out.join('\n') + '\n';
}

// ---- lint（警告のみ） --------------------------------------------------------
const LINT_LABEL = {
  summary: 'summaryが長い',
  related: 'relatedのリンク切れ',
  path: '実装パスが無い',
  prefix: '実装パスの前置きが無い',
  externalPath: '外部参照のパスが無い',
  externalUnknown: '未登録の外部参照',
  externalUnused: '使われていない外部参照',
  finding: '無いfindingsへの参照',
  id: 'idの重複',
  example: '例（example）が残っている',
};

function lint(docs, config) {
  const warnings = Object.fromEntries(Object.keys(LINT_LABEL).map((k) => [k, []]));
  const max = config.rules.summaryMaxLength;
  const multi = config.sources.length > 1;
  const ids = new Map();
  const usedExternals = new Set();
  for (const d of docs) {
    const len = [...d.summary].length;
    if (len > max) warnings.summary.push(`${d.path}: summaryが${len}字（${max}字以内）`);
    for (const r of Array.isArray(d.related) ? d.related : []) {
      if (!existsSync(join(ROOT, `${r}.md`))) warnings.related.push(`${d.path}: relatedのリンク先が無い: ${r}`);
    }
    if (ids.has(d.id)) warnings.id.push(`${d.path}: idが${ids.get(d.id)}と重複: ${d.id}`);
    else ids.set(d.id, d.path);
    if (isExample(d)) warnings.example.push(`${d.path}`);
    d.body.forEach((line, idx) => {
      if (line.includes(PATH_IGNORE_MARK)) return;
      const at = `${d.bodyStart + idx}行目`;
      for (const m of line.matchAll(CODE_SPAN_RE)) {
        // 判断が出て消えた findings を「未定」の置き場所として指したままの文書を見つける（例の文書は消す運用なので除く）
        if (/^findings\/(?!_example-)[\w.-]+\.md$/.test(m[1]) && !existsSync(join(ROOT, m[1])))
          warnings.finding.push(`${d.path}: 参照しているfindingsが無い: ${m[1]}（${at}）`);
        const ext = config.sources.some((s) => s.name === EXTERNAL_PREFIX) ? null : parseExternalRef(m[1]);
        if (ext !== null) {
          if (isPlaceholderPath(ext)) continue;
          if (config.externals.some((x) => x.name === ext)) usedExternals.add(ext);
          else warnings.externalUnknown.push(`${d.path}: knowledge.config.jsonのexternalsに無い: ${EXTERNAL_PREFIX}:${ext}（${at}）`);
          continue;
        }
        const ref = parseCodeRef(m[1], config.sources);
        if (!ref || !ref.path || isPlaceholderPath(ref.path)) continue;
        if (!ref.source) {
          // ソースが2つ以上あるのに前置きが無い（どのソースのパスか決められない）
          if (multi) warnings.prefix.push(`${d.path}: 前置きが無い: ${ref.path}（候補: ${ref.candidates.map((s) => `${s.name}:`).join(' / ')}）（${at}）`);
          continue;
        }
        if (!ref.source.exists) continue;
        if (!existsSync(join(ref.source.path, ref.path))) {
          const shown = ref.prefixed || multi ? `${ref.source.name}:${ref.path}` : ref.path;
          warnings.path.push(`${d.path}: 本文の実装パスが無い: ${shown}（${at}）`);
        }
      }
    });
  }
  for (const x of config.externals) {
    if (!x.exists) warnings.externalPath.push(`${EXTERNAL_PREFIX}:${x.name}（${x.purpose}）: パスが無い: ${x.configPath}`);
    if (!usedExternals.has(x.name)) warnings.externalUnused.push(`${EXTERNAL_PREFIX}:${x.name}: どの文書からも参照されていない`);
  }
  return warnings;
}

function reportLint(warnings, config, verbose) {
  const total = Object.values(warnings).reduce((n, w) => n + w.length, 0);
  const counts = Object.entries(warnings)
    .map(([k, w]) => `${LINT_LABEL[k]} ${w.length}`)
    .join('、');
  const skipped = config.sources.length
    ? config.sources.filter((s) => !s.exists).map((s) => s.name)
    : null;
  const note =
    skipped === null
      ? '（ソースが設定されていないため実装パスの照合は省略）'
      : skipped.length
        ? `（パスが見つからないソース ${skipped.join(', ')} の照合は省略）`
        : '';
  if (!verbose) {
    if (total) console.log(`lintの警告 ${total}件: ${counts}${note}。一覧は --lint で出る`);
    else console.log(`lintの警告なし${note}`);
    return;
  }
  console.log(`lintの警告 ${total}件: ${counts}${note}`);
  for (const [k, w] of Object.entries(warnings)) {
    if (!w.length) continue;
    console.log(`\n## ${LINT_LABEL[k]}（${w.length}件）`);
    for (const line of w) console.log(`- ${line}`);
  }
}

function main() {
  const check = process.argv.includes('--check');
  const verboseLint = process.argv.includes('--lint');
  const config = loadConfig();
  if (config.errors.length) {
    console.error(`設定に問題があるため生成しない（${config.errors.length}件）:`);
    for (const e of config.errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  const { docs, errors } = loadDocs();
  if (errors.length) {
    console.error(`frontmatterに問題がある文書が${errors.length}件あるため生成しない:`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  const outputs = { 'INDEX.md': renderIndex(docs, config.externals), 'adr/index.md': renderAdrIndex(docs) };
  if (check) {
    const stale = Object.entries(outputs).filter(
      ([p, body]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), 'utf8') !== body,
    );
    if (stale.length) {
      console.error(`生成物が古い: ${stale.map(([p]) => p).join(', ')}`);
      console.error(`node ${toPosix(relative(process.cwd(), join(ROOT, 'scripts', 'generate-index.mjs')))} で再生成すること`);
      process.exit(1);
    }
    console.log(`生成物は最新（文書数 ${docs.length}）`);
    return;
  }
  for (const w of config.warnings) console.error(`注意: ${w}`);
  for (const [p, body] of Object.entries(outputs)) writeFileSync(join(ROOT, p), body);
  console.log(`生成した: ${Object.keys(outputs).join(', ')}（文書数 ${docs.length}）`);
  reportLint(lint(docs, config), config, verboseLint);
}

main();
