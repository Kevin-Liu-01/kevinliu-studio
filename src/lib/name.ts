// /about's two halves (About.astro), from the cards' own records (Kevin 12-20: "i like B and A is a nice one to show
// below as like stats"):
//   - the name: "Kevin" and "Liu" in the site's face (name.gen.mjs), each word cut from its strip of the cards' posters
//     (scripts/about-name.mjs), one column a card in the order of their first commit;
//   - the record: the cards' counts, and each card's run from its first commit to its last on the site's ruler
//     (timeline.ts), in its card's colour, thicker the more commits it made on an active day.
import fs from 'node:fs';
import path from 'node:path';
import NAME from './name.gen.mjs';
import STARS from './stars.gen.mjs';
import { fighters, hueOf, type Fighter } from './cards';
import { spanOf, xOf } from './timeline';
import { versioned } from './assets';
import { LAUNCHES } from './launches';

const RECORD = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/share/about-name.json'), 'utf8')) as { order: string[]; split: number[]; heights: number[] };
/** a card's commits, as its pace receipt counts them ("18504 commits over 96 distinct commit dates, ...") */
export const commitsOf = (f: Fighter) => Number(/^(\d+) commits? over/.exec(String(f.facts?.pace?.receipt ?? ''))?.[1] ?? 0);

const order = fighters.map((f, i) => ({ f, at: spanOf(f).from, i })).sort((a, b) => a.at.localeCompare(b.at) || a.i - b.i).map((x) => x.f);
if (order.map((f) => f.id).join() !== RECORD.order.join()) throw new Error('about: the name\'s strips were cut for another set of cards or another order; run node scripts/about-name.mjs');

/** the name's words, each with its cards (oldest first), its outline as a mask and its strip's sources */
export const words = (() => {
  let from = 0;
  return NAME.words.map((w, i) => {
    const cards = order.slice(from, (from += RECORD.split[i] ?? 0));
    // the outline is in thousandths of an em: WebKit draws nothing from a mask whose viewBox is under a unit tall
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${Math.round(w.w * 1000)} ${Math.round(NAME.h * 1000)}'><path d='${w.d}'/></svg>`;
    const stem = `/share/about-${w.text.toLowerCase()}`;
    return {
      ...w,
      cards,
      mask: `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}")`,
      srcset: RECORD.heights.map((H) => `${versioned(`${stem}-${H}.avif`)} ${Math.round((H * w.w) / NAME.h)}w`).join(', '),
      src: versioned(`${stem}-480.avif`),
    };
  });
})();
export const nameH = NAME.h;
/** both words and the space between them, in em: the name's width on one line */
export const nameW = NAME.words.reduce((s, w) => s + w.w, 0) + NAME.gap;
export const nameGap = NAME.gap;

/** the counts: cards, commits, GitHub stars (the build's, made live on the page) and launch films */
export const totals = {
  cards: fighters.length,
  commits: fighters.reduce((s, f) => s + commitsOf(f), 0),
  stars: Object.values(STARS.stars).reduce((s, [n]) => s + n, 0),
  films: LAUNCHES.length,
};
export const starsBake = Object.fromEntries(Object.entries(STARS.stars).map(([id, [n]]) => [id, n]));

/** each card's run on the ruler, packed into the fewest lanes that never touch, oldest first, and its thickness: its
 * commits per active day on a log scale, 0.4 to 1 */
export const runs = (() => {
  const ends: number[] = [];
  const pace = (f: Fighter) => Number(f.facts?.pace?.value ?? 0) || 0;
  const top = Math.log10(1 + Math.max(...fighters.map(pace)));
  return order.map((f) => {
    const s = spanOf(f), x0 = xOf(s.from), x1 = Math.max(xOf(s.to), x0 + 0.004);
    let lane = ends.findIndex((e) => e + 0.004 <= x0);
    if (lane < 0) { lane = ends.length; ends.push(x1); } else ends[lane] = x1;
    return { f, x0, x1, lane, a: 0.4 + (0.6 * Math.log10(1 + pace(f))) / top, e: hueOf(f).energy ?? '#c9c2b8' };
  });
})();
export const runLanes = Math.max(1, ...runs.map((r) => r.lane + 1));
