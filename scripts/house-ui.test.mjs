// No browser default controls (Kevin, 2026-12-24: "NO DEFAULT UI!"): node --test scripts/house-ui.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve(import.meta.dirname, '../src');
const files = fs.readdirSync(src, { recursive: true }).map(String).filter((f) => /\.(astro|js|ts|mjs)$/.test(f)).map((f) => ({ f, text: fs.readFileSync(path.join(src, f), 'utf8') }));

test('no native picker, film bar or bare slider is printed', () => {
  assert.ok(files.length > 50);
  for (const { f, text } of files) {
    assert.ok(!/<select[\s>]|createElement\(['"]select/.test(text), `${f}: a native select`);
    for (const [tag] of text.matchAll(/<(?:video|audio)\b[^>]*>/g)) assert.ok(!/\scontrols\b/.test(tag), `${f}: the browser's film controls`);
    for (const [tag] of text.matchAll(/<input\b[^>]*type="range"[^>]*>/g)) assert.ok(/class="slider"/.test(tag), `${f}: a slider without the house style`);
  }
});

test('the wall and both battles show titles in the house tooltip', () => {
  for (const f of ['scripts/wall.js', 'battle/main.js', 'duel/main.js']) assert.match(files.find((x) => x.f === f)?.text ?? '', /installTips\(\)/);
});

test('card faces and move icons keep the pointer when a tooltip is available', () => {
  for (const dir of ['styles', 'battle']) {
    for (const file of fs.readdirSync(path.join(src, dir)).filter((f) => f.endsWith('.css'))) {
      const css = fs.readFileSync(path.join(src, dir, file), 'utf8');
      assert.doesNotMatch(css, /cursor\s*:\s*help\b/i, file);
    }
  }
});
