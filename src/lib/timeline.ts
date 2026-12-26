// The record of making (redesign A, 12-11, after direction B's studio): each card is a span from its first to its last
// commit date, the dates its pace fact already records in its receipt ("N commits over D distinct commit dates, FROM to
// TO"); a card without that range sits across its year. The ruler is not even: Kevin made one project before 2025 and
// most in 2026, so each year's share is fixed here and printed on the ruler, never guessed. Card pages print one span on
// the ruler; /cards prints them all, packed into the fewest lanes that never overlap.
import { fighters, type Fighter } from './cards';

const RANGE = /(\d{4}-\d\d-\d\d) to (\d{4}-\d\d-\d\d)/;
export type Span = { from: string; to: string; days: number; hand: boolean };
export function spanOf(f: Fighter): Span {
  const r = String((f.facts as Record<string, { receipt?: string }> | undefined)?.pace?.receipt ?? '');
  const m = r.match(RANGE);
  const from = m?.[1] ?? `${f.year}-01-01`;
  const to = m?.[2] ?? `${f.year}-12-31`;
  return { from, to, days: Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1, hand: !m };
}

const YEARS: [number, number][] = [[2022, 0.05], [2023, 0.035], [2024, 0.035], [2025, 0.17], [2026, 0.71]];
const startOf = (y: number) => Date.UTC(y, 0, 1);
/** 0 to 1 across the ruler for an ISO date */
export function xOf(date: string): number {
  const t = Date.parse(date);
  let x = 0;
  for (const [y, w] of YEARS) {
    const a = startOf(y), b = startOf(y + 1);
    if (t >= b) { x += w; continue; }
    x += Math.max(0, (t - a) / (b - a)) * w;
    break;
  }
  return Math.min(1, x);
}
export const years = (() => { let x = 0; return YEARS.map(([y, w]) => { const o = { y, x, w }; x += w; return o; }); })();
export const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

export type Clip = { f: Fighter; span: Span; x0: number; x1: number; lane: number };
// every card, oldest first, each in the first lane where its span and its whole title (about 0.62% of the ruler a
// letter at 12 px on 1160) fit after the last one, so no label is cut and the lanes are as few as the overlaps need
export const clips: Clip[] = (() => {
  const ends: number[] = [];
  return fighters
    .map((f) => { const span = spanOf(f); return { f, span, x0: xOf(span.from), x1: Math.max(xOf(span.to), xOf(span.from) + 0.004) }; })
    .sort((a, b) => a.x0 - b.x0 || a.x1 - b.x1)
    .map((c) => {
      const w = 0.0066 * c.f.title.length + 0.014;
      const late = c.x0 > .55;
      const start = late ? Math.min(c.x0, c.x1 - w) : c.x0;
      const end = late ? c.x1 : Math.max(c.x1, c.x0 + w);
      let lane = ends.findIndex((e) => e + 0.006 <= start);
      if (lane < 0) { lane = ends.length; ends.push(end); } else ends[lane] = end;
      return { ...c, lane };
    });
})();
// In compact mode the bars can share a lane without reserving title space.
// Leave room even for the shortest project on a phone.
const compact: number[] = [];
const pace = (f: Fighter) => Number(f.facts.pace?.value) || 0;
const peak = Math.log1p(Math.max(1, ...fighters.map(pace)));
export const bars = clips.map(c => {
  let row = compact.findIndex(x => x + .012 <= c.x0);
  if (row < 0) row = compact.length;
  compact[row] = Math.max(c.x1, c.x0 + .025);
  return { ...c, row, weight: (.4 + .6 * Math.log1p(pace(c.f)) / peak).toFixed(2) };
});
export const rows = compact.length;
export const lanes = Math.max(1, ...clips.map((c) => c.lane + 1));
