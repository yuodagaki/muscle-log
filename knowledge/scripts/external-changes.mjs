#!/usr/bin/env node
// 外部参照（knowledge.config.json の externals）のうち、前回の点検以降に変わったもの・無くなったものを一覧にする。
// 中身や存在理由が変わったかは機械では判断できないので、人やAIが purpose と見比べるための材料を出す。
// 依存パッケージなし（Node 18以上）。
//
// 使い方:
//   node knowledge/scripts/external-changes.mjs [--since YYYY-MM-DD]
//
// --since の既定値は、snapshots/knowledge-audit/ の一番新しい点検結果の日付（当日を含む）。
// 見るのは今のブランチのコミットだけで、未コミットの変更は見ない。

import { existsSync, statSync } from 'node:fs';
import { dirname, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { EXTERNAL_PREFIX, argValue, loadConfigOrExit, latestAuditDate } from './lib.mjs';

function fail(message) {
  console.error(message);
  process.exit(2);
}

function git(cwd, args) {
  try {
    return execFileSync('git', ['-C', cwd, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }).trimEnd();
  } catch {
    return null;
  }
}

/** path 自身か、無ければ一番近い実在する親ディレクトリ */
function nearestDir(path) {
  let dir = dirname(path);
  while (!existsSync(dir)) dir = dirname(dir);
  return dir;
}

/** 消えたファイルを最後に変えたコミットで改名されていれば、その移動先（リポジトリのルートからの相対） */
function renamedTo(cwd, commit, rel) {
  const full = `${git(cwd, ['rev-parse', '--show-prefix']) ?? ''}${rel}`;
  const lines = (git(cwd, ['show', '--format=', '--name-status', '-M', commit]) ?? '').split('\n');
  return lines.map((l) => l.split('\t')).find(([status, from]) => status.startsWith('R') && from === full)?.[2] ?? null;
}

function main() {
  const { externals } = loadConfigOrExit({ quiet: true });
  if (!externals.length) return console.log('外部参照は登録されていない');
  const since = argValue('--since') ?? latestAuditDate();
  if (!since) fail('--since YYYY-MM-DD を指定すること（snapshots/knowledge-audit/ に点検結果がまだ無いため既定値を決められない）');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) fail(`--since の形式が不正: ${since}（YYYY-MM-DD）`);

  let same = 0;
  for (const x of externals) {
    const label = `${EXTERNAL_PREFIX}:${x.name}（${x.purpose}） ${x.configPath}`;
    // ディレクトリはその中から見る（それ自体が別のリポジトリのこともあるため）
    const isDir = x.exists && statSync(x.path).isDirectory();
    const cwd = isDir ? x.path : nearestDir(x.path);
    const rel = isDir ? '.' : relative(cwd, x.path).split(sep).join('/');
    const last = git(cwd, ['log', '-1', '--date=short', '--format=%h %ad %s', '--', rel]);
    if (!x.exists) {
      console.log(`[無い] ${label}`);
      if (last) {
        console.log(`  最後の変更: ${last}`);
        const to = renamedTo(cwd, last.split(' ')[0], rel);
        if (to) console.log(`  移動先の候補（リポジトリのルートから）: ${to}`);
      }
      continue;
    }
    if (!last) {
      console.log(`[履歴なし] ${label}（git管理外か、まだコミットされていない。中身を直接確かめる）`);
      continue;
    }
    // 日付だけを渡すと git は「その日の今の時刻」とみなすので、0時を明示する
    const log = git(cwd, ['log', `--since=${since} 00:00:00`, '--date=short', '--format=%h %ad %s', '--', rel]);
    const commits = log ? log.split('\n') : [];
    if (!commits.length) {
      same++;
      continue;
    }
    console.log(`[変更あり] ${label}: ${commits.length}件のコミット`);
    for (const c of commits.slice(0, 5)) console.log(`  ${c}`);
    if (commits.length > 5) console.log(`  …（ほか ${commits.length - 5}件）`);
  }
  console.log(`外部参照 ${externals.length}件のうち、${since}以降に変わっていないもの: ${same}件`);
}

main();
