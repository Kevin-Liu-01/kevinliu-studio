// The card room's label rewrite (src/lib/relabel.mjs) is a fixed point in every language: the translated home's shim
// rewrites labels as gallery.js writes them and then sees its own writes, so tr(tr(s)) must be null or tr(s). The
// functions run here from their source text in an empty context, as galleryShim inlines them. Labels are generated
// from the rules themselves (roster titles, numbers, lists of 1 to 5 cards, announcements of 1 to 3 lines), and the
// translations are read from src/i18n/<gt>/ui.json with English where a string is missing, as the build does.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { LOCALES, OTHER, localeOf } from '../src/i18n/locales.mjs';
import { rulesOf, splitter, tr } from '../src/lib/relabel.mjs';
import { property, array, int, pick, map, record } from './lib/prop.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const ui = (/** @type {string} */ gt) => JSON.parse(fs.readFileSync(path.join(ROOT, `src/i18n/${gt}/ui.json`), 'utf8'));
const EN = ui('en');
const get = (/** @type {any} */ tree, /** @type {string} */ key) => key.split('.').reduce((o, k) => o?.[k], tree);
const marks = (/** @type {string} */ s) => [...s.matchAll(/\{\w+\}|\]\([^)]*\)/g)].map((m) => m[0]).sort().join('|');
/** the language's t(), falling back to English as src/i18n/index.ts merge() does */
function tOf(/** @type {string} */ code) {
  const tree = code === 'en' ? EN : ui(localeOf(code).gt);
  return (/** @type {string} */ key, /** @type {Record<string, string>} */ vars = {}) => {
    const en = get(EN, key), s = get(tree, key);
    const use = typeof s === 'string' && s.trim() && marks(s) === marks(en) ? s : en;
    return use.replace(/\{(\w+)\}/g, (/** @type {string} */ m, /** @type {string} */ k) => (k in vars ? vars[k] : m));
  };
}

// the functions as the shim gets them: their source, evaluated with nothing around it
const ctx = vm.createContext({ Intl });
const shimTr = vm.runInContext(`(${tr.toString()})`, ctx), shimSplitter = vm.runInContext(`(${splitter.toString()})`, ctx);

const TITLES = (() => {
  const module = { exports: {} }, g = /** @type {any} */ ({});
  g.globalThis = g;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public/ex/fighters.js'), 'utf8'), { module, exports: module.exports, globalThis: g, console });
  const out = /** @type {any} */ (Object.keys(module.exports).length ? module.exports : g);
  return /** @type {string[]} */ (out.FIGHTERS.map((/** @type {{ title: string }} */ f) => f.title));
})();
// gallery.js joins a list as English does here: "a", "a and b", "a, b and c"
const english = (/** @type {string[]} */ xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs.join(''));
const ENGLISH_RULES = rulesOf(tOf('en'));

// one English label: a rule's pattern with each group filled (a list where its output says $L, a number, or a title)
const label = map(record({ rule: int(0, ENGLISH_RULES.length - 1), titles: array(pick(TITLES), { min: 1, max: 5 }), n: array(int(0, 99), { min: 4, max: 4 }), one: pick(TITLES) }), ({ rule, titles, n, one }) => {
  const [re, out] = ENGLISH_RULES[rule] ?? ['', ''];
  let k = 0;
  return re.slice(1, -1).replace(/\((?:\.\+|\\d\+)\)/g, (g) => {
    k++;
    return g === '(\\d+)' ? String(n[k - 1]) : out.includes(`$L${k}`) ? english(titles) : one;
  });
});
const announcement = map(array(label, { min: 1, max: 3 }), (ls) => ls.join('. '));

for (const code of OTHER) {
  const lang = localeOf(code).lang, F = new Intl.ListFormat(lang, { type: 'conjunction' }), SEP = shimSplitter(F);
  const R = rulesOf(tOf(code)).map(([re, out]) => [new RegExp(re), out]);
  const t = (/** @type {string} */ s) => shimTr(s, R, F, SEP);
  // the shim's said(): each ". " line on its own
  const said = (/** @type {string} */ s) => s.split('. ').map((p) => t(p) ?? p).join('. ');

  property(`${code}: every generated label translates, and translating it again changes nothing`, label, (s) => {
    const once = t(s);
    assert.notEqual(once, null, `no rule for "${s}"`);
    const twice = t(String(once));
    assert.ok(twice === null || twice === once, `"${s}" -> "${once}" -> "${twice}"`);
  }, { runs: 2000 });

  property(`${code}: an announcement of several lines settles in one pass`, announcement, (s) => {
    const once = said(s);
    assert.equal(said(once), once);
  }, { runs: 500 });
}

test('no card title holds a join of any language, ". ", or a rule\'s own words', () => {
  for (const { lang } of LOCALES) {
    const sep = splitter(new Intl.ListFormat(lang, { type: 'conjunction' }));
    for (const title of TITLES) { assert.equal(title.split(sep).length, 1, `${lang}: ${title}`); assert.ok(!title.includes('. '), title); }
  }
});

test('es: the Rival line that froze the tab is a fixed point (0d3af36)', () => {
  const F = new Intl.ListFormat('es', { type: 'conjunction' }), SEP = splitter(F);
  const R = rulesOf(tOf('es')).map(([re, out]) => /** @type {[RegExp, string]} */ ([new RegExp(re), out]));
  const once = tr('Rival: Loop, Mailroom and bday.land', R, F, SEP);
  assert.equal(once, 'Rival: Loop, Mailroom y bday.land');
  assert.equal(tr(String(once), R, F, SEP), once);
  // the old split on ", " and " and " only gave "Rival: Loop y Mailroom y bday.land" here
  assert.equal(tr(String(once), R, F, /, | and /), 'Rival: Loop y Mailroom y bday.land');
});

test('the splitter keeps the longest join first and escapes what a join holds', () => {
  assert.equal(splitter(null).source, ' and |, ');
  assert.deepEqual('A、B和C'.split(splitter(new Intl.ListFormat('zh-Hans', { type: 'conjunction' }))), ['A', 'B', 'C']);
  assert.deepEqual('A, B 및 C'.split(splitter(new Intl.ListFormat('ko', { type: 'conjunction' }))), ['A', 'B', 'C']);
});

test('es: the redesign\'s toast lines, Swap In rows and over-budget key reach their translations (fix 1, correctness-1-4)', () => {
  const F = new Intl.ListFormat('es', { type: 'conjunction' }), SEP = splitter(F), t = tOf('es');
  const R = rulesOf(t).map(([re, out]) => /** @type {[RegExp, string]} */ ([new RegExp(re), out]));
  const go = (/** @type {string} */ s) => tr(s, R, F, SEP);
  assert.equal(go('Play'), t('home.play'));
  assert.equal(go('Undo'), t('home.undo'));
  assert.equal(go('Katagami joined your team'), t('home.joinedTeam', { title: 'Katagami' }));
  assert.equal(go('Loop, Mailroom and Elo joined your team'), t('home.joinedTeam', { title: 'Loop, Mailroom y Elo' }));
  assert.equal(go('Katagami, 5 of 7 inks'), `Katagami, ${t('home.gauge', { n: '5', budget: '7' })}`);
  // round 5: the over-budget key says Over Budget, and a waiting Play says Pick 2
  assert.equal(go('Add To Team, Over Budget'), t('home.addOver'));
  assert.equal(go('Play, Pick 2'), `${t('home.play')}, ${t('home.nLeft', { n: '2' })}`);
  assert.equal(go('Katagami joined your team, Elo left, 5 of 7 inks'), `${t('home.leftTeam', { title: 'Elo' })}. ${t('home.joined', { title: 'Katagami', n: '5', budget: '7' })}`);
  for (const s of ['Katagami joined your team', 'Loop, Mailroom and Elo joined your team', 'Katagami, 5 of 7 inks']) { const once = go(s); const twice = go(String(once)); assert.ok(twice === null || twice === once, s); }
});
