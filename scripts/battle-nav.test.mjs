import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const nav = readFileSync(new URL('../src/components/BattleNav.astro', import.meta.url), 'utf8');
const script = nav.match(/<script is:inline>([\s\S]+)<\/script>/)?.[1] ?? '';
assert.ok(script);

async function reveal(names, search = '') {
  const attrs = new Set(names);
  const frames = new Map();
  const effects = ['battle-nav', 'battle-tools', 'kl-mark', 'other'].map((name) => ({
    pseudoElement: '::view-transition-group(' + name + ')',
    getKeyframes: () => [
      { width: name === 'battle-tools' ? '72px' : '224px', height: '44px', transform: 'translateX(60px)' },
      { width: '112px', height: '48px', transform: 'translateX(100px)' },
    ],
    setKeyframes: (value) => frames.set(name, value),
  }));
  let onReveal;
  vm.runInNewContext(script, {
    location: { search },
    document: {
      documentElement: {
        hasAttribute: (name) => attrs.has(name),
        setAttribute: (name) => attrs.add(name),
        removeAttribute: (name) => attrs.delete(name),
      },
      getAnimations: () => [{}, { effect: { pseudoElement: effects[0].pseudoElement } }, ...effects.map(effect => ({ effect }))],
    },
    addEventListener: (type, fn) => { if (type === 'pagereveal') onReveal = fn; },
  });
  const finish = Promise.withResolvers();
  let skipped = false;
  onReveal({});
  onReveal({ viewTransition: {
    ready: Promise.resolve(),
    finished: finish.promise,
    skipTransition() { skipped = true; },
  } });
  await Promise.resolve();
  return { attrs, frames, skipped, finish };
}

test('both header groups stay centred while expanding or shrinking, even if the transition is interrupted', async () => {
  const { attrs, frames, skipped, finish } = await reveal(['data-battle-nav']);
  assert.equal(skipped, false);
  assert.deepEqual([...frames.keys()], ['battle-nav', 'battle-tools']);
  for (const [name, dx] of [['battle-nav', 56], ['battle-tools', -20]]) {
    const [start, end] = frames.get(name);
    assert.equal(start.transform, 'translateX(60px) translate(' + dx + 'px,-2px)');
    assert.equal(start.clipPath, 'inset(2px ' + -dx + 'px round 40px)');
    assert.equal(end.transform, 'translateX(100px)');
    assert.equal(end.clipPath, 'inset(0px 0px round 40px)');
    assert.ok(!('width' in start || 'height' in start));
  }
  assert.ok(attrs.has('data-nav-flow') && attrs.has('data-tools-flow'));
  finish.reject(new Error('interrupted'));
  await Promise.resolve();
  assert.deepEqual([...attrs], ['data-battle-nav']);
});

test('ordinary navigation stays native and motion overrides skip the transition', async () => {
  for (const { names, search, expected } of [
    { names: [], search: '', expected: false },
    { names: ['data-battle-nav', 'data-paused'], search: '', expected: true },
    { names: ['data-battle-nav'], search: '?reduced', expected: true },
  ]) {
    const { frames, skipped, finish } = await reveal(names, search);
    assert.equal(skipped, expected);
    assert.equal(frames.size, 0);
    finish.resolve(undefined);
  }
});
