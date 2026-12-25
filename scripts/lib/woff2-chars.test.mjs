import test from 'node:test';
import assert from 'node:assert/strict';
import { charsOf } from './woff2-chars.mjs';

test('charsOf reads what PP Mori holds, and only that', () => {
  for (const w of ['regular', 'semibold']) {
    const have = charsOf(new URL(`../../public/fonts/mori-${w}-site.woff2`, import.meta.url).pathname);
    for (const c of 'Aaz09 Íéñçãßœ’') assert(have.has(c), `${w} holds ${c}`);
    for (const c of '作품Ж') assert(!have.has(c), `${w} does not hold ${c}`);
  }
});
