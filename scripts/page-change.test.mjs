// One header on every page, and the way into and out of the battle (docs/battle.md, Header and page changes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = (path) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
// both battles, the 3D one and the pixel one, stand in BattleFrame.astro
const battle = src('components/BattleFrame.astro'), modes = src('components/BattleModes.astro'), base = src('layouts/Base.astro'), header = src('components/Header.astro'), frame = src('styles/frame.css');

test('the battle and every other page print the same header in the same styles', () => {
  for (const page of [battle, base]) assert.match(page, /<Header\s/);
  assert.ok(header.includes("import '../styles/frame.css'"));
  for (const file of ['components/BattleFrame.astro', 'components/BattlePage.astro', 'duel/Duel.astro']) assert.ok(!/<header[^>]*class="[^"]*\b(top|rail)\b/.test(src(file)), `${file} draws no header of its own`);
  for (const file of ['components/BattlePage.astro', 'duel/Duel.astro']) assert.match(src(file), /<BattleFrame\s/);
  for (const id of ['arena', 'mat', 'classic']) assert.match(modes, new RegExp(`id: '${id}'.*art: (M\\.icon|'<svg)`), `${id} keeps its sign`);
  assert.match(frame, /header\.top\.site \{ view-transition-name: frame; \}/);
  assert.match(frame, /::view-transition-group\(frame\)[^{]*\{ animation: none; \}/);
});

test('the header can paint its icons before the rest of either page arrives', () => {
  for (const [page, sprite] of [[base, 'sprite'], [battle, 'classic ? battleSprite : headerSprite']]) {
    const beforeHeader = page.slice(page.indexOf('<body>'), page.indexOf('<Header '));
    assert.ok(beforeHeader.includes(`set:html={${sprite}}`), `${sprite} must be available at header paint`);
  }
});

test('the table rises on the way in, unless motion is paused or reduced', async () => {
  const script = battle.match(/<script is:inline>([\s\S]*?pagereveal[\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);
  const reveal = (paused, search = '', from = 'https://a.b/cards') => {
    let on;
    vm.runInNewContext(script, {
      window: {}, location: { search },
      document: { referrer: from, documentElement: { hasAttribute: (name) => paused && name === 'data-paused' } },
      addEventListener: (type, fn) => { if (type === 'pagereveal') on = fn; },
    });
    on({}); // a page with no transition, such as a first visit
    const seen = { types: new Set(), skipped: false };
    on({ viewTransition: { ready: Promise.reject(new Error('skipped')), finished: Promise.resolve(), types: seen.types, skipTransition() { seen.skipped = true; } } });
    return seen;
  };
  const plain = reveal(false);
  assert.deepEqual([[...plain.types], plain.skipped], [['to-battle'], false]);
  for (const still of [reveal(true), reveal(false, '?reduced')]) assert.deepEqual([still.types.size, still.skipped], [0, true]);
  for (const from of ['https://a.b/battle', 'https://a.b/fr/battle/classic#seed=1']) assert.deepEqual([...reveal(false, '', from).types], ['swap-battle'], 'one battle fades into another');
  await new Promise(setImmediate); // the rejected promise above is held, so nothing is reported
});

test('the page change moves only transform and opacity, and both directions are styled', () => {
  for (const type of ['to-battle', 'from-battle']) assert.ok(frame.includes(`html:active-view-transition-type(${type}) {`), type);
  assert.ok(frame.includes('html:active-view-transition-type(swap-battle)::view-transition-old(root) {'));
  assert.ok(base.includes("vt.types.add('from-battle')"));
  const styles = frame + src('styles/cardpage.css');
  const names = new Set([...styles.matchAll(/animation: (kl-[^;]+);/g)].flatMap((m) => m[1].match(/kl-[\w-]+/g) ?? []));
  assert.ok(names.size >= 6);
  for (const name of names) {
    const body = styles.match(new RegExp(`@keyframes ${name} \\{(.*)\\}`))?.[1];
    assert.ok(body, name);
    for (const [, property] of body.matchAll(/([\w-]+):/g)) assert.ok(['transform', 'opacity', 'translate'].includes(property), `${name} moves ${property}`);
  }
});
