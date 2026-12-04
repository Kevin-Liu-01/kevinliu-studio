// The phone wall's process-memory gate (docs/performance.md, "The worker's claim (2026-12-04)"). layers.mjs reads only
// the compositing backing, which stayed at 47.9 MB while 1de31a7's service worker nearly doubled the phone's memory: the
// excess was decoded pictures in WebKit's graphics VM, outside any layer. This reads the WebContent process itself.
// Serve a build first, then
//   PLAYWRIGHT_CORE=<path to a playwright-core whose WebKit is installed> pnpm phone-memory <base-url> [--runs 3] [--out file.json]
// Each run is a fresh WebKit at iPhone 15 Pro (390 x 844, DPR 3, touch) with two legs on the wall:
//   first   a first visit (the worker, if any, registers and takes over during it);
//   return  the same wall opened again in the same profile after the first page is closed (the worker, if any, controls
//           it from its first request), which is what a phone that has been here before loads.
// Each leg: load, 4 s, scroll end to end and back at 700 px steps, back to the top, three touch lifts and drops, a
// 16 s settle, a JS GC, then WebKit's own memory warning (notifyutil -p org.WebKit.lowMemory) and 5 s.
// It fails (exit 1) when, on any leg,
//   (a) a picture is asked for again: any one address more than twice, or more than 5 repeats on the leg (resource
//       timing, img and css initiators). On a page a worker claimed, WebKit shares no picture through its memory
//       cache, so each card that lays one out fetches and decodes its own copy (1de31a7's first visit: 83 to 89
//       repeats; fdbe84c: none);
//   (b) on macOS, by `footprint -p` of the largest WebContent process (median over the runs):
//       scroll peak over 300 MB, settled over 260 MB, its "untagged (VM_ALLOCATE) (graphics)" over 130 MB, or over
//       200 MB after the memory warning. Calibrated 2026-12-04 on local serves at load 5 to 40 (this script and its
//       probe5 forerunner): fdbe84c settled 179 to 228, graphics 90 to 110, after the warning 136 to 187, scroll peak
//       189 to 290; 1de31a7's first visit 332 to 375, 234 to 248, 283 to 334 and 337 to 418.
// Elsewhere (b) is skipped and said so; (a) still runs. One WebKit at a time: it waits for any other Playwright WebKit
// to exit (a foreign WebContent would be read as the page's), and gives up after ten minutes (exit 3).
// Local builds or previews only, never production. A protected preview takes VERCEL_AUTOMATION_BYPASS_SECRET (sent once
// with x-vercel-set-bypass-cookie, so the worker's own fetches carry the cookie) or VERCEL_OIDC_TOKEN.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { KEY } from '../../src/lib/state.mjs';
import { bypassHeaders } from '../lib/http.mjs';
if (!process.env.PLAYWRIGHT_CORE) { console.error('set PLAYWRIGHT_CORE to a playwright-core folder'); process.exit(2); }
const pw = await import(new URL('index.mjs', `file://${process.env.PLAYWRIGHT_CORE.replace(/\/?$/, '/')}`).href);
const args = process.argv.slice(2);
const opt = (/** @type {string} */ k, /** @type {string} */ d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const base = (args.find((a) => /^https?:/.test(a)) || '').replace(/\/$/, '');
if (!base) { console.error('usage: node scripts/memory/footprint.mjs <base-url> [--runs 3] [--out file.json]'); process.exit(2); }
const RUNS = Math.max(1, Number(opt('runs', '3')));
const OUT = opt('out', '');
const MAC = process.platform === 'darwin';
const BUDGET = { repeatsPerUrl: 2, repeats: 5, scrollPeak: 300, settled: 260, graphics: 130, warned: 200 };
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));
const median = (/** @type {number[]} */ xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[(s.length - 1) >> 1] : null; };

// ---- the WebContent processes, read by macOS's footprint --------------------------------------------------------------
/** Playwright WebKit processes now alive. @returns {{ pid: number, cmd: string }[]} */
const procs = () => execFileSync('ps', ['-A', '-o', 'pid=,command='], { maxBuffer: 1 << 26 }).toString().split('\n')
  .map((l) => l.trim().match(/^(\d+)\s+(.*)$/)).filter((m) => m && /ms-playwright\/webkit-/.test(m[2]))
  .map((m) => ({ pid: Number(/** @type {RegExpMatchArray} */ (m)[1]), cmd: /** @type {RegExpMatchArray} */ (m)[2] }));
const UNIT = /** @type {Record<string, number>} */ ({ B: 1 / 1048576, KB: 1 / 1024, MB: 1, GB: 1024 });
/** phys_footprint and the graphics VM line of one process, in MB. @param {number} pid */
function footprint(pid) {
  try {
    const out = execFileSync('footprint', ['-p', String(pid)], { maxBuffer: 1 << 24 }).toString();
    const m = out.match(/Footprint: ([\d.]+) (B|KB|MB|GB)/);
    const g = out.match(/^\s*([\d.]+) (B|KB|MB|GB)\s+\S+ \S+\s+\S+ \S+\s+\d+\s+untagged \(VM_ALLOCATE\) \(graphics\)\s*$/m);
    return { mb: m ? +(Number(m[1]) * UNIT[m[2]]).toFixed(1) : null, gfx: g ? +(Number(g[1]) * UNIT[g[2]]).toFixed(1) : 0 };
  } catch { return { mb: null, gfx: null }; }
}

for (let i = 0; procs().length; i++) {
  if (i >= 40) { console.error('another Playwright WebKit is running; footprint cannot tell its processes from the page\'s'); process.exit(3); }
  await sleep(15000);
}

/** One run: a fresh browser, the first visit, then the return visit. */
async function run(/** @type {number} */ n) {
  const browser = await pw.webkit.launch(process.env.WEBKIT_PATH ? { executablePath: process.env.WEBKIT_PATH } : {});
  const ctx = await browser.newContext({ ...pw.devices['iPhone 15 Pro'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } });
  // the grounds animating, as a visitor who chose motion sees them
  await ctx.addInitScript((k) => { try { localStorage.setItem(k, '0'); } catch {} }, KEY.pause);
  await ctx.addInitScript(() => { try { performance.setResourceTimingBufferSize(5000); } catch {} });
  const bypass = bypassHeaders();
  // a protected preview: one request sets Vercel's bypass cookie in this context, so every request carries it, the
  // worker's own included (a route or extra headers would not reach them)
  if (Object.keys(bypass).length) await ctx.request.get(base + '/', { headers: { ...bypass, 'x-vercel-set-bypass-cookie': 'true' }, maxRedirects: 0 });
  const legs = [];
  for (const leg of ['first', 'return']) {
    const page = await ctx.newPage();
    const errors = /** @type {string[]} */ ([]);
    page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 200)));
    page.on('crash', () => errors.push('CRASH'));
    // a refused request (a protected preview's 401 on the worker's own fetch) would measure a different page
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base)) errors.push(`${r.status()} ${r.url().slice(base.length)}`); });
    await page.goto(base + '/', { waitUntil: 'load' });
    const read = () => {
      if (!MAC) return { mb: null, gfx: null };
      const all = procs().filter((p) => /WebContent/.test(p.cmd)).map((p) => footprint(p.pid));
      return all.reduce((a, b) => ((b.mb ?? 0) > (a.mb ?? 0) ? b : a), { mb: null, gfx: null });
    };
    await sleep(4000);
    let peak = read().mb ?? 0;
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const dir of [1, -1]) for (let i = 0; i < 80; i++) {
      const y = await page.evaluate((d) => { scrollBy(0, d * 700); return scrollY; }, dir);
      await sleep(150);
      peak = Math.max(peak, read().mb ?? 0);
      if ((dir > 0 && y >= max - 2) || (dir < 0 && y <= 2)) break;
    }
    await page.evaluate(() => scrollTo(0, 0)); await sleep(1500);
    for (let k = 0; k < 3; k++) {
      const at = await page.evaluate((k) => {
        const on = [...document.querySelectorAll('.wall > .pocket .card')].filter((c) => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight * 0.85; });
        const c = /** @type {HTMLElement} */ (on[k % Math.max(1, on.length)] || document.querySelector('.wall > .pocket .card'));
        if (!c) return null;
        c.setAttribute('data-gate-lift', '');
        const r = c.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 3;
        c.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));
        return { x, y };
      }, k);
      await sleep(700);
      peak = Math.max(peak, read().mb ?? 0);
      if (at) await page.evaluate(({ x, y }) => { const c = document.querySelector('[data-gate-lift]'); if (!c) return; c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, pointerType: 'touch', isPrimary: true, button: 0, buttons: 0, clientX: x, clientY: y, bubbles: true, cancelable: true })); c.removeAttribute('data-gate-lift'); }, at);
      await sleep(1400);
    }
    await sleep(16000);
    const settled = read();
    const pics = await page.evaluate(() => {
      const n = new Map();
      for (const e of /** @type {PerformanceResourceTiming[]} */ (performance.getEntriesByType('resource'))) {
        if (e.initiatorType !== 'img' && e.initiatorType !== 'css') continue;
        if (!/\.(?:webp|avif|png|jpe?g|gif|svg)$/i.test(new URL(e.name).pathname)) continue;
        const k = e.name.replace(location.origin, ''); n.set(k, (n.get(k) || 0) + 1);
      }
      const rep = [...n].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]);
      return { pictures: n.size, repeats: rep.reduce((a, [, c]) => a + c - 1, 0), most: rep.slice(0, 8).map(([k, c]) => `${c}x ${k}`) };
    });
    const sw = await page.evaluate(async () => { const s = navigator.serviceWorker; if (!s) return 'none'; const r = await s.getRegistration().catch(() => null); return !r ? 'none' : s.controller ? 'controls' : (r.active ? 'active' : 'installing'); }).catch(() => '?');
    const session = page._connection?.toImpl?.(page)?.delegate?._session;
    if (session) await session.send('Heap.gc').catch(() => {});
    await sleep(2000);
    /** @type {{ mb: number | null }} */
    let warned = { mb: null };
    if (MAC) { try { execFileSync('notifyutil', ['-p', 'org.WebKit.lowMemory']); } catch {} await sleep(5000); warned = read(); }
    legs.push({ leg, sw, scrollPeak: MAC ? peak : null, settled: settled.mb, graphics: settled.gfx, warned: warned.mb, ...pics, errors });
    await page.close();
    await sleep(3000);
  }
  await browser.close();
  console.log(`run ${n}: ` + legs.map((l) => `${l.leg} [${l.sw}] peak ${l.scrollPeak} settled ${l.settled} gfx ${l.graphics} warned ${l.warned} repeats ${l.repeats}${l.errors.length ? ' errors ' + l.errors.length : ''}`).join(' | '));
  return legs;
}

const runs = [];
for (let n = 1; n <= RUNS; n++) runs.push(await run(n));
const fails = /** @type {string[]} */ ([]);
const summary = /** @type {Record<string, any>} */ ({});
for (const leg of ['first', 'return']) {
  const ls = runs.map((r) => /** @type {any} */ (r.find((l) => l.leg === leg)));
  /** @type {Record<string, any>} */
  const s = summary[leg] = Object.fromEntries(['scrollPeak', 'settled', 'graphics', 'warned'].map((k) => [k, median(ls.map((l) => l[k]))]));
  s.repeats = ls.map((l) => l.repeats); s.sw = ls.map((l) => l.sw);
  for (const l of ls) {
    if (l.repeats > BUDGET.repeats) fails.push(`${leg}: ${l.repeats} repeated picture requests (budget ${BUDGET.repeats}): ${l.most.slice(0, 3).join(', ')}`);
    else for (const m of l.most) if (Number(m.split('x')[0]) > BUDGET.repeatsPerUrl) fails.push(`${leg}: ${m} (budget ${BUDGET.repeatsPerUrl} an address)`);
    for (const e of l.errors) fails.push(`${leg}: ${e}`);
  }
  if (MAC) for (const [k, cap] of /** @type {[string, number][]} */ ([['scrollPeak', BUDGET.scrollPeak], ['settled', BUDGET.settled], ['graphics', BUDGET.graphics], ['warned', BUDGET.warned]])) {
    if (s[k] == null) fails.push(`${leg}: no ${k} reading`);
    else if (s[k] > cap) fails.push(`${leg}: ${k} ${s[k]} MB, median of ${RUNS} (budget ${cap})`);
  }
}
if (!MAC) console.log('not macOS: the footprint budgets (b) were skipped');
console.log(JSON.stringify(summary));
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ base, runs, summary, budget: BUDGET, fails }, null, 1));
if (fails.length) { console.log('FAIL\n- ' + [...new Set(fails)].join('\n- ')); process.exit(1); }
console.log('PASS');
