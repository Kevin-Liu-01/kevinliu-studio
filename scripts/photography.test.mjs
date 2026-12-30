// Every photograph on /photography has its files, every file has its photograph, and nothing names a person.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PHOTOS, ROOMS, OPENING, EDGES, photoSrc } from '../src/lib/photography.ts';

const pub = new URL('../public', import.meta.url).pathname;

test('photographs and files agree', () => {
  const want = new Set(PHOTOS.flatMap((p) => EDGES.map((e) => photoSrc(p, e).slice('/photography/'.length))));
  const have = fs.readdirSync(`${pub}/photography`).filter((f) => !f.startsWith('me-') && !f.startsWith('.'));
  assert.deepEqual(have.filter((f) => !want.has(f)), [], 'files no wall shows');
  assert.deepEqual([...want].filter((f) => !have.includes(f)), [], 'photographs without a file');
});

test('a frame hangs once, is numbered in order and has its own alt', () => {
  assert.equal(new Set(PHOTOS.map((p) => p.frame)).size, PHOTOS.length);
  assert.deepEqual(PHOTOS.map((p) => p.n), PHOTOS.map((_, i) => i + 1));
  assert.equal(new Set(PHOTOS.map((p) => p.alt)).size, PHOTOS.length);
  assert.equal(ROOMS.length, 5);
  assert.equal(OPENING.length, 4);
});

test('a file is a frame number, or a work from the class under its title, never a person’s name', () => {
  for (const p of PHOTOS) assert.match(p.frame, p.title === null ? /^\d{4}$/ : /^vis210-[a-z-]+$/);
});
