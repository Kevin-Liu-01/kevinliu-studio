// The lens's frame row and its status line name each frame (the rounds' design/frame-names.gen.js), and a translated
// home renames them through en/ui.json frameName (src/lib/i18n-room.ts galleryShim). Every name the round prints has a
// key, and every language has every key of the room's interface: the header, the dock, the lens and the frames.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ui = (code) => JSON.parse(read(`src/i18n/${code}/ui.json`));
const EN = ui('en');
const CODES = fs.readdirSync(new URL('../src/i18n/', import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'en').map((d) => d.name);

test('every frame name the round prints has a key in en/ui.json frameName', () => {
  const ctx = vm.createContext({});
  vm.runInContext(read('public/ex/design/frame-names.gen.js'), ctx);
  const names = new Set(Object.values(ctx.FRAMENAMES).flatMap((fs) => fs.map((f) => String(f[1]))));
  const keyed = new Set(Object.values(EN.frameName));
  assert.deepEqual([...names].filter((n) => !keyed.has(n)), []);
});

test('every language has every key of the header, the room and the frames', () => {
  assert.ok(CODES.length >= 7, CODES.join());
  for (const code of CODES) {
    const t = ui(code);
    for (const sec of ['frame', 'home', 'frameName']) {
      const missing = Object.keys(EN[sec]).filter((k) => typeof t[sec]?.[k] !== 'string' || !t[sec][k].trim());
      assert.deepEqual(missing, [], `${code} ${sec}`);
    }
  }
});
