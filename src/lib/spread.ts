// /about's spread (views/About.astro): Kevin's words and his own card first, then the collection he made, newest year
// first, in one grid of 2, 4 or 7 columns (site.css .sp). The words and his card are placed by site.css at the head of
// the grid (HEAD below); every card after them is one cell or two by two, and the browser places them in order (CSS
// grid's sparse auto-placement), so a large card with too little room left in a row would leave a hole in the spread.
// This picks, at build, which year's first card prints large and how many of the cards after it do too, so that the
// spread has no hole at any column count and its last row ends full. The simulation below is the placement the
// browser does; site.css reads the spans as --c<n> and --r<n>.
import { nth } from './checked.ts';
export const COLS = [2, 4, 7] as const;
export type Cols = (typeof COLS)[number];
export type Span = [cols: number, rows: number];

// The cells site.css gives the head (the words' two parts and Kevin's card, placed by line), as [row, column]: on a
// phone the heading and lede take the first row, the card the next two, the rest of the words the fourth, all full
// width; on a tablet the words take the left half of the first two rows and the card the right; on a wide screen the
// words take the first three columns and the card the next two, leaving the last two columns of those rows to the
// collection's first card
const HEAD: Record<Cols, { rows: number; cols: number }> = { 2: { rows: 4, cols: 2 }, 4: { rows: 2, cols: 4 }, 7: { rows: 2, cols: 5 } };

/** Where the browser puts each item (row, column), and how many cells the spread leaves empty. */
export function place(cols: Cols, items: Span[]) {
  const rows: boolean[][] = [];
  const free = (r: number, c: number) => !(rows[r]?.[c]);
  const take = (r: number, c: number) => { (rows[r] ??= Array(cols).fill(false))[c] = true; };
  for (let r = 0; r < HEAD[cols].rows; r++) for (let c = 0; c < HEAD[cols].cols; c++) take(r, c);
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
type Choice = { lead: boolean; more: number };

/** The spans of every card for one column count, year by year. */
function spansFor(years: Year[], pick: Choice[]): Span[] {
  return years.flatMap((y, i) => {
    const p = nth(pick, i, 'year choice');
    return Array.from({ length: y.cards }, (_, j): Span => ((j === 0 && p.lead) || (j > 0 && j <= p.more) ? [2, 2] : [1, 1]));
  });
}

/**
 * The cards' spans for each column count, in the spread's order. One choice holds at every column count, so a card is
 * framed (large) or a print (small) at every width. A hole at any count costs far more than anything else; then the
 * newest year's first card printed small (it leads the collection beside Kevin's card), then an older year's, then each
 * extra card printed large. At 7 columns the head leaves 26 + 3 x (large cards) + 10 cells, a whole number of rows only
 * for two large cards, so the spread has two: the collection's first two.
 */
export function layout(years: Year[]): Record<Cols, Span[]> {
  const opts: Choice[][] = years.map((y) => {
    const o: Choice[] = [{ lead: false, more: 0 }];
    for (let more = 0; more <= Math.min(2, y.cards - 1); more++) o.push({ lead: true, more });
    return o;
  });
  let picks: Choice[][] = [[]];
  for (const o of opts) picks = picks.flatMap((p) => o.map((c) => [...p, c]));
  let cost = Infinity, best: Span[] = [];
  for (const pick of picks) {
    const spans = spansFor(years, pick);
    const c = COLS.reduce((n, cols) => n + place(cols, spans).holes * 1000, 0) + pick.reduce((n, p, i) => n + (p.lead ? 0 : i === 0 ? 60 : 20) + p.more * 5, 0);
    if (c < cost) { cost = c; best = spans; }
  }
  return Object.fromEntries(COLS.map((c) => [c, best])) as Record<Cols, Span[]>;
}

/** The style that hands a card's spans to site.css (.sp-cards > li: grid-column and grid-row per column count); a span
 * of one cell is site.css's default and is left out, which keeps the page inside its budget. */
export const spanStyle = (s: Record<Cols, Span>) => COLS.flatMap((c) => [s[c][0] > 1 ? `--c${c}:${s[c][0]}` : '', s[c][1] > 1 ? `--r${c}:${s[c][1]}` : '']).filter(Boolean).join(';');

// A column's drawn width at each of site.css's breakpoints, as the browser can read it in sizes: the page's side
// padding (--sg) and gap (--gap) at those widths are 10 px each on a phone, 1.4vw and 10 px on a tablet, 1.4vw and
// 1vw on a wide screen
const COL_W: [media: string, cw: string, gap: string][] = [
  ['(max-width: 639px)', '(100vw - 30px) / 2', '10px'],
  ['(max-width: 1199px)', '(97.2vw - 30px) / 4', '10px'],
  ['', '91.2vw / 7', '1vw'],
];
// A phone draws at three device pixels to the CSS pixel; its pictures are fetched for two (Kevin's phone budget, 12-09),
// so its sizes are two thirds of the drawn width there
const DPR_CAP = '(min-resolution: 2.5dppx)';
/** A drawn width per breakpoint for a cell `span` columns wide, times k, as [media, length] pairs (markup.js sizesOf
 * takes this shape for a card's pictures), capped at two device pixels on a phone. */
export function widthsOf(s: Record<Cols, Span>, k = 1): [string | null, string][] {
  return COL_W.flatMap(([m, cw, gap], i): [string | null, string][] => {
    const n = s[nth(COLS, i, 'spread cols')][0];
    const len = `${n} * (${cw}) + ${n - 1} * ${gap}`;
    const scaled = k === 1 ? len : `${k} * (${len})`;
    const cap: [string, string] = [m ? `${m} and ${DPR_CAP}` : DPR_CAP, `(${scaled}) * 2 / 3`];
    return m ? (i === 0 ? [cap, [m, scaled]] : [[m, scaled]]) : [[null, scaled]];
  });
}
/** The same as a sizes attribute. */
export const sizesOf = (s: Record<Cols, Span>, k = 1) => widthsOf(s, k).map(([m, l]) => `${m ? m + ' ' : ''}calc(${l})`).join(', ');
