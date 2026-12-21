// The battle page's rewrite (src/lib/battle.ts) at today's pin and at battle 613e63644, whose head adds an inline preload
// script (a chunk map and each layout's code) and 13 <link rel="modulepreload">. The head's scripts run here in a small
// DOM stand-in at the site's addresses (/battle, /battle/arena, /es/battle/arena, with <base href="/battle/<mode>/"> as
// BattlePage.astro writes it), and every address they would preload must be a file the battle ships.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { roundsAt } from './lib/rounds-at.mjs';
import { battleCode, battleVendor } from './lib/battle-files.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
process.chdir(ROOT);
const B = await import('../src/lib/battle.ts');
const NEXT = process.env.BATTLE_NEXT ?? '613e63644';
const next = roundsAt(NEXT);
const SKIP = !next && `the rounds' checkout or ${NEXT} is not at hand`;
// the rounds at NEXT, for the tests that skip without them
const rounds = () => { if (!next) throw new Error(`${NEXT} is not at hand`); return next; };
/** @type {readonly ['mat', 'arena']} */
const MODES = ['mat', 'arena'];

// the head's inline scripts, run as a browser runs them at `url` under the route's <base>; returns what they add
function headAt(head, url) {
  const u = new URL(url, 'https://kevinliu.studio');
  const mode = /\/arena$/.test(u.pathname) ? 'arena' : 'mat';
  const base = `https://kevinliu.studio/battle/${mode}/`;
  const added = [];
  const el = () => ({ dataset: {}, style: { removeProperty() {} }, _href: '', get href() { return this._href; }, set href(v) { this._href = new URL(v, base).pathname; }, setAttribute(k, v) { this[k] = v; } });
  const document = { documentElement: el(), head: { append: (...els) => added.push(...els) }, createElement: el, fonts: { load: () => Promise.resolve() } };
  const ctx = vm.createContext({ document, location: { href: u.href, pathname: u.pathname, hash: u.hash }, matchMedia: () => ({ matches: false }), URL, Promise, setTimeout: () => 0, decodeURIComponent });
  ctx.window = ctx;
  for (const m of head.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(m[1], ctx);
  const of = (rel) => added.filter((e) => e.rel === rel).map((e) => e.href);
  return { modulepreload: of('modulepreload'), preload: of('preload'), stylesheet: of('stylesheet') };
}
const staticPreloads = (head) => [...head.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => m[1]);
const v = (f) => `${f}?v=test`;

// ---------- today's pin ----------
test('today\'s battle page: no round-relative address is left, and the mode reads /battle/arena', () => {
  const { head, body } = B.battlePage;
  assert.ok(!head.includes('../../../') && !body.includes('../../../'), 'a ../../../ address is left');
  assert.ok(!head.includes('/\\/arena\\//.test(location.pathname)'), 'a mode test still needs a trailing slash');
  assert.deepEqual(headAt(head, '/battle/arena').stylesheet, ['/battle/arena/arena.css']);
  assert.deepEqual(headAt(head, '/es/battle/arena').stylesheet, ['/battle/arena/arena.css']);
  assert.deepEqual(headAt(head, '/battle').stylesheet, ['/battle/mat/mat.css']);
  assert.deepEqual(headAt(head, '/battle#mode=arena').stylesheet, ['/battle/arena/arena.css']);
});

test('today\'s battle page: every preload the head and the site add names a shipped file', () => {
  const exists = (f) => fs.existsSync(path.join(ROOT, 'public', f));
  assert.deepEqual(B.missingPreloads(B.battlePage.head, exists), []);
  for (const mode of MODES) {
    const site = B.modulePreloads(mode);
    // the page and the site together preload the whole graph (from battle-026's 0f8fdc91 the page names it all itself,
    // and the site adds none)
    const read = (f) => fs.readFileSync(path.join(ROOT, 'public/battle', f), 'utf8');
    const graph = [...new Set([...B.graphOf(read, 'shared/battle.js'), ...B.graphOf(read, `${mode}/board.js`)])].filter((f) => f !== 'shared/battle.js');
    const page = B.pagePreloads(B.battlePage.head, mode);
    assert.deepEqual(graph.map((f) => `/battle/${f}`).filter((f) => !page.has(f) && !site.includes(f)), [], `${mode}: a module of the graph is preloaded by neither the page nor the site`);
    for (const f of site) assert.ok(exists(f), f);
    for (const f of headAt(B.battlePage.head, mode === 'arena' ? '/battle/arena' : '/battle').modulepreload) assert.ok(exists(f), f);
  }
});

// ---------- battle NEXT ----------
const at613 = () => {
  const next = rounds();
  const src = next.text('r4/play/mat/index.html');
  const page = B.splitBattlePage(src, v);
  const files = new Set(next.ls('r4/play').filter((f) => battleCode(f) || battleVendor(f)));
  const exists = (f) => f.startsWith('/battle/') && files.has(f.slice('/battle/'.length));
  const read = (f) => next.text(`r4/play/${f}`);
  return { src, page, files, exists, read };
};

test(`battle ${NEXT}: the page splits, and its head carries the preload script and 13 module preloads`, { skip: SKIP }, () => {
  const { src, page } = at613();
  assert.ok(src.includes('chunk-map:begin'), `${NEXT}'s page has no preload script`);
  const s = B.preloadScript(page.head);
  assert.ok(s, 'preload script read');
  assert.deepEqual(s.code.mat, ['board', 'specials']);
  assert.ok(Object.keys(s.chunks).length >= 19, 'the chunk map holds every fielded card');
  assert.equal(staticPreloads(page.head).length, 13);
  assert.ok(!page.head.includes('../../../') && !page.body.includes('../../../'), 'a ../../../ address is left');
  assert.ok(!page.head.includes('/\\/arena\\//.test(location.pathname)'), 'a mode test still needs a trailing slash');
  assert.equal(page.head.split('/\\/arena(\\/|$)/.test(location.pathname)').length - 1, 2, 'both head scripts read the mode at /battle/arena');
});

test(`battle ${NEXT}: the static module preloads are battle.js at the address the body loads it, and its import graph at plain addresses`, { skip: SKIP }, () => {
  const { page, exists, read } = at613();
  const links = staticPreloads(page.head);
  assert.equal(links[0], '/battle/shared/battle.js?v=test');
  assert.ok(page.body.includes('<script type="module" src="/battle/shared/battle.js?v=test">'), 'the body loads battle.js at the preloaded address');
  for (const href of links.slice(1)) assert.match(href, /^\/battle\/shared\/[\w-]+\.js$/);
  const graph = [...B.graphOf(read, 'shared/battle.js')].map((f) => `/battle/${f}`).sort();
  assert.deepEqual(links.map((h) => h.replace(/\?.*$/, '')).sort(), graph, 'the page preloads exactly battle.js\'s static import graph');
  for (const href of links) assert.ok(exists(href.replace(/\?.*$/, '')), href);
});

test(`battle ${NEXT}: the preload script asks for each route's own layout code, sheet and hand chunks, all shipped`, { skip: SKIP }, () => {
  const { page, exists } = at613();
  const s = B.preloadScript(page.head);
  assert.ok(s, 'preload script read');
  /** @type {[string, 'mat' | 'arena', string[]][]} */
  const cases = [
    ['/battle', 'mat', []],
    ['/battle/arena', 'arena', []],
    ['/es/battle/arena', 'arena', []],
    ['/fr/battle', 'mat', []],
    ['/battle#team=katagami,elo,relay&rival=loop,jarhead,cotfly&mode=arena', 'arena', ['katagami', 'elo', 'relay', 'loop', 'jarhead', 'cotfly']],
    ['/battle/arena#team=claude-of-tanks%2Cglyphfield&rival=princeton-td&mode=mat', 'mat', ['claude-of-tanks', 'glyphfield', 'princeton-td']],
  ];
  for (const [url, mode, hand] of cases) {
    const got = headAt(page.head, url);
    const other = mode === 'mat' ? 'arena' : 'mat';
    assert.deepEqual(got.preload, [`/battle/${mode}/${mode}.css`], `${url}: the layout sheet`);
    assert.deepEqual(got.stylesheet, [`/battle/${mode}/${mode}.css`], `${url}: the stylesheet script agrees on the mode`);
    const code = s.code[mode].map((f) => `/battle/${mode}/${f}.js`);
    assert.deepEqual(got.modulepreload.slice(0, code.length), code, `${url}: the layout's code first`);
    assert.ok(!got.modulepreload.some((f) => f.startsWith(`/battle/${other}/`)), `${url}: nothing of the other layout`);
    const chunks = [...new Set(['', ...hand].flatMap((id) => s.chunks[id]).map((f) => `/battle/vendor/broadcast/${f}`))];
    assert.deepEqual(got.modulepreload.slice(code.length).sort(), chunks.sort(), `${url}: the hand's chunks under /battle/vendor/broadcast/`);
    for (const f of [...got.modulepreload, ...got.preload]) assert.ok(exists(f), `${url}: ${f} is not shipped`);
  }
  assert.deepEqual(B.missingPreloads(page.head, exists), [], 'every chunk in the map and both layouts\' code and sheets ship');
});

test(`battle ${NEXT}: the site's own preloads add only what the page does not name`, { skip: SKIP }, () => {
  const { page, read, exists } = at613();
  for (const mode of MODES) {
    const site = B.sitePreloads(page.head, mode, read), own = B.pagePreloads(page.head, mode);
    for (const f of site) { assert.ok(!own.has(f), `${mode}: ${f} twice`); assert.ok(exists(f), f); }
    const graph = new Set([...B.graphOf(read, 'shared/battle.js'), ...B.graphOf(read, `${mode}/board.js`)].map((f) => `/battle/${f}`));
    for (const f of graph) assert.ok(own.has(f) || site.includes(f), `${mode}: ${f} is preloaded by neither`);
  }
  assert.deepEqual(B.sitePreloads(page.head, 'mat', read), [], 'the Mat page names its whole graph itself');
});

test(`mutation control: at battle ${NEXT}, without the mode fix /battle/arena preloads the Mat's code, and a missing chunk is caught`, { skip: SKIP }, () => {
  const { page, exists } = at613();
  const unfixed = page.head.split('/\\/arena(\\/|$)/.test(location.pathname)').join('/\\/arena\\//.test(location.pathname)');
  const got = headAt(unfixed, '/battle/arena');
  assert.ok(got.modulepreload.includes('/battle/mat/board.js') && got.preload.includes('/battle/mat/mat.css'), 'the unfixed script reads /battle/arena as the Mat');
  const chunk = B.preloadTargets(page.head).find((f) => f.includes('/chunks/'));
  assert.deepEqual(B.missingPreloads(page.head, (f) => f !== chunk && exists(f)), [chunk]);
});

test('a changed preload script or an unreadable modulepreload stops the split', { skip: SKIP }, () => {
  const { src } = at613();
  assert.throws(() => B.splitBattlePage(src.replace("'../vendor/broadcast/' + f", "'../kit/' + f"), v), /preload script no longer builds/);
  assert.throws(() => B.splitBattlePage(src.replace('/* chunk-map:end */', ''), v), /changed shape/);
  assert.throws(() => B.splitBattlePage(src.replace('<link rel="modulepreload" href="../shared/fx.js">', '<link href="../shared/fx.js" rel="modulepreload">'), v), /13 modulepreloads, 12 written/);
  assert.throws(() => B.splitBattlePage(src.split('/\\/arena\\//.test(location.pathname)').join('/arena/.test(location.pathname)'), v), /at least once/);
});
