// The lens's record (the rounds' markup.js sheet, public/ex) prints whole on this site: no class in it is one the site's
// own styles hide in the Human view. The Machine view hides every .mx outside Machine mode (src/styles/machine.css), and
// the record's move rows printed their numbers in a .mx (12-20), which the site hid while the round showed them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('no class in a lens record is one the Human view hides', () => {
  const hidden = [...read('src/styles/machine.css').matchAll(/:root:not\(\[data-mode='machine'\]\)\s+\.([\w-]+)\s*\{\s*display:\s*none/g)].map((m) => m[1]);
  assert.ok(hidden.includes('mx'), 'machine.css still hides .mx in the Human view (else this test reads the wrong rule)');
  const ctx = vm.createContext({});
  for (const f of ['fighters.js', 'markup.js']) vm.runInContext(read(`public/ex/${f}`), ctx);
  const used = new Set();
  for (const f of ctx.FIGHTERS) for (const m of String(ctx.MARKUP.sheet(f, undefined, { stills: true })).matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) used.add(c);
  assert.deepEqual(hidden.filter((c) => used.has(c)), []);
});
