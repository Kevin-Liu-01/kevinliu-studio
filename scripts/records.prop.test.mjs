// Properties of the records the site keeps by hand (bug class C16 in docs/bugs.md):
// - striking any subset of the facts in src/lib/site.ts shortens only their own questions' answers, and a question
//   left with none stops the build (facts.test.mjs strikes one at a time; this strikes all 2^n subsets and 200
//   generated ones);
// - repoOf links a repository only for a card outside closed-repos.mjs CLOSED whose repo is not marked private;
// - cardIds throws exactly when a hand-kept list names an id the roster does not hold, and names those ids.
// Each has a mutation control that must fail. Node 24 strips site.ts's types; the struck copies are evaluated in place.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { fighters, repoOf, cardIds } from '../src/lib/cards.ts';
import { CLOSED } from '../src/lib/closed-repos.mjs';
import { property, bool, pick, oneOf, map, array, record, string } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

// ---- facts: site.ts without the struck fact lines, evaluated without a file (types stripped once: line numbers stay)
const SITE = path.join(ROOT, 'src/lib/site.ts');
const strip = (/** @type {string} */ ts) => { const w = process.emitWarning; process.emitWarning = () => {}; try { return stripTypeScriptTypes(ts); } finally { process.emitWarning = w; } };
const js = (/** @type {string} */ ts) => strip(ts).replace(/^export /gm, '');
/** @param {string} src site.ts's text, types stripped; `load(strike)` strikes those facts, by index */
const loadWith = (src) => {
  const lines = src.split('\n'), rows = lines.flatMap((l, i) => (/^\s*\{ text: '/.test(l) ? [i] : []));
  return { rows, load: (/** @type {number[]} */ strike) => {
    const gone = new Set(strike.map((k) => rows[k]));
    return new Function(`${lines.filter((_, i) => !gone.has(i)).join('\n')}\nreturn { FACT_LIST, FACTS, QA, factsFor };`)();
  } };
};
const real = loadWith(js(fs.readFileSync(SITE, 'utf8')));
const whole = real.load([]);
const N = real.rows.length;
// what a question answers once some facts are struck: the facts still filed under it, in order
const answer = (q, strike) => whole.FACT_LIST.filter((f, k) => f.q === q && !strike.includes(k)).map((f) => f.text).join(' ').replace(/^Before General Translation he/, 'He');
const strikes = (load) => (/** @type {number[]} */ strike) => {
  const left = (q) => whole.FACT_LIST.some((f, k) => f.q === q && !strike.includes(k));
  const empty = ['before', 'else'].filter((q) => !left(q));
  let m;
  try { m = load(strike); } catch (e) {
    if (empty.length && e instanceof Error && e.message.includes(`no fact is filed under q: '${empty[0]}'`)) return true;
    throw e;
  }
  if (empty.length) throw new Error(`question ${empty[0]} has no fact left, and the build went on`);
  assert.deepEqual(m.FACTS, whole.FACTS.filter((_, k) => !strike.includes(k)), 'the list loses exactly the struck lines');
  assert.deepEqual(m.QA.map(([, a]) => a), [answer('before', strike), answer('else', strike)], 'answers');
  return true;
};
test('striking any subset of the facts shortens only their own answers (all 2^n subsets)', () => {
  assert.equal(N, whole.FACT_LIST.length);
  assert.ok(N >= 5 && N <= 16, `${N} facts`);
  for (let s = 0; s < 1 << N; s++) strikes(real.load)([...Array(N).keys()].filter((k) => s & (1 << k)));
});
const subset = map(array(bool(), { min: N, max: N }), (bs) => bs.flatMap((b, k) => (b ? [k] : [])));
property('striking a generated subset of the facts shortens only their own answers', subset, strikes(real.load));

// ---- repoOf: no link to a repository a visitor cannot open
const IDS = fighters.map((f) => f.id);
const REPOS = [undefined, '', 'https://github.com/Kevin-Liu-01/Atlas', 'https://github.com/Kevin-Liu-01/Kevin-Wiki (private)', 'https://github.com/a/b (fork of c/d)', 'https://github.com/x/y(private)'];
const fighterCase = record({ id: oneOf(pick(IDS), pick(CLOSED), string('abcdefghij-', { min: 1, max: 10 })), repo: oneOf(pick(REPOS), map(string('abc/:.-', { min: 1, max: 20 }), (s) => `https://${s}`)) });
const linksOpenOnly = (repoOfF) => ({ id, repo }) => {
  const f = /** @type {any} */ ({ ...fighters[0], id, repo });
  const got = repoOfF(f);
  const open = !!repo && !CLOSED.includes(id) && !repo.includes('(private)');
  if ((got !== undefined) !== open) throw new Error(`${id} ${repo}: repoOf gives ${got}`);
  if (got !== undefined && (/\s/.test(got) || !repo.startsWith(got))) throw new Error(`${id}: ${got} is not the repo's address`);
  return true;
};
test('every real card links its repository only when a visitor can open it', () => {
  for (const f of fighters) linksOpenOnly(repoOf)({ id: f.id, repo: f.repo });
  assert.ok(fighters.some((f) => repoOf(f)) && fighters.some((f) => !repoOf(f)));
});
property('repoOf links only open repositories, for generated cards', fighterCase, linksOpenOnly(repoOf), { runs: 1000 });

// ---- cardIds: a hand-kept list that names no card stops the build, and says which
const typo = (id) => (d) => {
  const i = d(id.length), how = d(5);
  return how === 0 ? id.slice(0, i) + id.slice(i + 1) : how === 1 ? id.slice(0, i) + 'x' + id.slice(i) : how === 2 ? id.toUpperCase() : how === 3 ? `${id} ` : `${id}s`;
};
const idList = array(oneOf(pick(IDS), (d) => typo(pick(IDS)(d))(d)), { max: 8 });
const checksIds = (cardIdsF) => (ids) => {
  const bad = ids.filter((id) => !IDS.includes(id));
  /** @type {string | null} */
  let threw = null;
  try { assert.equal(cardIdsF(ids, 'test'), ids); } catch (e) { threw = e instanceof Error ? e.message : String(e); }
  if (!bad.length) { if (threw) throw new Error(`${JSON.stringify(ids)} threw: ${threw}`); return true; }
  if (!threw) throw new Error(`${JSON.stringify(ids)} names ${JSON.stringify(bad)}, and cardIds passed it`);
  for (const id of bad) if (!threw.includes(`"${id}"`)) throw new Error(`${threw} does not name "${id}"`);
  return true;
};
property('cardIds stops a list that names no card, and names each such id', idList, checksIds(cardIds), { runs: 1000 });

// ---- mutation controls
test('mutation controls: every records property fails on its planted change', async () => {
  // B70 (6047eee) reverted: /about's second answer by position, not by question
  const src = js(fs.readFileSync(SITE, 'utf8'));
  const byPosition = loadWith(src.replace("factsFor('else').join(' ')", "FACT_LIST.slice(5).map((f) => f.text).join(' ')"));
  assert.notEqual(byPosition.load([]).QA, undefined);
  refuted('striking a generated subset of the facts shortens only their own answers (control: answers by position)', subset, strikes(byPosition.load));
  // B71 (243f448) reverted: a closed repository is linked
  const CARDS = path.join(ROOT, 'src/lib/cards.ts');
  const linksClosed = await mutant(CARDS, ['f.repo && !CLOSED.has(f.id) && ', 'f.repo && ']);
  refuted('repoOf links only open repositories, for generated cards (control: CLOSED ignored)', fighterCase, linksOpenOnly(linksClosed.repoOf), { runs: 1000 });
  // a check that reads only the list's first id
  const firstOnly = await mutant(CARDS, ['const gone = ids.filter((id) => !byId[id]);', 'const gone = ids.slice(0, 1).filter((id) => !byId[id]);']);
  refuted('cardIds stops a list that names no card, and names each such id (control: first id only)', idList, checksIds(firstOnly.cardIds), { runs: 1000 });
});
