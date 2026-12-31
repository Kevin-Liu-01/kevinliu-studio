// The site's header stands above the 3D battle and has a .plate of its own, the highlight behind its keys
// (styles/frame.css, scripts/frame.js). The battle's name plates must not style it or hide it: when they did, the page
// laid out wider than a phone for a frame and Chrome dropped the change from the page before.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (/** @type {string} */ f) => readFileSync(new URL(`../src/duel/${f}`, import.meta.url), 'utf8');

test('the battle styles only its own plates', () => {
  const css = read('duel.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const loose = [...css.matchAll(/(?:^|[{},])\s*(\.plate(?!\.(?:rival|player))[^{},]*)/g)].map((m) => m[1]);
  assert.deepEqual(loose, [], 'write :where(.duel) .plate');
});

test('the battle hides only its own plates', () => {
  assert.doesNotMatch(read('hud.js'), /querySelectorAll\('\.plate/);
});
