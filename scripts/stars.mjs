#!/usr/bin/env node
// The build's star bake (src/lib/stars.mjs): every card's GitHub star count, read at the start of the build and written
// to src/lib/stars.gen.mjs with the day it was read, so each page prints its build day's count (src/lib/cards.ts) and
// the endpoint (api/stars.mjs) has a count to fall back on. A card GitHub does not list (a private repository) or a
// failed read keeps the last count it had and that count's day; the build never stops for GitHub.
//   node scripts/stars.mjs [--offline]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { fetchStars, repoOfReceipt, dayOfReceipt } from '../src/lib/stars.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src/lib/stars.gen.mjs');

/** each card's reach receipt and count from the rounds' fighters.js (a classic script that also exports through CommonJS) */
export function snapshot(file = path.join(ROOT, 'public/ex/fighters.js')) {
  const module = { exports: /** @type {any} */ ({}) };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), { module, exports: module.exports, globalThis: {} }, { filename: file });
  /** @type {{ id: string, facts: Record<string, { value: number | string, unit?: string, receipt: string }> }[]} */
  const fighters = module.exports.FIGHTERS;
  /** @type {Record<string, string>} */
  const repos = {};
  /** @type {Record<string, [number, string]>} */
  const stars = {};
  for (const f of fighters) {
    const r = f.facts.reach;
    const repo = r && repoOfReceipt(r.receipt);
    if (!r || !repo || typeof r.value !== 'number') continue;
    repos[f.id] = repo;
    stars[f.id] = [r.value, dayOfReceipt(r.receipt) ?? ''];
  }
  return { repos, stars };
}

/** @returns {Promise<{ at: string, repos: Record<string, string>, stars: Record<string, [number, string]> } | null>} */
async function last() {
  if (!fs.existsSync(OUT)) return null;
  return (await import(`${pathToFileURL(OUT).href}?t=${Date.now()}`)).default;
}

/**
 * @param {{ offline?: boolean, fetch?: typeof globalThis.fetch, today?: string, log?: (s: string) => void }} [o]
 */
export async function bake({ offline = false, fetch, today = new Date().toISOString().slice(0, 10), log = console.log } = {}) {
  const snap = snapshot();
  const prev = await last();
  // the last bake's count stands where it is newer than the rounds' snapshot
  /** @type {Record<string, [number, string]>} */
  const stars = Object.fromEntries(Object.entries(snap.stars).map(([id, s]) => {
    const p = prev?.stars?.[id];
    return [id, p && prev?.repos?.[id] === snap.repos[id] && p[1] >= s[1] ? p : s];
  }));
  let read = 0, note = 'offline';
  if (!offline) {
    try {
      const live = await fetchStars(snap.repos, { fetch, token: process.env.GITHUB_TOKEN });
      for (const [id, n] of Object.entries(live)) stars[id] = [n, today];
      read = Object.keys(live).length;
      note = `${read} of ${Object.keys(snap.repos).length} read from GitHub`;
    } catch (e) {
      note = `GitHub not read (${/** @type {Error} */ (e).message}); the last counts stand`;
    }
  }
  const at = Object.values(stars).reduce((a, [, d]) => (d > a ? d : a), '');
  const data = { at, repos: snap.repos, stars };
  const text = `// Written by scripts/stars.mjs at the start of every build: each card's GitHub star count and the day it was read
// (src/lib/stars.mjs). Checked in, so a build that cannot reach GitHub prints the last counts.
/** @type {{ at: string, repos: Record<string, string>, stars: Record<string, [number, string]> }} */
export default ${JSON.stringify(data, null, 1)};
`;
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) {
    fs.writeFileSync(`${OUT}.tmp`, text);
    fs.renameSync(`${OUT}.tmp`, OUT);
  }
  log(`stars: ${note}, baked as of ${at}`);
  return data;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await bake({ offline: process.argv.includes('--offline') });
