// /about's spread (views/About.astro): Kevin's words, then each year's divider and cards, in one grid of 2, 4 or 6
// columns (site.css .sp). Every cell is a card's size or a whole number of them, and the browser places them in order
// (CSS grid's sparse auto-placement), so a cell too big for the room left in a row would leave a hole in the spread.
// This picks, at build and for each column count, each year's divider width, whether its first card prints at twice the
// size, and how many of its next cards do too, so that the spread has no hole and its last row ends full where it can.
// The simulation below is the placement the browser does; site.css reads the spans as --c<n> and --r<n>.
import { nth } from './checked.ts';
export const COLS = [2, 4, 6] as const;
export type Cols = (typeof COLS)[number];
export type Span = [cols: number, rows: number];
// Kevin's words: the first two rows of the spread on a wide screen, both card rows on a tablet, one row (its own height)
// on a phone
const WORDS: Record<Cols, Span> = { 2: [2, 1], 4: [4, 2], 6: [3, 2] };

type Item = { kind: 'words' | 'year' | 'card'; span: Span };

/** Where the browser puts each item (row, column), and how many cells the spread leaves empty. */
export function place(cols: number, items: Span[]) {
  const rows: boolean[][] = [];
  const free = (r: number, c: number) => !(rows[r]?.[c]);
  const take = (r: number, c: number) => { (rows[r] ??= Array(cols).fill(false))[c] = true; };
  let cr = 0, cc = 0;
  const at: [number, number][] = [];
  for (const [w0, h] of items) {
    const w = Math.min(w0, cols);
    for (let r = cr, c = cc; ; c++) {
      if (c + w > cols) { r++; c = 0; }
      let fits = true;
      for (let y = r; y < r + h && fits; y++) for (let x = c; x < c + w && fits; x++) fits = free(y, x);
      if (!fits) continue;
      for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) take(y, x);
      at.push([r, c]); cr = r; cc = c;
      break;
    }
  }
  const holes = rows.reduce((n, row) => n + Array.from({ length: cols }, (_, x) => !row?.[x]).filter(Boolean).length, 0);
  return { at, holes, rows: rows.length };
}

type Year = { cards: number };
type Choice = { lead: boolean; more: number; width: number };

/** The spans of every item for one column count: the words, then per year its divider and its cards. */
function spansFor(cols: Cols, years: Year[], pick: Choice[]): Item[] {
  const out: Item[] = [{ kind: 'words', span: WORDS[cols] }];
  years.forEach((y, i) => {
    const p = nth(pick, i, 'year choice');
    out.push({ kind: 'year', span: [p.width, 1] });
    for (let j = 0; j < y.cards; j++) {
      const big = (j === 0 && p.lead) || (j > 0 && j <= p.more);
      out.push({ kind: 'card', span: big ? [2, 2] : [1, 1] });
    }
  });
  return out;
}

/**
 * The spread's spans for each column count: index 0 is the words, then each year's divider and cards in order.
 * A choice costs a hole far more than anything else; then a year's first card printed small, then each extra card
 * printed large, then a divider wider than one card.
 */
export function layout(years: Year[]): Record<Cols, Span[]> {
  const out = {} as Record<Cols, Span[]>;
  for (const cols of COLS) {
    const opts: Choice[][] = years.map((y) => {
      const o: Choice[] = [];
      for (const lead of [true, false]) for (let more = 0; more <= Math.min(2, y.cards - 1); more++) for (let width = 1; width <= Math.min(3, cols); width++) {
        if (!lead && more) continue;
        o.push({ lead, more, width });
      }
      return o;
    });
    // every combination of the years' choices, cheapest first wins
    let picks: Choice[][] = [[]];
    for (const o of opts) picks = picks.flatMap((p) => o.map((c) => [...p, c]));
    let cost = Infinity, items: Item[] = [];
    for (const pick of picks) {
      const its = spansFor(cols, years, pick);
      const c = place(cols, its.map((x) => x.span)).holes * 1000 + pick.reduce((n, p) => n + (p.lead ? 0 : 20) + p.more * 5 + (p.width - 1) * 2, 0);
      if (c < cost) { cost = c; items = its; }
    }
    out[cols] = items.map((x) => x.span);
  }
  return out;
}

/** The style that hands an item's spans to site.css (.sp > *: grid-column and grid-row per column count); a span of one
 * cell is site.css's default and is left out, which keeps the page inside its budget. */
export const spanStyle = (s: Record<Cols, Span>) => COLS.flatMap((c) => [s[c][0] > 1 ? `--c${c}:${s[c][0]}` : '', s[c][1] > 1 ? `--r${c}:${s[c][1]}` : '']).filter(Boolean).join(';');

/** A print's drawn width for the browser's pick from its picture ladders, from its column spans (site.css breakpoints). */
export const sizesOf = (s: Record<Cols, Span>) =>
  `(max-width: 639px) ${Math.round((s[2][0] * 100) / 2 - 3)}vw, (max-width: 1099px) ${Math.round((s[4][0] * 100) / 4 - 2)}vw, ${Math.round((s[6][0] * 100) / 6 - 1)}vw`;
