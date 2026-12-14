#!/usr/bin/env node
// 各ソースのベースブランチにマージされたPRのうち、knowledgeのどこにも書かれていないものを出力する。
// 依存パッケージなし（Node 18以上）。knowledgeの文書は書き換えない。定期点検（workflows/knowledge-audit.md）で使う。
//
// 使い方:
//   node knowledge/scripts/unrecorded-prs.mjs [--since YYYY-MM-DD] [--source <name>]
//
//   --since   この日以降（当日を含む）にマージされたPRだけを見る。省略時は
//             snapshots/knowledge-audit/ の最新の点検結果の日付。点検結果も無ければエラー。
//             既定値を使うときは、その点検結果に載っているPR（仕分け済み）を除いて件数だけ出す
//   --source  knowledge.config.json のソース名で絞る（省略時はすべてのソース）
//
// ソースの git リポジトリ・ベースブランチ・PRの見つけ方は knowledge.config.json から読む。
// 同じリポジトリ・同じベースブランチを指すソース（モノレポの front/back など）は1回だけ見る。
//
// PRの見つけ方（sources[].prDetection）:
//   merge-commit（既定）: ベースブランチの first-parent のマージコミットの件名から探す。次の形式を順に試す
//     Backlog    "Merge pull request #12 feature/foo into develop"
//     GitHub     "Merge pull request #12 from owner/feature/foo"
//     Bitbucket  "Merged in feature/foo (pull request #12)"
//     GitLab     "Merge branch 'feature/foo' into 'develop'"（番号は本文の "See merge request group/project!12"）
//   squash: ベースブランチの first-parent のコミットの件名の末尾 "(#12)" から探す（ブランチ名は分からない）
//   sources[].prPattern を書けば、上の形式の代わりにその正規表現を件名と本文に当てる
//     名前付きグループ (?<number>...) が必須、(?<branch>...) は任意
//
// 「書かれている」の判定: PR番号（#12。#1 が #12 に一致しないよう前後が数字でないことを確かめる。GitLabは !12 も可）か、
// ブランチ名（前後が英数字・/・-・.・_でないこと）が本文のどこかにあれば記載ありとする。
// ソースが別々のリポジトリでPR番号が重なりうるときは、knowledgeに `backend#12` のように書くと区別しやすい
// （この判定では `#12` を含むので記載ありになる）。
// 生成物（INDEX.md・adr/index.md）・snapshots/・changelog.md は判定に使わない
// （点検結果にPRを列挙すると、それだけで「記載あり」になってしまうため）。

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, argValue, loadConfigOrExit, selectSources, gitTopLevel, latestAuditDate } from './lib.mjs';

const EXCLUDED_DIRS = new Set(['.git', 'snapshots', 'scripts', 'node_modules']);
const EXCLUDED_FILES = new Set(['INDEX.md', 'adr/index.md', 'changelog.md']);
const SNAPSHOT_DIR = join(ROOT, 'snapshots', 'knowledge-audit');
// git log の1件の区切り（件名・本文に出てこない制御文字）
const REC = '\x1e';
const FIELD = '\x1f';

function fail(message) {
  console.error(message);
  process.exit(2);
}

function corpus(dir = ROOT) {
  let text = '';
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) {
      if (!EXCLUDED_DIRS.has(name)) text += corpus(abs);
    } else if (name.endsWith('.md') && !EXCLUDED_FILES.has(relative(ROOT, abs).split(sep).join('/'))) {
      text += readFileSync(abs, 'utf8') + '\n';
    }
  }
  return text;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// merge-commit の件名・本文から { number, branch } を取り出す（当たらなければ null）
function parseMergeCommit(subject, body, base) {
  let m = subject.match(new RegExp(`^Merge pull request #(\\d+) (\\S+) into ${escapeRe(base)}$`)); // Backlog
  if (m) return { number: m[1], branch: m[2] };
  m = subject.match(/^Merge pull request #(\d+) from [^/\s]+\/(\S+)$/); // GitHub
  if (m) return { number: m[1], branch: m[2] };
  m = subject.match(/^Merged in (\S+) \(pull request #(\d+)\)/); // Bitbucket
  if (m) return { number: m[2], branch: m[1] };
  m = subject.match(new RegExp(`^Merge branch '([^']+)' into '${escapeRe(base)}'$`)); // GitLab
  if (m) {
    const mr = body.match(/See merge request \S*!(\d+)/);
    return mr ? { number: mr[1], branch: m[1], gitlab: true } : null;
  }
  return null;
}

function parseSquash(subject) {
  const m = subject.match(/\(#(\d+)\)\s*$/);
  return m ? { number: m[1], branch: null } : null;
}

function parseCustom(subject, body, re) {
  const m = `${subject}\n${body}`.match(re);
  return m?.groups?.number ? { number: m.groups.number, branch: m.groups.branch ?? null } : null;
}

function collectPrs(group, since) {
  const { top, base, prDetection, prPattern } = group;
  const args = ['-C', top, 'log', base, '--first-parent', `--format=${REC}%ad${FIELD}%s${FIELD}%b`, '--date=short'];
  if (!prPattern && prDetection === 'merge-commit') args.push('--merges');
  if (!prPattern && prDetection === 'squash') args.push('--no-merges');
  let log;
  try {
    log = execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
  } catch {
    return { error: `git log ${base} に失敗した（${top}）。ブランチ ${base} がローカルにあるか確かめること` };
  }
  const re = prPattern ? new RegExp(prPattern) : null;
  const prs = [];
  for (const rec of log.split(REC)) {
    if (!rec.trim()) continue;
    const [date, subject = '', body = ''] = rec.split(FIELD);
    if (date < since) continue;
    const pr = re ? parseCustom(subject, body, re) : prDetection === 'squash' ? parseSquash(subject) : parseMergeCommit(subject, body, base);
    if (pr) prs.push({ date, subject, ...pr });
  }
  return { prs };
}

function main() {
  const config = loadConfigOrExit();
  const sources = selectSources(config);
  if (!sources.length) fail('knowledge.config.json にソースが無いため、見るPRが無い');

  const latest = latestAuditDate();
  const since = argValue('--since') ?? latest;
  // 既定値（前回の点検日）から見るときは、前回の点検結果に載っているPRを仕分け済みとして除く。
  // 当日を含めて見るため、除かないと前回仕分けたPRがまた出てくる
  const audited = !argValue('--since') && latest ? readFileSync(join(SNAPSHOT_DIR, `${latest}.md`), 'utf8') : '';
  if (!since) fail('--since YYYY-MM-DD を指定すること（snapshots/knowledge-audit/ に点検結果がまだ無いため既定値を決められない）');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) fail(`--since の形式が不正: ${since}（YYYY-MM-DD）`);

  // 同じリポジトリ・同じベースブランチのソースを1つにまとめる
  const groups = new Map();
  for (const s of sources) {
    const top = gitTopLevel(s.path);
    if (!top) {
      console.error(`注意: ソース ${s.name} は git リポジトリではないか、パスが無いため飛ばす（${s.path}）`);
      continue;
    }
    const key = `${top}\n${s.baseBranch}`;
    const g = groups.get(key);
    if (!g) groups.set(key, { top, base: s.baseBranch, prDetection: s.prDetection, prPattern: s.prPattern, names: [s.name] });
    else {
      g.names.push(s.name);
      if (g.prDetection !== s.prDetection || g.prPattern !== s.prPattern)
        console.error(`注意: 同じリポジトリのソース ${g.names.join(', ')} で PR の見つけ方が違う。${g.names[0]} の設定を使う`);
    }
  }
  if (!groups.size) fail('見られるソースが無い');

  const text = corpus();
  const mentions = (body, { number, branch, gitlab }) =>
    new RegExp(`(?<!\\d)${gitlab ? '[#!]' : '#'}${number}(?!\\d)`).test(body) ||
    (branch !== null && new RegExp(`(?<![\\w/.-])${escapeRe(branch)}(?![\\w/.-])`).test(body));

  let failed = false;
  for (const g of groups.values()) {
    const label = g.names.join('・');
    const { prs, error } = collectPrs(g, since);
    if (error) {
      console.error(`${label}: ${error}`);
      failed = true;
      continue;
    }
    const notInKnowledge = prs.filter((pr) => !mentions(text, pr));
    const unrecorded = notInKnowledge.filter((pr) => !audited || !mentions(audited, pr));
    const skipped = notInKnowledge.length - unrecorded.length;
    console.log(
      `[${label}] ${since}以降に${g.base}へマージされたPR: ${prs.length}件 / knowledgeに記載なし: ${unrecorded.length}件` +
        (skipped ? `（ほかに前回の点検${latest}で仕分け済み: ${skipped}件）` : ''),
    );
    for (const { date, number, branch, subject } of unrecorded) console.log(`${date}\t${label}\t#${number}\t${branch ?? subject}`);
  }
  if (failed) process.exit(2);
}

main();
