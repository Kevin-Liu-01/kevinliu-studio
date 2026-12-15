// The sync's import check (scripts/lib/imports.mjs) and the battle rules (scripts/lib/battle-files.mjs): every shipped
// script's relative imports resolve to a shipped file, at today's pins and at battle 613e63644, whose shared/engines.js
// imports vendor/engine-v2.js for v=2 replay links.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { relativeImports, unshippedImports, isShippedScript } from './imports.mjs';
import { battleCode, battleVendor } from './battle-files.mjs';
import { roundsAt } from './rounds-at.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const LOCK = JSON.parse(fs.readFileSync(path.join(ROOT, 'sync.lock.json'), 'utf8'));
const SHIPPED = new Set(Object.values(LOCK.stages).flatMap((s) => Object.keys(s.list)));
// the battle commit the next PIN.battle is checked against before it moves
const NEXT = process.env.BATTLE_NEXT ?? '613e63644';
const next = roundsAt(NEXT);
// the rounds at NEXT, for the tests that skip without them
const rounds = () => { if (!next) throw new Error(`${NEXT} is not at hand`); return next; };

test('relativeImports reads static, re-exported, dynamic and minified imports, and only literal relative ones', () => {
  const src = [
    "import { a } from './a.js';",
    "import '../side.js';",
    'import*as k from"./chunks/chunk-X1.js";export{b as c}from"./b.js";',
    "const v1 = () => import('../vendor/engine-v1.js'), v2 = () => import( \"../vendor/engine-v2.js\" );",
    "import sound from '../../sound/sound.js';",
    'import(`./chunks/${id}.js`); import x from "three"; import y from "/abs.js"; const s = "import me";',
  ].join('\n');
  assert.deepEqual(relativeImports(src).sort(), ['../../sound/sound.js', '../side.js', '../vendor/engine-v1.js', '../vendor/engine-v2.js', './a.js', './b.js', './chunks/chunk-X1.js'].sort());
});

test('unshippedImports names an import whose file no rule ships, resolved against the importer', () => {
  const scripts = new Map([['public/battle/shared/engines.js', "import('../vendor/engine-v1.js'); import('../vendor/engine-v2.js'); import { r } from './rules.js';"]]);
  const shipped = new Set(['public/battle/shared/engines.js', 'public/battle/shared/rules.js', 'public/battle/vendor/engine-v1.js']);
  assert.deepEqual(unshippedImports(scripts, shipped), ['public/battle/shared/engines.js: imports ../vendor/engine-v2.js, which no rule ships (public/battle/vendor/engine-v2.js)']);
  shipped.add('public/battle/vendor/engine-v2.js');
  assert.deepEqual(unshippedImports(scripts, shipped), []);
});

test('at today\'s pins every shipped script\'s relative imports are shipped (the sync\'s new check passes on the lock)', () => {
  const scripts = new Map([...SHIPPED].filter(isShippedScript).map((d) => [d, fs.readFileSync(path.join(ROOT, d), 'utf8')]));
  assert.ok(scripts.size > 50, `only ${scripts.size} shipped scripts`);
  assert.deepEqual(unshippedImports(scripts, SHIPPED), []);
});

test('the battle rules ship every frozen engine and nothing else from vendor/ root', () => {
  for (const f of ['vendor/engine-v1.js', 'vendor/engine-v2.js', 'vendor/engine-v10.js', 'vendor/broadcast/kit.js', 'vendor/broadcast/chunks/elo-C3VRCFRW.js', 'vendor/fonts/katagami-mono.woff2', 'vendor/cards/art.js']) assert.ok(battleVendor(f), f);
  for (const f of ['vendor/engine.js', 'vendor/play.js', 'vendor/director.js', 'vendor/engine-v2.js.map', 'vendor/broadcast/NOTES.md', 'vendor/engine-vx.js']) assert.ok(!battleVendor(f), f);
  for (const f of ['shared/engines.js', 'shared/forms-v2.js', 'mat/board.js', 'arena/arena.css']) assert.ok(battleCode(f), f);
  for (const f of ['tools/chunk-map.mjs', 'shared/sub/x.js', 'mat/index.html']) assert.ok(!battleCode(f), f);
});

// The battle stage's code at NEXT, picked by the same rules the sync uses, beside today's other stages (the sound player
// battle.js imports is the sound stage's); read from the rounds' git objects, nothing exported
function battleAt(vendor) {
  const listing = rounds().ls('r4/play');
  const picked = listing.filter((f) => battleCode(f) || vendor(f));
  const shipped = new Set([...[...SHIPPED].filter((d) => !d.startsWith('public/battle/')), ...picked.map((f) => `public/battle/${f}`)]);
  const js = picked.filter((f) => /\.m?js$/.test(f));
  const texts = rounds().read(js.map((f) => `r4/play/${f}`));
  const scripts = new Map(js.map((f, i) => [`public/battle/${f}`, texts[i].toString('utf8')]));
  return { shipped, scripts };
}

test(`battle ${NEXT}: every relative import of the shipped battle code is shipped, engine-v2.js included`, { skip: !next && `the rounds' checkout or ${NEXT} is not at hand` }, () => {
  const { shipped, scripts } = battleAt(battleVendor);
  assert.ok(shipped.has('public/battle/vendor/engine-v2.js'), 'engine-v2.js ships');
  assert.ok(shipped.has('public/battle/vendor/engine-v1.js'), 'engine-v1.js ships');
  assert.ok(relativeImports(scripts.get('public/battle/shared/engines.js') ?? '').includes('../vendor/engine-v2.js'), 'shared/engines.js imports engine-v2.js at this commit');
  assert.deepEqual(unshippedImports(scripts, shipped), []);
});

test(`mutation control: at battle ${NEXT} the 12-11 rule (engine-v1.js only) fails the import check on engine-v2.js`, { skip: !next && `the rounds' checkout or ${NEXT} is not at hand` }, () => {
  const old = (f) => /^vendor\/((cards|broadcast|fonts)\/|engine-v1\.js$)/.test(f) && !/\.md$/.test(f);
  const { shipped, scripts } = battleAt(old);
  assert.deepEqual(unshippedImports(scripts, shipped), ['public/battle/shared/engines.js: imports ../vendor/engine-v2.js, which no rule ships (public/battle/vendor/engine-v2.js)']);
});
