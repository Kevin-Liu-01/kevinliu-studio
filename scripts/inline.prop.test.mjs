// The pages' inline scripts under node:vm against a model of the saved state (bug class C6 in docs/bugs.md: B23-B26):
// - Base.astro's BOOT, exhaustively over stored view, stored pause, reduced motion, dark scheme, ?theme= and a storage
//   that throws: the view, theme and pause it sets equal the model's;
// - BOOT, Header.astro's KEYS_AT_PARSE and Base.astro's MODE_SWITCH together, over generated visits (presses on every
//   view switch, back-forward restores after another tab saved a view, presses elsewhere): after every step the view
//   equals the model, the header's keys say it, focus stays on the header's switch, and storage changes only on a press;
// - Release.astro's RELEASE over generated teams and paths in every language: a restore on a touch screen writes the
//   dock's team into the wall's address and reloads, and anywhere else only reloads.
// The scripts are the constants in the .astro frontmatter, evaluated with their imports. Each property has a mutation
// control that must fail.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { KEY, SOUND_WANTED } from '../src/lib/state.mjs';
import { OTHER, CODES, lp } from '../src/i18n/locales.mjs';
import { property, int, bool, pick, oneOf, array, record, map } from './lib/prop.mjs';
import { refuted } from './lib/mutant.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const source = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
/** the value of `const NAME = ...;` (one line) in an .astro file's frontmatter, evaluated with `scope` */
const constOf = (text, name, scope) => {
  const m = new RegExp(`^const ${name} = (.*);$`, 'm').exec(text);
  if (!m) throw new Error(`no const ${name}`);
  return new Function(...Object.keys(scope), `return ${m[1]};`)(...Object.values(scope));
};
const BASE = source('src/layouts/Base.astro'), HEADER = source('src/components/Header.astro'), RELEASE_SRC = source('src/components/Release.astro');
const BOOT = constOf(BASE, 'BOOT', { KEY });
const MODE_SWITCH = constOf(BASE, 'MODE_SWITCH', { KEY });
const KEYS_AT_PARSE = constOf(HEADER, 'KEYS_AT_PARSE', { SOUND_WANTED });
const RELEASE = constOf(RELEASE_SRC, 'RELEASE', { WALL: constOf(RELEASE_SRC, 'WALL', { OTHER }) });

// ---- a page: the elements these scripts touch, a storage that may throw, and the listeners they add
/** @param {Record<string, string>} [attrs] @param {{ seg?: any, top?: number }} [opts] @returns {any} */
function el(attrs = {}, { seg = null, top = 0 } = {}) {
  const e = {
    dataset: { ...attrs }, attrs: {}, style: { props: {}, setProperty(k, v) { this.props[k] = v; } }, top,
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] ?? null; },
    closest(sel) {
      if (sel === '.seg') return seg;
      if (sel === '[data-mode-set],[data-mode-go]') return 'modeSet' in this.dataset || 'modeGo' in this.dataset ? this : null;
      return null;
    },
    getBoundingClientRect() { return { top: this.top, bottom: this.top + 20 }; }, checkVisibility() { return true; },
    focus() { page.focused = this; },
  };
  let page = /** @type {any} */ (null);
  return Object.assign(e, { bind(p) { page = p; return e; } });
}
/** @param {{ mode: string | null, pause: string | null, reduced: boolean, dark: boolean, theme: string | null, saved?: string | null, throws: boolean, path?: string }} c */
function page(c) {
  const store = new Map(Object.entries({ [KEY.mode]: c.mode, [KEY.pause]: c.pause, [KEY.theme]: c.saved ?? null }).filter(([, v]) => v !== null));
  const p = /** @type {any} */ ({ store, writes: 0, focused: null, head: [], on: {}, don: {}, calls: [] });
  const seg = el();
  const header = ['human', 'machine'].map((m) => el({ modeSet: m }, { seg, top: 10 }).bind(p));
  const goes = [el({ modeGo: 'machine' }, { top: 0 }), el({ modeGo: 'human' }, { top: 0 }), el({ modeGo: 'machine' }, { top: 900 }), el({ modeGo: 'human' }, { top: 940 })].map((e) => e.bind(p));
  header.forEach((b, i) => b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'));
  const sound = el(), pause = el();
  const root = el({ mono: '/fonts/katagami-mono-site.woff2?v=1', mode: 'human' });
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { p.writes++; store.set(k, String(v)); } };
  const ctx = {
    document: {
      documentElement: root, head: { append: (x) => p.head.push(x), appendChild: (x) => p.head.push(x) }, body: el(),
      createElement: () => ({}),
      querySelectorAll: (sel) => (sel === '[data-mode-set]' || sel === 'header.top [data-mode-set]' ? header : sel === '.seg' ? [seg] : sel === '[data-mode-set],[data-mode-go]' ? [...header, ...goes] : []),
      querySelector: (sel) => (sel === 'header.top .seg' ? seg : null),
      getElementById: (id) => ({ sound, pause })[id] ?? null,
      addEventListener: (t, f) => { p.don[t] = f; },
    },
    location: { search: c.theme === null ? '' : `?theme=${encodeURIComponent(c.theme)}`, pathname: c.path ?? '/', reload: () => p.calls.push('reload') },
    matchMedia: (q) => ({ matches: q.includes('reduce') ? c.reduced : q.includes('dark') ? c.dark : q.includes('coarse') ? true : false }),
    addEventListener: (t, f) => { p.on[t] = f; }, removeEventListener() {},
    URLSearchParams, innerWidth: 1440, setTimeout: () => 0, clearTimeout() {},
  };
  Object.defineProperty(ctx, 'localStorage', { get() { if (c.throws) throw new Error('SecurityError'); return storage; } });
  // a page's global is also self (the sound expression reads self.matchMedia)
  /** @type {any} */ (ctx).self = ctx;
  Object.assign(p, { ctx: vm.createContext(ctx), root, header, goes, seg, sound, pause });
  return p;
}
const run = (p, src) => vm.runInContext(src, p.ctx);

// ---- BOOT, exhaustively
const BOOT_DOMAIN = [];
for (const mode of [null, 'machine', 'human', 'x']) for (const pause of [null, '1', '0', 'true']) for (const reduced of [false, true]) for (const dark of [false, true])
  for (const theme of [null, 'dark', 'light', '']) for (const saved of [null, 'dark', 'light', 'x']) for (const throws of [false, true]) BOOT_DOMAIN.push({ mode, pause, reduced, dark, theme, saved, throws });
// the model: a saved view, pause and theme count only where storage can be read; ?theme= wins over a saved theme, a
// saved theme (dark or light, nothing else) over the system's; reduced motion pauses regardless
const bootModel = (c) => ({
  mode: !c.throws && c.mode === 'machine' ? 'machine' : 'human',
  theme: c.theme || (!c.throws && (c.saved === 'dark' || c.saved === 'light') ? c.saved : c.dark ? 'dark' : 'light'),
  paused: c.reduced || (!c.throws && c.pause === '1'),
  preload: !c.throws && c.mode === 'machine' ? 1 : 0,
});
const bootMatches = (boot) => (c) => {
  const p = page(c);
  run(p, boot);
  const got = { mode: p.root.dataset.mode, theme: p.root.dataset.theme, paused: 'paused' in p.root.dataset, preload: p.head.length };
  assert.deepEqual(got, bootModel(c), JSON.stringify(c));
  return true;
};
test('BOOT sets the view, theme and pause the saved state and the system ask for, in all 2048 cases', () => {
  assert.equal(BOOT_DOMAIN.length, 2048);
  for (const c of BOOT_DOMAIN) bootMatches(BOOT)(c);
});

// ---- a visit: BOOT, the keys at parse, the switch script, then generated events
const visit = record({
  mode: pick([null, 'machine', 'human']), pause: pick([null, '1']), reduced: bool(), dark: bool(), theme: pick([null, 'dark']), throws: bool(),
  events: array(oneOf(
    record({ type: pick(['press']), at: int(0, 5) }),
    record({ type: pick(['restore']), persisted: bool(), other: pick([null, 'machine', 'human']) }),
    record({ type: pick(['elsewhere']) }),
  ), { max: 12 }),
});
const visitMatches = (sw) => (v) => {
  const p = page(v);
  run(p, BOOT); run(p, KEYS_AT_PARSE); run(p, sw);
  let view = bootModel(v).mode, saved = v.throws ? null : v.mode, writes = 0;
  const check = (step) => {
    const at = `${step} (${JSON.stringify(v).slice(0, 300)})`;
    assert.equal(p.root.dataset.mode, view, `view after ${at}`);
    p.header.forEach((b) => assert.equal(b.getAttribute('aria-pressed'), String(b.dataset.modeSet === view), `header key ${b.dataset.modeSet} after ${at}`));
    assert.equal(p.seg.style.props['--i'], view === 'machine' ? 1 : 0, `switch thumb after ${at}`);
    assert.equal(p.writes, writes, `storage writes after ${at}`);
    if (!v.throws) assert.equal(p.store.get(KEY.mode) ?? null, saved, `saved view after ${at}`);
  };
  check('load');
  assert.equal(p.pause.getAttribute('aria-pressed'), String(bootModel(v).paused), 'pause key at parse');
  v.events.forEach((e, i) => {
    if (e.type === 'press') {
      const b = [...p.header, ...p.goes][e.at];
      p.focused = null;
      p.don.click({ target: b });
      view = b.dataset.modeSet ?? b.dataset.modeGo;
      if (!v.throws) { saved = view; writes++; }
      check(`press ${i} on ${b.dataset.modeSet ? 'header' : 'go'} ${view}`);
      if (p.focused !== p.header.find((h) => h.dataset.modeSet === view)) throw new Error(`press ${i}: focus left the header's ${view} switch`);
    } else if (e.type === 'restore') {
      // another tab saved a view while this page sat in the back-forward cache
      if (e.other && !v.throws) { p.store.set(KEY.mode, e.other); saved = e.other; }
      p.on.pageshow({ persisted: e.persisted });
      if (e.persisted) view = !v.throws && saved === 'machine' ? 'machine' : 'human';
      check(`restore ${i}${e.persisted ? '' : ' (not from the cache)'}`);
    } else {
      p.don.click({ target: el() });
      check(`press ${i} elsewhere`);
    }
  });
  return true;
};
property('the view, its keys, focus and the saved view follow the model over generated visits', visit, visitMatches(MODE_SWITCH));

// ---- RELEASE: a back-forward restore on a touch screen
const ID = pick(['katagami', 'mailroom', 'elo', 'jarhead', 'loop', 'atlas']);
const releaseCase = record({
  table: oneOf(map(pick([null]), () => null), record({ you: array(ID, { max: 3 }), rival: array(ID, { max: 3 }), seed: int(0, 99) })),
  code: pick(CODES), p: pick(['/', '/cards', '/about', '/battle', '/battle/classic', '/cards/elo']), persisted: bool(),
});
const releases = (src) => ({ table, code, p: route, persisted }) => {
  const pathname = lp(code, route);
  const pg = page({ mode: null, pause: null, reduced: false, dark: false, theme: null, throws: false, path: pathname });
  const replaced = [];
  Object.assign(pg.ctx, { HTMLCanvasElement: function () {}, history: { state: null, replaceState: (s, t, u) => replaced.push(u) } });
  pg.ctx.HTMLCanvasElement.prototype = { getContext() { return null; } };
  pg.ctx.self = pg.ctx;
  if (table) pg.ctx.__table = table;
  run(pg, src);
  pg.on.pageshow({ persisted });
  const wall = route === '/';
  const want = !persisted ? [] : wall && table && table.you.length ? [`${pathname}#you=${table.you.join(',')}&rival=${table.rival.join(',')}&seed=${table.seed}`] : [];
  assert.deepEqual(replaced, want, `${pathname} ${JSON.stringify(table)}`);
  assert.deepEqual(pg.calls, persisted ? ['reload'] : [], pathname);
  return true;
};
property('a restore writes the team into the wall\'s address in every language, and reloads', releaseCase, releases(RELEASE));

test('mutation controls: every inline-script property fails on its planted change', () => {
  const swap = (src, from, to) => { assert.equal(src.split(from).length, 2, from); return src.replace(from, to); };
  // the boot before this change: one try around the saved pause and reduced motion, so a storage that throws drops
  // the reduced-motion pause
  // (the redesign's BOOT keeps its prerender re-read, so its pause line also clears a stale pause)
  const oneTry = swap(BOOT, "var p=matchMedia('(prefers-reduced-motion: reduce)').matches;try{p=p||localStorage.getItem(\"ill-pause\")==='1'}catch(e){}if(p)d.dataset.paused='';else delete d.dataset.paused", "try{if(localStorage.getItem(\"ill-pause\")==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.paused=''}catch(e){}");
  assert.throws(() => { for (const c of BOOT_DOMAIN) bootMatches(oneTry)(c); }, /"throws":true/);
  // B26 (3b99726) reverted: a restored page keeps the view it was left in
  refuted('the view follows the model over generated visits (control: restore ignored)', visit, visitMatches(swap(MODE_SWITCH, 'if(!e.persisted)return;var m=', 'return;var m=')));
  // the press writes the view before it shows it, and shows the other one
  refuted('the view follows the model over generated visits (control: header keys not updated)', visit, visitMatches(swap(MODE_SWITCH, "x.setAttribute('aria-pressed',String(x.dataset.modeSet===m))", '0')));
  // the wall test reads English only
  refuted('a restore writes the team into the wall\'s address (control: English wall only)', releaseCase, releases(swap(RELEASE, `${OTHER.join('|')}`, 'xx')));
});
