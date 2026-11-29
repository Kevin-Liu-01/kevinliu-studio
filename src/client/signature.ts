// The kl signature writes itself, stroke by stroke in the order it is written (src/lib/pen.ts), in two places: the
// header's mark undraws and redraws while the pointer or keyboard focus is on it, and the tab icon loops. Nothing runs
// under reduced motion. Moved from the Astro frame (Signature.astro).
import { penLine, penRuns, type Pen } from '../lib/pen';

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const pens = new Map<string, Pen>();
const lineOf = (d: string) => pens.get(d) ?? pens.set(d, penLine(d)).get(d)!;

// the header: while the pointer or keyboard focus is on it, the mark undraws in writing order and redraws, again
// and again with no pause; on leave it finishes the pass it is in, so it always comes to rest whole. Each run's
// dash travels one way: offset 0 is drawn, -1 has left the run, -2 to -3 draws it again, and -3 is 0 once more
// (dasharray 1 2 on pathLength 1), so every pass ends where the next begins.
const UNDRAW = 700, REDRAW = 900, PASS = UNDRAW + REDRAW;
const brand = document.querySelector<HTMLAnchorElement>('header.top .brand');
const mark = brand?.querySelector<SVGSVGElement>('svg.kl');
const ink = mark?.querySelector<SVGPathElement>('path');
let loop: Animation[] = [];

function runsOf(svg: SVGSVGElement, path: SVGPathElement) {
  let mask = svg.querySelector('mask');
  if (!mask) {
    const NS = 'http://www.w3.org/2000/svg';
    mask = document.createElementNS(NS, 'mask');
    mask.id = 'kl-pen';
    const g = document.createElementNS(NS, 'g');
    for (const [k, v] of Object.entries({ fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) g.setAttribute(k, v);
    for (const run of penRuns(lineOf(path.getAttribute('d')!))) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', run.d);
      p.setAttribute('stroke-width', String(run.w));
      p.setAttribute('pathLength', '1');
      p.setAttribute('stroke-dasharray', '1 2');
      p.dataset.len = String(run.len);
      g.append(p);
    }
    mask.append(g);
    svg.prepend(mask);
    path.setAttribute('mask', 'url(#kl-pen)');
  }
  return [...mask.querySelectorAll<SVGPathElement>('path')];
}

function loopMark() {
  if (still.matches || !mark || !ink) return;
  if (loop.length) { // back before the last pass ended: keep going
    loop.forEach((a) => a.effect?.updateTiming({ iterations: Infinity }));
    return;
  }
  const runs = runsOf(mark, ink), total = runs.reduce((s, p) => s + Number(p.dataset.len), 0);
  let at = 0;
  loop = runs.map((p) => {
    const end = Math.min(1, at + Number(p.dataset.len) / total); // summed floats can pass 1 and break the offsets
    const u0 = (at * UNDRAW) / PASS, u1 = (end * UNDRAW) / PASS, r0 = (UNDRAW + at * REDRAW) / PASS, r1 = (UNDRAW + end * REDRAW) / PASS;
    at = end;
    // waiting runs sit at -1.02 to -1.98, clear of both dash ends: a zero-length dash there draws a round-cap dot
    return p.animate([
      { offset: 0, strokeDashoffset: 0 }, { offset: u0, strokeDashoffset: 0 }, { offset: u1, strokeDashoffset: -1.02 },
      { offset: r0, strokeDashoffset: -1.98 }, { offset: r1, strokeDashoffset: -3 }, { offset: 1, strokeDashoffset: -3 },
    ], { duration: PASS, iterations: Infinity, easing: 'linear' });
  });
  const mine = loop;
  mine[0]?.finished.then(() => { if (loop === mine) { mine.forEach((a) => a.cancel()); loop = []; } }, () => {});
}

function settleMark() {
  const first = loop[0];
  if (!first) return;
  const passes = Math.floor(Number(first.currentTime) / PASS) + 1;
  loop.forEach((a) => a.effect?.updateTiming({ iterations: passes }));
}

brand?.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') loopMark(); });
brand?.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') settleMark(); });
brand?.addEventListener('focus', () => { if (brand.matches(':focus-visible')) loopMark(); });
brand?.addEventListener('blur', settleMark);

// the tab icon, in ms, from the whole mark: undraw (the ink leaves in writing order), redraw, hold
const LIFT = 1200, WRITE = 1800, HOLD = 3000, CYCLE = LIFT + WRITE + HOLD, TICK = 90;
// half sine ease, half linear: the pen leaves the line at once and settles into the tail
const ease = (t: number) => (t + 0.5 - Math.cos(Math.PI * t) / 2) / 2;

async function animateIcon() {
  const svg = await (await fetch('/favicon.svg')).text();
  const d = svg.match(/ d="([^"]+)"/)?.[1], box = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!d || !box) return;
  const line = lineOf(d);
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${svg.match(/<style>.*?<\/style>/s)?.[0] ?? ''}`;
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  let timer = 0, t0 = 0, shown = '';

  // the ink from pen fraction a to b
  function draw(a: number, b: number) {
    const key = `${a.toFixed(3)} ${b.toFixed(3)}`;
    if (key === shown) return;
    shown = key;
    const strokes = penRuns(line, a, b).map((r) => `<path stroke-width="${r.w}" d="${r.d}"/>`).join('');
    const body = strokes ? `<mask id="p" maskUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${strokes}</g></mask><path fill="currentColor" mask="url(#p)" d="${d}"/>` : '';
    link.href = 'data:image/svg+xml,' + encodeURIComponent(`${head}${body}</svg>`);
    if (!link.isConnected) document.head.append(link);
  }

  function frame() {
    const t = (performance.now() - t0) % CYCLE;
    if (t < LIFT) draw(ease(t / LIFT), 1);
    else if (t < LIFT + WRITE) draw(0, ease((t - LIFT) / WRITE));
    else draw(0, 1);
  }

  function sync() {
    const run = !document.hidden && !still.matches && !('paused' in root.dataset);
    if (run && !timer) {
      t0 = performance.now();
      frame();
      timer = window.setInterval(frame, TICK);
    } else if (!run && timer) {
      clearInterval(timer);
      timer = 0;
      draw(0, 1); // the whole mark wherever the loop stopped, inline so the tab needs no fetch
    }
  }

  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-paused'] });
  sync();
}

// after load and at idle, never before first paint
if (!still.matches) {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(() => animateIcon().catch(() => {})) : setTimeout(() => animateIcon().catch(() => {}), 200));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
