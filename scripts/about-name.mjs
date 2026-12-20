// The pictures /about's name is cut from (About.astro, src/lib/name.ts): each word's strip of the cards' posters, one
// column a card, the cards in the order of their first commit, so the name reads from Kevin's first project at the K
// to his newest at the u. Each column is a slice of its card's poster at the poster's own scale, taken a third of the
// way across, clear of the burst at its centre. Written into public/share/ at three heights with a record of the order
// they were cut in (about-name.json); src/lib/name.ts refuses a build whose cards no longer match it. Checked in, like
// the Arena share image's ground, so a deploy on Linux never re-encodes them; run it again when a card is added or a
// poster changes:
//   node scripts/about-name.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
import NAME from '../src/lib/name.gen.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/share');
/** the strips' heights, in pixels: a phone's name at 2x and 3x, a laptop's at 2x, a wide screen's at 2x */
export const HEIGHTS = [240, 480, 800];
const AT = 1 / 3;

// the cards as the site reads them (src/lib/cards.ts runs the same file in its own sandbox)
const module = { exports: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'public/ex/fighters.js'), 'utf8'), { module, exports: module.exports, globalThis: {}, console });
const FIGHTERS = module.exports.FIGHTERS ?? Object.values(module.exports).find(Array.isArray);
// a card's first commit date, from its pace receipt (src/lib/timeline.ts spanOf); a card without one sits at its year
const first = (f) => /(\d{4}-\d\d-\d\d) to \d{4}-\d\d-\d\d/.exec(String(f.facts?.pace?.receipt ?? ''))?.[1] ?? `${f.year}-01-01`;
export const order = FIGHTERS.map((f, i) => ({ id: f.id, at: first(f), i })).sort((a, b) => a.at.localeCompare(b.at) || a.i - b.i).map((x) => x.id);
// the words' share of the cards, by their width: "Kevin" takes the older 20 of 31
const total = NAME.words.reduce((s, w) => s + w.w, 0);
const firstWord = Math.round((order.length * (NAME.words[0]?.w ?? 0)) / total);
const split = [order.slice(0, firstWord), order.slice(firstWord)];

async function strip(ids, w, H) {
  const W = Math.round((H * w) / NAME.h);
  const cols = ids.length;
  const parts = await Promise.all(ids.map(async (id, k) => {
    const x0 = Math.round((k * W) / cols), x1 = Math.round(((k + 1) * W) / cols);
    const src = sharp(path.join(ROOT, 'public/ex/posters', `${id}.webp`));
    const { width = 1, height = 1 } = await src.metadata();
    const pw = Math.max(x1 - x0, Math.round((width * H) / height));
    const left = Math.round((pw - (x1 - x0)) * AT);
    const input = await src.resize(pw, H, { fit: 'fill' }).extract({ left, top: 0, width: x1 - x0, height: H }).toBuffer();
    return { input, left: x0, top: 0 };
  }));
  return sharp({ create: { width: W, height: H, channels: 3, background: '#808080' } }).composite(parts).avif({ quality: 52, effort: 6 }).toBuffer();
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  fs.mkdirSync(OUT, { recursive: true });
  const files = {};
  for (const [i, word] of NAME.words.entries()) {
    const ids = split[i] ?? [];
    for (const H of HEIGHTS) {
      const name = `about-${word.text.toLowerCase()}-${H}.avif`;
      const buf = await strip(ids, word.w, H);
      fs.writeFileSync(path.join(OUT, name), buf);
      files[name] = buf.length;
    }
  }
  const record = { order, split: split.map((s) => s.length), heights: HEIGHTS, at: AT };
  fs.writeFileSync(path.join(OUT, 'about-name.json'), `${JSON.stringify(record, null, 1)}\n`);
  console.log('about-name:', record.split, files);
}
