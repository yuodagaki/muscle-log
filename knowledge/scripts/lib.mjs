// knowledge/scripts/ のスクリプトと、AIツール側（Claude Code plugin の hooks・skills）で共有する処理。
// 依存パッケージなし（Node 18以上）。
//
// 設定（knowledge.config.json）の読み込みはこのファイルだけが実装する（唯一の情報源）。
// AIツール側はこのファイルを import して使い、自分では設定ファイルを解釈しない。

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, dirname, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// 設定ファイルの形式のバージョン。knowledge.config.json の version と照合する
export const CONFIG_VERSION = 1;

// knowledge/ のルート（このファイルは knowledge/scripts/ にある）
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const CONFIG_FILE = 'knowledge.config.json';
export const LOCAL_CONFIG_FILE = 'knowledge.config.local.json';

const DEFAULT_RULES = { summaryMaxLength: 100 };
const SOURCE_NAME_RE = /^[a-z][a-z0-9-]*$/;
// 外部参照（どのソースにも属さないファイル・ディレクトリ）を本文で指すときの前置き
export const EXTERNAL_PREFIX = 'ext';
const PR_DETECTIONS = new Set(['merge-commit', 'squash']);
const LANGUAGES = new Set(['ja']);

// コマンドライン引数から `--name 値` の値を取り出す（無ければnull）
export function argValue(name) {
  const i = process.argv.indexOf(name);
  return i !== -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : null;
}

function readJson(path, errors) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    errors.push(`${path} を読めない: ${e.message}`);
    return null;
  }
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * knowledge.config.json（と knowledge.config.local.json）を読み、検証して返す。
 *
 * 返り値: { version, language, rules, sources, externals, missing, errors, warnings }
 *   sources[]: { name, path（絶対パス）, baseBranch, pathPrefixes, prDetection, prPattern, exists }
 *   externals[]: { name, path（絶対パス）, configPath（設定に書かれたままの相対パス）, purpose, exists }
 *   missing:   設定ファイルが無い（既定値で動く）
 *   errors:    設定が壊れている（呼び出し側で止めること）
 *   warnings:  動くが直したほうがよいこと
 */
export function loadConfig(root = ROOT) {
  const errors = [];
  const warnings = [];
  const configPath = join(root, CONFIG_FILE);
  const result = {
    version: CONFIG_VERSION,
    language: 'ja',
    rules: { ...DEFAULT_RULES },
    sources: [],
    externals: [],
    missing: false,
    errors,
    warnings,
  };

  if (!existsSync(configPath)) {
    result.missing = true;
    warnings.push(`${CONFIG_FILE} が無いため既定値で動く（ソースなし。実装パスの照合とPRの抽出はしない）`);
    return result;
  }
  const raw = readJson(configPath, errors);
  if (!isObject(raw)) {
    if (raw !== null) errors.push(`${CONFIG_FILE} の中身がオブジェクトではない`);
    return result;
  }

  // version
  if (!Number.isInteger(raw.version)) errors.push(`${CONFIG_FILE}: version（整数）が無い`);
  else if (raw.version > CONFIG_VERSION)
    errors.push(`${CONFIG_FILE}: version ${raw.version} はこのスクリプト（対応は ${CONFIG_VERSION} まで）より新しい。scripts/ を更新すること`);
  else result.version = raw.version;

  // language
  if (raw.language !== undefined) {
    if (!LANGUAGES.has(raw.language)) errors.push(`${CONFIG_FILE}: language は ${[...LANGUAGES].join(' / ')} のどれか`);
    else result.language = raw.language;
  }

  // rules
  if (raw.rules !== undefined) {
    if (!isObject(raw.rules)) errors.push(`${CONFIG_FILE}: rules はオブジェクト`);
    else {
      const max = raw.rules.summaryMaxLength;
      if (max !== undefined) {
        if (!Number.isInteger(max) || max < 1) errors.push(`${CONFIG_FILE}: rules.summaryMaxLength は1以上の整数`);
        else result.rules.summaryMaxLength = max;
      }
    }
  }

  // sources
  const sources = raw.sources ?? [];
  if (!Array.isArray(sources)) {
    errors.push(`${CONFIG_FILE}: sources は配列`);
    return result;
  }
  const names = new Set();
  sources.forEach((s, i) => {
    const at = `${CONFIG_FILE}: sources[${i}]`;
    if (!isObject(s)) return errors.push(`${at} がオブジェクトではない`);
    const { name, path, baseBranch, pathPrefixes = [], prDetection = 'merge-commit', prPattern = null } = s;
    if (typeof name !== 'string' || !SOURCE_NAME_RE.test(name))
      return errors.push(`${at}.name は英小文字で始まる英小文字・数字・ハイフン（例: backend）`);
    if (names.has(name)) return errors.push(`${at}.name が重複している: ${name}`);
    names.add(name);
    if (typeof path !== 'string' || path === '') return errors.push(`${at}.path（knowledgeからの相対パス）が無い`);
    if (typeof baseBranch !== 'string' || baseBranch === '') return errors.push(`${at}.baseBranch が無い`);
    if (!Array.isArray(pathPrefixes) || pathPrefixes.some((p) => typeof p !== 'string' || p === ''))
      return errors.push(`${at}.pathPrefixes は空でない文字列の配列`);
    if (!PR_DETECTIONS.has(prDetection)) return errors.push(`${at}.prDetection は ${[...PR_DETECTIONS].join(' / ')} のどれか`);
    if (prPattern !== null) {
      try {
        const re = new RegExp(prPattern);
        if (!/\(\?<number>/.test(re.source)) return errors.push(`${at}.prPattern には名前付きグループ (?<number>...) が要る`);
      } catch (e) {
        return errors.push(`${at}.prPattern が正規表現として不正: ${e.message}`);
      }
    }
    result.sources.push({
      name,
      path: isAbsolute(path) ? path : resolve(root, path),
      baseBranch,
      // 末尾の / を揃える（app と app/ を同じに扱う）
      pathPrefixes: pathPrefixes.map((p) => (p.endsWith('/') ? p : `${p}/`)),
      prDetection,
      prPattern,
      exists: false,
    });
  });

  // externals
  const externals = raw.externals ?? [];
  if (!Array.isArray(externals)) errors.push(`${CONFIG_FILE}: externals は配列`);
  else {
    if (externals.length && names.has(EXTERNAL_PREFIX))
      errors.push(`${CONFIG_FILE}: externals を使うなら、ソースの name に ${EXTERNAL_PREFIX} は使えない（外部参照の前置きと区別できない）`);
    const extNames = new Set();
    externals.forEach((x, i) => {
      const at = `${CONFIG_FILE}: externals[${i}]`;
      if (!isObject(x)) return errors.push(`${at} がオブジェクトではない`);
      const { name, path, purpose } = x;
      if (typeof name !== 'string' || !SOURCE_NAME_RE.test(name))
        return errors.push(`${at}.name は英小文字で始まる英小文字・数字・ハイフン（例: api-spec）`);
      if (extNames.has(name)) return errors.push(`${at}.name が重複している: ${name}`);
      extNames.add(name);
      if (typeof path !== 'string' || path === '' || isAbsolute(path)) return errors.push(`${at}.path（knowledgeからの相対パス）が無いか、絶対パスになっている`);
      if (typeof purpose !== 'string' || purpose.trim() === '') return errors.push(`${at}.purpose（何のためのものか）が無い`);
      result.externals.push({ name, path: resolve(root, path), configPath: path, purpose, exists: false });
    });
  }

  // knowledge.config.local.json（手元だけの上書き。sources・externals の <name>.path だけを許す）
  const localPath = join(root, LOCAL_CONFIG_FILE);
  if (existsSync(localPath)) {
    const local = readJson(localPath, errors);
    if (isObject(local)) {
      for (const key of Object.keys(local)) {
        if (key !== 'sources' && key !== 'externals') errors.push(`${LOCAL_CONFIG_FILE}: 上書きできるのは sources・externals の <name>.path だけ（${key} は不可）`);
      }
      for (const [key, label] of [['sources', 'ソース'], ['externals', '外部参照']]) {
        if (local[key] !== undefined && !isObject(local[key])) errors.push(`${LOCAL_CONFIG_FILE}: ${key} は { "<name>": { "path": "..." } } の形`);
        for (const [name, over] of Object.entries(isObject(local[key]) ? local[key] : {})) {
          const target = result[key].find((s) => s.name === name);
          if (!target) {
            errors.push(`${LOCAL_CONFIG_FILE}: ${CONFIG_FILE} に無い${label}: ${name}`);
            continue;
          }
          const keys = isObject(over) ? Object.keys(over) : [];
          if (!isObject(over) || keys.some((k) => k !== 'path') || typeof over.path !== 'string' || over.path === '') {
            errors.push(`${LOCAL_CONFIG_FILE}: ${key}.${name} に書けるのは path（空でない文字列）だけ`);
            continue;
          }
          target.path = isAbsolute(over.path) ? over.path : resolve(root, over.path);
        }
      }
    } else if (local !== null) {
      errors.push(`${LOCAL_CONFIG_FILE} の中身がオブジェクトではない`);
    }
  }

  for (const s of result.sources) {
    s.exists = existsSync(s.path);
    if (!s.exists) warnings.push(`ソース ${s.name} のパスが無い: ${s.path}（${LOCAL_CONFIG_FILE} で上書きできる）`);
  }
  // 外部参照のパスが無いことは、lint と AIツールの作業終了時の検査が知らせる
  for (const x of result.externals) x.exists = existsSync(x.path);
  return result;
}

/** loadConfig() を呼び、errors があれば標準エラーに出して exit する。warnings は quiet でなければ出す */
export function loadConfigOrExit({ root = ROOT, quiet = false, exitCode = 2 } = {}) {
  const config = loadConfig(root);
  if (config.errors.length) {
    console.error(`設定に問題がある（${config.errors.length}件）:`);
    for (const e of config.errors) console.error(`  - ${e}`);
    process.exit(exitCode);
  }
  if (!quiet) for (const w of config.warnings) console.error(`注意: ${w}`);
  return config;
}

/** --source <name> が指定されていれば、そのソースだけに絞る（無いソース名ならエラー） */
export function selectSources(config, name = argValue('--source')) {
  if (!name) return config.sources;
  const found = config.sources.filter((s) => s.name === name);
  if (!found.length) {
    console.error(`ソース ${name} は ${CONFIG_FILE} に無い（あるのは: ${config.sources.map((s) => s.name).join(', ') || 'なし'}）`);
    process.exit(2);
  }
  return found;
}

/** 直近の定期点検の日付（snapshots/knowledge-audit/YYYY-MM-DD.md）。無ければ null */
export function latestAuditDate(root = ROOT) {
  const dir = join(root, 'snapshots', 'knowledge-audit');
  if (!existsSync(dir)) return null;
  const dates = readdirSync(dir)
    .map((n) => n.match(/^(\d{4}-\d{2}-\d{2})\.md$/)?.[1])
    .filter(Boolean)
    .sort();
  return dates.at(-1) ?? null;
}

/** dir を含む git リポジトリのルート（git 管理外・存在しなければ null） */
export function gitTopLevel(dir) {
  if (!existsSync(dir)) return null;
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

/**
 * 本文中のバッククォート内の文字列を、実装パスの参照として解釈する。
 *   `backend:app/Foo.php` → { source: 'backend', path: 'app/Foo.php', prefixed: true }
 *   `app/Foo.php`         → いずれかのソースの pathPrefixes に当たれば { source（ソースが1つのときだけ）, path, prefixed: false }
 *   それ以外は null（実装パスではない）
 * `app/Foo.php:12`・`app/Foo.php#L3`・`app/Foo.php(…)` などの後ろの部分は取り除く。
 */
export function parseCodeRef(raw, sources) {
  const m = raw.match(/^([a-z][a-z0-9-]*):(.+)$/);
  if (m) {
    const source = sources.find((s) => s.name === m[1]);
    if (source) return { source, path: normalizeRefPath(m[2]), prefixed: true };
  }
  const path = normalizeRefPath(raw);
  const hits = sources.filter((s) => s.pathPrefixes.some((p) => path.startsWith(p)));
  if (!hits.length) return null;
  return { source: sources.length === 1 ? hits[0] : null, candidates: hits, path, prefixed: false };
}

/** `ext:api-spec` を外部参照の名前として取り出す（外部参照の書き方でなければ null） */
export const parseExternalRef = (raw) => raw.match(new RegExp(`^${EXTERNAL_PREFIX}:(.+)$`))?.[1] ?? null;

function normalizeRefPath(raw) {
  return raw.replace(/[:#(].*$/, '').replace(/[、。，．）)]+$/, '').replace(/\/$/, '');
}

// プレースホルダー（...・*・{}・<>・…）を含む参照は照合しない
export const isPlaceholderPath = (p) => /\.\.\.|[*{}<>…]/.test(p);
