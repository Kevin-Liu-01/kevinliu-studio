// The wall opens with an empty dock (Kevin, 2026-12-22): node --test scripts/home-dock.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const home = readFileSync(new URL('../src/views/Home.astro', import.meta.url), 'utf8');

test('the page prints no team for gallery.js to adopt', () => {
  assert.ok(home.includes('M.dock([], [], fighters, rules, env)'));
  assert.ok(!home.includes('name="team"'));
});

test('a tab lets go of the old default team and keeps every other', () => {
  const script = home.match(/const DROP_DEFAULT = `([^`]+)`/)?.[1];
  assert.ok(script);
  const after = (saved) => {
    const store = new Map(saved === null ? [] : [['kl:team', saved]]);
    vm.runInNewContext(script, { sessionStorage: { getItem: (k) => store.get(k) ?? null, removeItem: (k) => store.delete(k) } });
    return store.get('kl:team') ?? null;
  };
  const you = ['claude-of-tanks', 'sandbox-arena', 'agent-pets'];
  assert.equal(after(JSON.stringify({ you, rival: ['bday-land', 'atlas', 'katagami'], seed: 30, packs: 0 })), null);
  for (const kept of [
    { you, rival: [], seed: 4711, packs: 0 }, // the same three, picked by hand
    { you: ['claude-of-tanks', 'sandbox-arena'], rival: [], seed: 30, packs: 0 }, // the default, changed
    { you: ['elo'], rival: [], seed: 9, packs: 2 },
    { you: [], rival: [], seed: 30, packs: 0 },
  ].map((o) => JSON.stringify(o))) assert.equal(after(kept), kept);
  assert.equal(after(null), null);
  assert.equal(after('not json'), 'not json');
});
