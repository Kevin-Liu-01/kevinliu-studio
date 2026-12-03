// What a build reads, for the local no-op gate in scripts/build.mjs: every file git sees (tracked, and untracked but not
// ignored) by its content, the installed packages (pnpm's node_modules/.pnpm/lock.yaml), the root .env files, the Node
// version and the environment variables a build step reads. Tracked files that git finds unchanged are named by their
// blob id; changed and untracked ones are read and given theirs. dist/ is named separately, by each file's path, size and
// modification time, so a build is never skipped over a dist/ that was edited, removed or half written since.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { sha256 } from './memo.mjs';

// git's own id for a file's bytes, so a changed file and the same bytes once staged have one id
const blob = (/** @type {Buffer} */ b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

// the variables a build step reads (the tests' PROP_*, Astro's public and config variables, the service worker's
// DEPLOY_ID and SW, src/lib/sw.mjs)
const ENV = /^(PROP_|PUBLIC_|ASTRO_|NODE_ENV$|NODE_OPTIONS$|DEPLOY_ID$|SW$)/;

/**
 * Every input of a build, path -> content id, or null where git cannot say (not a work tree, git missing).
 * @param {string} root
 * @returns {Map<string, string> | null}
 */
export function inputs(root) {
  const git = (/** @type {string[]} */ ...args) => execFileSync('git', ['--no-optional-locks', ...args], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString('utf8');
  /** @type {Map<string, string>} */
  const map = new Map();
  const file = (/** @type {string} */ p) => { try { return blob(fs.readFileSync(path.join(root, p))); } catch { return 'gone'; } };
  try {
    // "<mode> <blob> <stage>\t<path>" per tracked file
    for (const e of git('ls-files', '-s', '-z').split('\0')) if (e) map.set(e.slice(e.indexOf('\t') + 1), e.split(' ')[1]);
    // "XY <path>" per changed or untracked file, read from the work tree
    for (const e of git('status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames').split('\0')) if (e.length > 3) map.set(e.slice(3), file(e.slice(3)));
  } catch {
    return null;
  }
  map.set('\0node_modules/.pnpm/lock.yaml', file('node_modules/.pnpm/lock.yaml'));
  for (const e of fs.readdirSync(root)) if (/^\.env/.test(e)) map.set(`\0${e}`, file(e));
  map.set('\0node', process.version);
  for (const k of Object.keys(process.env).filter((k) => ENV.test(k)).sort()) map.set(`\0env ${k}`, String(process.env[k]));
  return map;
}

/** One key for a set of inputs, leaving out the named paths. */
export const keyOf = (/** @type {Map<string, string>} */ map, /** @type {string[]} */ omit = []) =>
  sha256([...map].filter(([p]) => !omit.includes(p)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([p, id]) => `${p}\t${id}`).join('\n'));

/** dist/ named by every file's path, size and modification time; null when there is no dist/. */
export function distPrint(/** @type {string} */ dist) {
  if (!fs.existsSync(dist)) return null;
  const rows = [];
  const walk = (/** @type {string} */ d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else { const s = fs.statSync(f); rows.push(`${path.relative(dist, f)}\t${s.size}\t${s.mtimeMs}`); }
    }
  };
  walk(dist);
  return sha256(rows.sort().join('\n'));
}
