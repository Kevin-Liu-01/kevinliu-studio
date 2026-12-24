// The films page's records and files agree: node --test scripts/films.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const text = fs.readFileSync(new URL('src/lib/launches.ts', root), 'utf8');
const films = [...text.matchAll(/\{ id: '([\w-]+)'.*\}/g)].map(([line, id]) => ({ id, credits: line.includes('credits: true') }));

test('every film ships its encode, poster and still, and no file is left over', () => {
  const want = films.flatMap(({ id, credits }) => [`${id}.mp4`, `${id}.jpg`, `${id}.s.webp`, ...(credits ? [`${id}.txt`] : [])]);
  assert.equal(new Set(want).size, want.length);
  assert.deepEqual(fs.readdirSync(new URL('public/launches/', root)).filter((f) => !f.startsWith('.')).sort(), want.sort());
});

test('the C cut leads the Series A reel (Kevin, 2026-12-24)', () => {
  assert.match(text, /title: 'films\.seriesA', films: \[\s*(?:\/\/.*\s*)*\{ id: 'gt-series-a',/);
});
