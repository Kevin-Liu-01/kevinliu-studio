// No card's effect is sliced by the 66-unit clip at its side: node --test scripts/card-art.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { FITTED, fitMarks } from './lib/fx-fit.mjs';
import { OWN, OWN_EDGES, REDRAWN, ownArt } from './lib/own-art.mjs';

const root = new URL('../', import.meta.url);

test('every sliced mark ships moved, in the wall copy and in each cut', () => {
  const cuts = readdirSync(new URL('public/ex/design/fxcut/', root)).filter((f) => FITTED.includes(f.replace(/(@[\w-]+)?\.svg$/, '')));
  const files = [...FITTED.map((id) => `public/ex/fx/${id}/fx.svg`), ...cuts.map((f) => `public/ex/design/fxcut/${f}`)];
  assert.ok(files.length > FITTED.length * 2);
  // the fit only touches a mark that still stands where the rounds drew it
  for (const file of files) {
    const svg = readFileSync(new URL(file, root), 'utf8');
    assert.equal(fitMarks(file, svg), svg, file);
  }
});

test('the fit moves the heart whole and leaves other files alone', () => {
  const heart = '<rect x="1016.86" y="337.43" width="7.5" height="7.5"/><rect x="667.57" y="161.71" width="7.5" height="7.5"/>';
  assert.equal(fitMarks('public/ex/design/fxcut/agent-pets@world.svg', heart), heart.replace('1016.86', '995.86'));
  assert.equal(fitMarks('public/ex/design/fxcut/elo.svg', heart), heart);
});

test('the baked atlas a card at rest shows is struck from the svg it ships', () => {
  const read = (/** @type {string} */ f) => readFileSync(new URL(`public/ex/${f}`, root)), sha1 = (/** @type {Buffer} */ b) => createHash('sha1').update(b).digest('hex').slice(0, 12);
  const { fx } = JSON.parse(read('design/bake/rims.json').toString());
  for (const id of [...FITTED, ...REDRAWN]) {
    const c = fx.cards[id], [file, v] = c.atlas.src.split('?v=');
    assert.equal(c.file, sha1(read(`design/fxcut/${id}.svg`)), `${id}: run node scripts/card-art.mjs`);
    assert.equal(v, sha1(read(file)), id);
  }
});

test('a picture drawn again for this site is the one that ships', () => {
  for (const dest of Object.keys(OWN)) assert.ok(readFileSync(new URL(dest, root)).equals(ownArt(dest)), `${dest}: run node scripts/card-art.mjs`);
  const media = readFileSync(new URL('public/ex/media.gen.js', root), 'utf8');
  for (const [, now] of OWN_EDGES) assert.equal(media.split(now).length, 2, 'media.gen.js: run node scripts/card-art.mjs');
});
