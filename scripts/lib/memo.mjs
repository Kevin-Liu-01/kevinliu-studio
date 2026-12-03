// A content-addressed memo for the release guard's slow, pure work (scripts/verify-build.mjs): the content-rule scan
// of each built file and each file's brotli size. A result is found again only under the file's own sha-256 (and its
// path, where the work reads the path) and a fingerprint of the source of the modules that compute it, with every
// module they import, so a changed file, rule or module is worked out again. No time or size stamp is trusted. The memo
// lives in node_modules/.cache (git-ignored), keeps only what the last run used, and is never required: without it
// every file is worked out, as on a fresh clone, in CI and on Vercel.
import { hash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const sha256 = (/** @type {Buffer | string} */ b) => hash('sha256', b);

/** The sha-256 of the modules' sources and of every module they import by a relative path, in a fixed order. */
export function fingerprint(/** @type {string[]} */ modules) {
  const seen = new Set(), parts = [];
  const visit = (/** @type {string} */ f) => {
    f = path.resolve(f);
    if (seen.has(f)) return;
    seen.add(f);
    const src = fs.readFileSync(f, 'utf8');
    parts.push(`${f}\n${sha256(src)}`);
    for (const m of src.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) visit(path.join(path.dirname(f), m[1]));
  };
  modules.forEach(visit);
  return sha256(parts.sort().join('\n'));
}

/**
 * One memo file: `get(key, make)` returns the remembered value for key, or make()'s, remembered. `save()` writes the
 * entries this run used. A memo written under another fingerprint is ignored.
 * @template T
 * @param {string} file
 * @param {string} print the fingerprint of the code that makes the values
 */
export function memo(file, print) {
  /** @type {Record<string, T>} */
  let old = {};
  try {
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (j.print === print && j.entries && typeof j.entries === 'object') old = j.entries;
  } catch { /* no memo yet, or an unreadable one: work everything out */ }
  /** @type {Record<string, T>} */
  const used = {};
  let hits = 0, misses = 0;
  return {
    /** @param {string} key @param {() => T} make @returns {T} */
    get(key, make) {
      if (Object.hasOwn(used, key)) return used[key];
      if (Object.hasOwn(old, key)) { hits++; return (used[key] = old[key]); }
      misses++;
      return (used[key] = make());
    },
    get hits() { return hits; },
    get misses() { return misses; },
    save() {
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const tmp = `${file}.${process.pid}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify({ print, entries: used }));
        fs.renameSync(tmp, file);
      } catch { /* a memo that cannot be written costs only time next run */ }
    },
  };
}
