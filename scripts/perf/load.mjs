// Cold page loads, one fresh context a run (docs/performance.md, "The perf harness"). Serve a build first with
// scripts/perf/serve.mjs; the network profile comes from the server, so both engines see the same one.
//   PLAYWRIGHT_CORE=<dir> node scripts/perf/load.mjs <base-url> <route...> [--engine=chromium|webkit]
//     [--profile=iphone|desktop] [--runs=3] [--out=file.jsonl] [--label=x]
// Prints one JSON line a run and a table of medians a route. A route under /battle waits for the battle to go live
// (#app[data-phase=live], or .duel[data-phase=command] in the 3D one) and reports it as `live`, the time to playable; any other page settles after 5 s with no new
// long task or request (45 s at most: the wall's grounds animate for ever). TBT counts from FCP to 10 s after load.
// Chromium reads network bytes, long tasks and CPU time through CDP at the profile's CPU throttle; WebKit has no
// throttle and reads paint and resource timing.
import fs from 'node:fs';
import { playwright, profile, launch, newContext, reset, sleep, median, arg } from './lib.mjs';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const [BASE, ...ROUTES] = args;
if (!BASE || !ROUTES.length) { console.error('usage: load.mjs <base-url> <route...> [--engine=] [--profile=] [--runs=]'); process.exit(2); }
const ENGINE = arg('engine', 'chromium'), RUNS = +arg('runs', 3), OUT = arg('out', ''), LABEL = arg('label', '');
const QUIET = 5000, CAP = +arg('cap', 90000), PAGE_CAP = +arg('page-cap', 45000);

const pw = await playwright();
const prof = profile(pw, arg('profile', 'iphone'));
const { browser, renderer } = await launch(pw, ENGINE);

const init = () => {
  const W = (window.__perf = { paints: {}, lcp: 0, lcpUrl: '', lt: [], cls: 0, marks: {} });
  const obs = (type, f) => { try { new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true }); } catch {} };
  obs('paint', (e) => { W.paints[e.name] = e.startTime; });
  obs('largest-contentful-paint', (e) => { W.lcp = e.startTime; W.lcpUrl = e.url || ''; });
  obs('longtask', (e) => { W.lt.push([Math.round(e.startTime), Math.round(e.duration)]); });
  obs('layout-shift', (e) => { if (!e.hadRecentInput) W.cls += e.value; });
  // the battle marks its own phases: the curtain (html[data-boot]) lifts, then #app takes each phase
  const watch = () => {
    const now = performance.now(), app = document.getElementById('app') ?? document.querySelector('.duel');
    if (app && !('boot' in W.marks) && !document.documentElement.hasAttribute('data-boot')) W.marks.boot = now;
    const ph = app && (app.dataset.phase === 'command' ? 'live' : app.dataset.phase); // the 3D battle's word for it
    if (ph && !(ph in W.marks)) W.marks[ph] = now;
    if (now < 120000) requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
};

const rows = [];
for (const route of ROUTES) {
  const battle = route.startsWith('/battle');
  for (let run = 0; run < RUNS; run++) {
    await sleep(1500);
    await reset(BASE);
    const { ctx, page, cdp } = await newContext(browser, prof, ENGINE);
    await ctx.addInitScript(init);
    const reqs = new Map();
    if (cdp) {
      await cdp.send('Network.enable');
      await cdp.send('Performance.enable', { timeDomain: 'timeTicks' });
      // the tab signature swaps a data: icon every 90 ms; those are not network and must not hold the settle open
      cdp.on('Network.requestWillBeSent', (e) => { if (!e.request.url.startsWith('data:')) reqs.set(e.requestId, { enc: 0 }); });
      cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) { r.enc = e.encodedDataLength; r.end = e.timestamp; } });
    }
    const t0 = Date.now();
    let err = '';
    try {
      const res = await page.goto(new URL(route, BASE).href, { waitUntil: 'load', timeout: CAP });
      if (!res || !res.ok()) err = `HTTP ${res ? res.status() : 'none'}`;
    } catch (e) { err = String(e.message).slice(0, 200); }
    // settle: the battle until live, a page until nothing new (long task, request, mark) for QUIET ms
    let last = Date.now(), sig = '';
    let settled = null;
    while (Date.now() - t0 < (battle ? CAP : PAGE_CAP)) {
      await sleep(500);
      const w = await page.evaluate(() => ({ lt: window.__perf.lt.length, m: Object.keys(window.__perf.marks).join(), n: performance.getEntriesByType('resource').length })).catch(() => null);
      const s = JSON.stringify(w) + reqs.size;
      if (s !== sig) { sig = s; last = Date.now(); }
      if (battle && w && /live/.test(w.m) && Date.now() - last > 1500) { settled = 'live'; break; }
      if (!battle && Date.now() - last > QUIET + 500) { settled = 'quiet'; break; }
    }
    const W = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const res = performance.getEntriesByType('resource');
      return { ...window.__perf, load: nav ? nav.loadEventEnd : null, ttfb: nav ? nav.responseStart : null,
        bytes: res.reduce((a, r) => a + (r.transferSize || 0), nav ? nav.transferSize : 0), requests: res.length + 1,
        dom: document.getElementsByTagName('*').length };
    }).catch((e) => ({ error: String(e) }));
    const fcp = W.paints?.['first-contentful-paint'] ?? null;
    const lt = W.lt || [];
    const out = { label: LABEL, engine: ENGINE, profile: prof.name, cpu: ENGINE === 'chromium' ? prof.cpu : 1, renderer, route, run, err,
      fcp, lcp: W.lcp || null, lcpUrl: (W.lcpUrl || '').replace(/^https?:\/\/[^/]+/, ''), load: W.load, ttfb: W.ttfb, cls: +(W.cls || 0).toFixed(4),
      boot: W.marks?.boot ?? null, live: W.marks?.live ?? null, settled: settled ?? 'cap', longTasks: lt.length,
      // blocking time from FCP to 10 s after load: a living page keeps animating, so an open window would count idle frames
      tbt: Math.round(lt.filter(([s, d]) => s + d > (fcp ?? 0) && s < (W.load ?? 0) + 10000).reduce((a, [, d]) => a + Math.max(0, d - 50), 0)),
      requests: W.requests, kb: Math.round((W.bytes || 0) / 1024), dom: W.dom };
    if (cdp) {
      const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
      out.mainMs = Math.round(m.TaskDuration * 1000); out.scriptMs = Math.round(m.ScriptDuration * 1000); out.heapMB = +(m.JSHeapUsedSize / 1048576).toFixed(1);
      out.kb = Math.round([...reqs.values()].reduce((a, r) => a + r.enc, 0) / 1024); out.requests = reqs.size;
    }
    for (const k of ['fcp', 'lcp', 'load', 'ttfb', 'boot', 'live']) if (out[k] != null) out[k] = Math.round(out[k]);
    rows.push(out);
    const line = JSON.stringify(out);
    console.log(line);
    if (OUT) fs.appendFileSync(OUT, line + '\n');
    await ctx.close();
  }
}
await browser.close();

console.log(['route', 'n', 'fcp', 'lcp', 'live', 'load', 'tbt', 'cls', 'kb', 'req'].join('\t'));
for (const route of ROUTES) {
  const rs = rows.filter((r) => r.route === route), m = (k) => { const v = median(rs.map((r) => r[k])); return v == null ? '-' : Math.round(v); };
  console.log([route, rs.length, m('fcp'), m('lcp'), m('live'), m('load'), m('tbt'), Math.max(...rs.map((r) => r.cls)), m('kb'), m('requests')].join('\t'));
}
