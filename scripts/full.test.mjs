// The 3D printing of every card (src/lib/full.ts, scripts/full): node --test scripts/full.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url), module = { exports: /** @type {any} */ ({}) };
vm.runInNewContext(fs.readFileSync(new URL('public/ex/fighters.js', root), 'utf8'), { module, exports: module.exports, globalThis: {} });
const { FULL, NAME, fullOf, withFull, printsJs } = await import('../src/lib/full.ts');
const ids = /** @type {string[]} */ (module.exports.FIGHTERS.map((/** @type {{ id: string }} */ f) => f.id));

test('every card has its foil, its figure and where the figure stands', () => {
  for (const id of ids) {
    const p = /** @type {any} */ (fullOf(id)); assert.ok(p, `${id}: run scripts/full/figures.mjs and art.mjs`);
    for (const u of [p.pop.src, ...p.pop.cuts.map((/** @type {any[]} */ c) => c[1]), p.pop.glow.src, p.pop.glow.cuts[0][1]]) assert.ok(fs.existsSync(new URL(u.slice(3), root)), `${id}: ${u}`);
    const [l, t, r, b] = p.pop.box; assert.ok(l > -0.12 && r < 1.12 && t > 0 && b < 1, `${id} stands on its card: ${p.pop.box}`);
  }
});

test('it comes last, so no card loses the art it opens with', () => {
  const own = [{ label: 'burst', name: 'Art', primary: true }, { label: 'x', name: 'Alt art', pop: {} }];
  assert.deepEqual(withFull('katagami', own)?.map((p) => p.label), ['burst', 'x', FULL]);
  const one = withFull('katagami', undefined); assert.deepEqual(one?.map((p) => p.label), ['own', FULL]); assert.equal(one?.[0]?.primary, true);
  assert.equal(withFull('no-such-card', undefined), undefined);
});

test('the wall gets the same record, once, and its stylesheet only after the page', () => {
  /** @type {any[]} */ const added = [], /** @type {Record<string, () => void>} */ on = {};
  const MEDIA = { media: /** @type {Record<string, any>} */ ({ katagami: { printings: [{ label: 'burst', primary: true }] }, elo: {} }) };
  const g = vm.createContext({ MEDIA, document: { readyState: 'loading', createElement: () => ({}), head: { append: (/** @type {any} */ e) => added.push(e) } }, addEventListener: (/** @type {string} */ k, /** @type {() => void} */ f) => { on[k] = f; }, setTimeout: (/** @type {() => void} */ f) => f() });
  vm.runInContext(printsJs(ids, '/full.css'), g);
  assert.equal(MEDIA.media.katagami.printings.map((/** @type {any} */ p) => p.label).join(), `burst,${FULL}`);
  assert.equal(MEDIA.media.elo.printings.map((/** @type {any} */ p) => p.label).join(), `own,${FULL}`);
  assert.equal(added.length, 0); on.pointerdown?.(); on.load?.(); assert.equal(added.length, 1); assert.equal(added[0].href, '/full.css');
});

test('a translated lens knows its name', () => {
  assert.ok(fs.readFileSync(new URL('src/lib/i18n-room.ts', root), 'utf8').includes(`'${NAME}': l.t('home.art3d')`));
});
