// The wall's lens: every move row knows the move it plays, and no commit is printed or linked (Kevin 12-23).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { plain } from '../src/lib/receipt.mjs';

const read = (/** @type {string} */ path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('a receipt drops the commit and keeps the repository and the lines', () => {
  assert.equal(plain('claude-of-tanks@ccb2041c4:docs/HOW-IT-WORKS.md:257-262; README.md:155-157'), 'claude-of-tanks:docs/HOW-IT-WORKS.md:257-262; README.md:155-157');
  assert.equal(plain('npm @types/node'), 'npm @types/node');
});

test("a card's record carries its moves' previews and no commit", () => {
  const prints = { a: [['/still.webp', 'sabot'], null] };
  const row = (/** @type {number} */ i) => `<details class="mv" data-disc="Game"><summary><span class="mvt"><img src="design/move-thumbs/a.${i}.webp" alt=""></span><b>Move</b></summary><p class="mvf">It moves.</p><code>a@ccb2041c4:x.md:1</code></details>`;
  const MARKUP = { sheet: () => row(0) + row(1), icon: () => '<svg></svg>', esc: (/** @type {string} */ s) => s.replace(/"/g, '&quot;') };
  const wall = read('src/scripts/wall.js');
  const install = wall.slice(wall.indexOf('function installMovePrints'), wall.indexOf('if (globalThis.MARKUP)'));
  vm.runInNewContext(`${install}installMovePrints();`, { MARKUP, plain, document: { getElementById: () => ({ textContent: JSON.stringify(prints) }) } });
  const fighter = { id: 'a', moves: [{ discipline: 'Game', power: 94, hits: null }, { discipline: 'Game', power: 0 }] };
  const [first = '', second = ''] = /** @type {any} */ (MARKUP).sheet(fighter).split('</details>');
  assert.match(first, /data-project="a" data-move="\{&quot;id&quot;:&quot;sabot&quot;,&quot;power&quot;:94/);
  assert.match(first, /<\/summary><span class="mvp"><img src="\/still\.webp"/);
  assert.match(second, /<span class="mvt"><svg><\/svg><\/span>/);
  assert.doesNotMatch(second, /data-move|mvp/);
  assert.doesNotMatch(first + second, /ccb2041c4/);
});

test('no page source links a commit', () => {
  for (const path of ['public/ex/markup.js', 'src/views/Card.astro']) assert.ok(!read(path).includes('/commit/'), path);
});
