// Card pictures drawn again for this site after the rounds' last pin. scripts/sync.mjs ships these bytes in place of the
// rounds', and scripts/card-art.mjs puts them in without a sync.
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.resolve(import.meta.dirname, '../art'), EX = 'public/ex/';
// Lootbox Simulator (Kevin, 2026-12-24: "fix the presentation of items and the janky appearnce of logo"): two even
// columns of whole item cards, the sphere whole over its name, and the mark as one tile. How to draw it: art/README.md
const LOOT = 'lootbox-simulator';
/** @type {Record<string, string>} each shipped file, with the file under scripts/art that replaces it */
export const OWN = {
  ...Object.fromEntries(['cast.webp', 'pop.webp', 'pop@0.25x.webp', 'pop@0.5x.webp', 'pop@2x.webp', 'loop.jpg', 'loop.mp4'].map((f) => [`${EX}media/${LOOT}/${f}`, `${LOOT}/media/${f}`])),
  [`${EX}design/fxcut/${LOOT}.svg`]: `${LOOT}/media/fxcut.svg`,
  ...Object.fromEntries(['bezel', 'ex', 'solid', 'struck'].map((f) => [`${EX}design/frame-thumbs/${LOOT}.${f}.webp`, `${LOOT}/media/frame.${f}.webp`])),
  [`public/og/${LOOT}.jpg`]: `${LOOT}/media/og.jpg`,
};
export const ownArt = (/** @type {string} */ dest) => fs.readFileSync(path.join(HERE, OWN[dest]));
/** the cards whose effect is masked off a redrawn picture, so their atlas is struck again */
export const REDRAWN = [LOOT];
/** where the new picture's sides cross the frame, in media.gen.js: both sides in one run, since another card can hold
 * one of the numbers
 * @type {[string, string][]} */
export const OWN_EDGES = [['     "left": [\n      [\n       0.1483,\n       0.6854\n      ]\n     ],\n     "right": [\n      [\n       0.1597,\n', '     "left": [\n      [\n       0.1665,\n       0.6854\n      ]\n     ],\n     "right": [\n      [\n       0.1619,\n']];
