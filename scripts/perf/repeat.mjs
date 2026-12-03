// A returning visitor (docs/performance.md, "Round 2"): one browser context per run, as one phone keeps its caches.
// Serve a build with `scripts/perf/serve.mjs <dist> <port> --cache` (production's cache rules; add the phone network).
//   PLAYWRIGHT_CORE=<dir> node scripts/perf/repeat.mjs <base-url> [--engine=webkit|chromium] [--profile=iphone]
//     [--runs=3] [--card=/cards/elo] [--out=file.jsonl] [--label=x] [--ephemeral]
// Each run is a fresh persistent profile (a temp folder), so the browser keeps a disk cache as a phone does; an
// ephemeral context has only WebKit's in-memory cache, which a service worker's page never reads from (12-03: with a
// worker, an ephemeral repeat visit fetched the wall's 5.5 MB of pictures again; a phone's Safari reads its disk cache).
// Each run: the wall cold, then (once a service worker, if the page registers one, has taken over) the wall again
// (`repeat`); a card page the visitor has not seen (`card`); that card's pager scrolled into view so the page's own
// prefetch runs, then a click on its next card (`next`, the in-site navigation). Each step reports FCP, LCP (or FCP
// where the engine has no LCP), load and the bytes its resources moved (transferSize; 0 when served from a cache).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { playwright, profile, launch, reset, sleep, median, arg, GPU_ARGS } from './lib.mjs';

const BASE = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!BASE) { console.error('usage: repeat.mjs <base-url> [--engine=] [--profile=] [--runs=] [--card=]'); process.exit(2); }
const ENGINE = arg('engine', 'webkit'), RUNS = +arg('runs', 3), OUT = arg('out', ''), LABEL = arg('label', ''), CARD = arg('card', '/cards/elo');

const pw = await playwright();
const prof = profile(pw, arg('profile', 'iphone'));
const EPHEMERAL = process.argv.includes('--ephemeral');
const { browser, renderer } = await launch(pw, ENGINE);
const opts = { ...prof.context, ignoreHTTPSErrors: true, ...(ENGINE === 'chromium' ? { args: ['--ignore-certificate-errors', ...GPU_ARGS] } : {}) };

const init = () => {
  const W = (/** @type {any} */ (window).__rv = { lcp: 0, fcp: 0 });
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { W.lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.name === 'first-contentful-paint') W.fcp = e.startTime; })).observe({ type: 'paint', buffered: true }); } catch {}
};
/** the page's paint and transfer numbers, a quiet moment after load */
const read = (page) => page.evaluate(() => {
  const nav = /** @type {any} */ (performance.getEntriesByType('navigation')[0] || {});
  const res = /** @type {any[]} */ (performance.getEntriesByType('resource'));
  const W = /** @type {any} */ (window).__rv;
  return { fcp: Math.round(W.fcp), lcp: Math.round(W.lcp || W.fcp), lcpKind: W.lcp ? 'lcp' : 'fcp', load: Math.round(nav.loadEventEnd || 0),
    ttfb: Math.round(nav.responseStart || 0), navKB: Math.round((nav.transferSize || 0) / 1024), kb: Math.round(res.reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
    requests: res.length, controlled: !!navigator.serviceWorker?.controller };
});
/** the worker this page registered, active and done with its first caching; false when the page registers none */
const workerReady = (page) => page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return false;
  for (let i = 0; i < 60; i++) {
    const r = await navigator.serviceWorker.getRegistration();
    if (r && r.active && r.active.state === 'activated') {
      await new Promise((ok) => setTimeout(ok, 1500)); // its activate step puts the open pages in the cache
      return true;
    }
    if (!r && i > 10) return false;
    await new Promise((ok) => setTimeout(ok, 250));
  }
  return false;
});

const rows = [];
for (let run = 0; run < RUNS; run++) {
  await sleep(1000);
  await reset(BASE);
  const dir = EPHEMERAL ? '' : fs.mkdtempSync(path.join(os.tmpdir(), 'perf-profile-'));
  const ctx = EPHEMERAL ? await browser.newContext(opts) : await pw[ENGINE].launchPersistentContext(dir, opts);
  await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const out = { label: LABEL, engine: ENGINE, profile: prof.name, renderer, run, persistent: !EPHEMERAL, err: '' };
  const step = async (name, go) => {
    await reset(BASE);
    await go();
    await page.waitForLoadState('load', { timeout: 90000 });
    await sleep(3000);
    out[name] = await read(page);
  };
  try {
    await step('cold', () => page.goto(new URL('/', BASE).href, { timeout: 90000 }));
    out.worker = await workerReady(page);
    await page.goto('about:blank');
    await step('repeat', () => page.goto(new URL('/', BASE).href, { timeout: 90000 }));
    await page.goto('about:blank');
    await step('card', () => page.goto(new URL(CARD, BASE).href, { timeout: 90000 }));
    const next = page.locator('a[rel="next"]').first();
    await next.scrollIntoViewIfNeeded({ timeout: 20000 });
    await sleep(2500); // the pager's prefetch waits for the page's idle, then for the link in view
    out.nextHref = await next.getAttribute('href');
    await step('next', () => next.click());
  } catch (e) { out.err = String(/** @type {Error} */ (e).message).slice(0, 200); }
  rows.push(out);
  console.log(JSON.stringify(out));
  if (OUT) fs.appendFileSync(OUT, JSON.stringify(out) + '\n');
  await ctx.close();
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
}
await browser.close();
const ok = rows.filter((r) => !r.err);
console.log(['step', 'n', 'FCP', 'LCP', 'load', 'KB'].join('\t'));
for (const s of ['cold', 'repeat', 'card', 'next']) {
  const rs = ok.filter((r) => r[s]).map((r) => r[s]);
  if (rs.length) console.log([s, rs.length, ...['fcp', 'lcp', 'load', 'kb'].map((k) => Math.round(median(rs.map((r) => r[k])) ?? NaN))].join('\t'));
}
