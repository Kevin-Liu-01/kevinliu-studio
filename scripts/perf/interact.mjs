// Interaction latency (docs/performance.md, "The perf harness"): INP and long animation frames for the presses a
// visitor makes, each rep on a cold page in a fresh context. Serve a build with scripts/perf/serve.mjs (unthrottled:
// the network is not what this measures).
//   PLAYWRIGHT_CORE=<dir> node scripts/perf/interact.mjs <base-url> [--engine=chromium|webkit]
//     [--profile=iphone|desktop] [--reps=5] [--only=pack,lift,lens,move] [--out=file.jsonl]
// pack  the wall's Open Pack (a tap or click on #pack)
// lift  a wall card picked up: on a touch screen a 450 ms hold then a 0.5 s drag, with a mouse a press and a drag
// lens  a wall card pressed and released: the lens opens
// move  the battle's first move button once the Mat is live
// Each rep reports the interaction's INP (the longest Event Timing entry of the gesture; a gesture with no entry over
// the 16 ms floor counts as 16), the long animation frames that overlap the 2.5 s after it (their blocking time and
// worst scripts), the frames over 34 ms in that window, and the time to visible feedback (lens open, card lifted,
// battle busy), and the time from the press to its first sound (`audio`: the later of the first audio source started
// and its context running; `ctxNew` lists each AudioContext constructor's own time). The summary gives p75 and the worst rep. WebKit has no Event Timing or LoAF: there INP falls back to
// event time to the frame after the handlers ("np"), and a touch hold cannot be sent, so lift runs on Chromium only.
import fs from 'node:fs';
import { playwright, profile, launch, newContext, reset, sleep, quantile, arg } from './lib.mjs';

const BASE = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!BASE) { console.error('usage: interact.mjs <base-url> [--engine=] [--profile=] [--reps=] [--only=]'); process.exit(2); }
const ENGINE = arg('engine', 'chromium'), REPS = +arg('reps', 5), OUT = arg('out', '');
const ONLY = arg('only', 'pack,lift,lens,move,duel').split(',');
const WINDOW = +arg('window', 2500);

const pw = await playwright();
const prof = profile(pw, arg('profile', 'iphone'));
const { browser, renderer } = await launch(pw, ENGINE);

const init = () => {
  const W = (window.__ix = { ev: [], loaf: [], np: [], frames: [], marks: {}, rec: false, sel: {} });
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) W.ev.push({ name: e.name, start: e.startTime, dur: e.duration, id: e.interactionId || 0 }); })
      .observe({ type: 'event', durationThreshold: 16, buffered: true });
    W.eventTiming = true;
  } catch { W.eventTiming = false; }
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) W.loaf.push({ start: e.startTime, dur: e.duration, block: e.blockingDuration,
        scripts: (e.scripts || []).map((s) => ({ url: (s.sourceURL || '').replace(/^https?:\/\/[^/]+/, '').replace(/\?.*/, ''), fn: s.sourceFunctionName || '', inv: s.invoker || '', dur: s.duration })) });
    }).observe({ type: 'long-animation-frame', buffered: true });
    W.loafOk = true;
  } catch { W.loafOk = false; }
  // the first sound after the press: every AudioContext made (and how long its constructor blocked), when one first
  // runs, and the first audio source started while recording
  W.au = { press: 0, start: 0, running: 0, ctxNew: [] };
  for (const k of ['AudioContext', 'webkitAudioContext']) {
    const C = window[k];
    if (!C || C.__perf) continue;
    const P = new Proxy(C, { construct(t, a, nt) {
      const t0 = performance.now(), c = Reflect.construct(t, a, nt);
      W.au.ctxNew.push([Math.round(t0), Math.round(performance.now() - t0)]);
      const run = () => { if (c.state === 'running' && W.rec && !W.au.running) W.au.running = performance.now(); };
      c.addEventListener('statechange', run);
      return c;
    } });
    P.__perf = true;
    window[k] = P;
  }
  for (const k of ['AudioScheduledSourceNode', 'AudioBufferSourceNode']) {
    const proto = window[k] && window[k].prototype;
    if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'start')) continue;
    const st = proto.start;
    proto.start = function (...a) {
      if (W.rec && !W.au.start) { W.au.start = performance.now(); if (this.context.state === 'running' && !W.au.running) W.au.running = W.au.start; }
      return st.apply(this, a);
    };
  }
  // next paint after the handlers, for an engine without Event Timing: a capture listener runs first, so its frame
  // callback is queued before any handler's and fires in the frame that shows their work
  for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(t, (e) => {
    if (!W.rec) return;
    const ts = e.timeStamp;
    if (t === 'pointerdown' && !W.au.press) W.au.press = ts;
    requestAnimationFrame(() => setTimeout(() => W.np.push({ name: t, start: ts, dur: performance.now() - ts }), 0));
  }, true);
};
// recording: every frame's time, and the first frame each feedback selector matches
const startRec = (sel) => {
  const W = window.__ix;
  W.rec = true; W.frames = []; W.marks = {}; W.sel = sel; W.au.press = W.au.start = W.au.running = 0;
  const t0 = performance.now();
  const loop = (t) => {
    if (!W.rec) return;
    W.frames.push(t);
    for (const [k, s] of Object.entries(W.sel)) if (!(k in W.marks) && document.querySelector(s)) W.marks[k] = performance.now() - t0;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return t0;
};

async function settle(page, battle) {
  const t0 = Date.now();
  let last = Date.now(), sig = '';
  while (Date.now() - t0 < 90000) {
    await sleep(400);
    const s = await page.evaluate(() => JSON.stringify([performance.getEntriesByType('resource').length, (document.getElementById('app')?.dataset.phase ?? document.querySelector('.duel')?.dataset.phase ?? '').replace('command', 'live'), window.__ix.loaf.length])).catch(() => '');
    if (s !== sig) { sig = s; last = Date.now(); }
    if (battle && s.includes('"live"') && Date.now() - last > 1500) return;
    if (!battle && Date.now() - last > 2500) return;
  }
}

async function press(page, cdp, sel) {
  const el = page.locator(sel).first();
  if (prof.touch && cdp) {
    const b = await el.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await sleep(60);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else if (prof.touch) await el.tap();
  else await el.click();
}

const ACTS = {
  pack: { route: '/', feedback: {}, async run(page, cdp) { await press(page, cdp, '#pack'); } },
  lens: { route: '/', feedback: { lens: '#inspect:not([hidden])' }, async run(page, cdp) { await press(page, cdp, '.wall .card'); } },
  lift: {
    route: '/', feedback: { lift: '.pocket.dragging' }, chromiumOnlyOnTouch: true,
    async run(page, cdp) {
      const b = await page.locator('.wall .card').first().boundingBox();
      const x = b.x + b.width / 2, y = b.y + b.height / 2;
      if (prof.touch) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await sleep(450);
        for (let i = 1; i <= 30; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + i * 2, y: y - i * 3 }] }); await sleep(16); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        await page.mouse.down();
        for (let i = 1; i <= 30; i++) { await page.mouse.move(x + i * 2, y - i * 3); await sleep(16); }
        await page.mouse.up();
      }
    },
    // a mouse rests on the card first, so the hover lift is not part of the press
    async before(page) { if (!prof.touch) { const b = await page.locator('.wall .card').first().boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await sleep(600); } },
  },
  move: { route: '/battle/classic', feedback: { busy: '#app[data-busy="true"]' }, async run(page, cdp) { await press(page, cdp, '#moves .cmove:not([disabled])'); } },
  duel: { route: '/battle', feedback: { turn: '.duel[data-phase=turn]' }, async run(page, cdp) { await press(page, cdp, '.duel .mv[data-key="1"]'); } },
};

const rows = [];
for (const name of ONLY) {
  const A = ACTS[name];
  if (!A) { console.error(`unknown interaction ${name}`); continue; }
  if (name === 'lift' && prof.touch && ENGINE !== 'chromium') { console.error('lift: a touch hold needs Chromium (CDP); skipped on', ENGINE); continue; }
  for (let rep = 0; rep < REPS; rep++) {
    await sleep(1000);
    await reset(BASE);
    const { ctx, page, cdp } = await newContext(browser, prof, ENGINE);
    await ctx.addInitScript(init);
    let err = '';
    try {
      const res = await page.goto(new URL(A.route, BASE).href, { waitUntil: 'load', timeout: 90000 });
      if (!res || !res.ok()) throw new Error(`HTTP ${res ? res.status() : 'none'}`);
      await settle(page, A.route.startsWith('/battle'));
      // the target into view first, then a quiet second, so scrolling and its loads are not part of the press
      const target = { pack: '#pack', lens: '.wall .card', lift: '.wall .card', move: '#moves .cmove:not([disabled])', duel: '.duel .mv[data-key="1"]' }[name];
      await page.locator(target).first().scrollIntoViewIfNeeded({ timeout: 20000 });
      await sleep(1000);
      if (A.before) await A.before(page);
    } catch (e) { err = String(e.message).slice(0, 200); }
    let r = null;
    if (!err) {
      const t0 = await page.evaluate(startRec, A.feedback);
      try { await A.run(page, cdp); } catch (e) { err = String(e.message).slice(0, 200); }
      await sleep(WINDOW);
      r = await page.evaluate((t0) => {
        const W = window.__ix; W.rec = false;
        return { eventTiming: W.eventTiming, loafOk: W.loafOk, marks: W.marks, frames: W.frames, au: W.au,
          ev: W.ev.filter((e) => e.start >= t0 - 5), np: W.np.filter((e) => e.start >= t0 - 5), loaf: W.loaf.filter((e) => e.start + e.dur >= t0) };
      }, t0);
    }
    const out = { interaction: name, engine: ENGINE, profile: prof.name, cpu: ENGINE === 'chromium' ? prof.cpu : 1, renderer, rep, err };
    if (r) {
      const ids = r.ev.filter((e) => e.id > 0);
      if (r.eventTiming) {
        out.inp = ids.length ? Math.max(...ids.map((e) => e.dur)) : 16;
        out.inpFloor = !ids.length;
        out.inpEvent = ids.length ? ids.reduce((a, e) => (e.dur > a.dur ? e : a)).name : '';
        out.eventMax = r.ev.length ? Math.max(...r.ev.map((e) => e.dur)) : 0;
      } else {
        out.inp = r.np.length ? Math.round(Math.max(...r.np.map((e) => e.dur))) : null;
        out.inpKind = 'np';
      }
      if (r.loafOk) {
        out.loafs = r.loaf.length;
        out.loafBlock = Math.round(r.loaf.reduce((a, e) => a + (e.block || 0), 0));
        out.loafWorst = Math.round(Math.max(0, ...r.loaf.map((e) => e.dur)));
        const by = new Map();
        for (const e of r.loaf) for (const s of e.scripts) { const k = `${s.inv || s.fn} ${s.url}`.trim(); by.set(k, (by.get(k) || 0) + s.dur); }
        out.loafTop = [...by].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, d]) => `${k} ${Math.round(d)}ms`);
      }
      const d = r.frames.slice(1).map((t, i) => t - r.frames[i]);
      out.frames = d.length; out.longFrames = d.filter((x) => x > 34).length; out.frameP95 = Math.round(quantile(d, 0.95) ?? 0);
      const a = r.au;
      out.audio = a.press && a.start && a.running ? Math.round(Math.max(a.start, a.running) - a.press) : null;
      out.ctxNew = a.ctxNew;
      out.feedback = Object.fromEntries(Object.entries(r.marks).map(([k, v]) => [k, Math.round(v)]));
    }
    rows.push(out);
    const line = JSON.stringify(out);
    console.log(line);
    if (OUT) fs.appendFileSync(OUT, line + '\n');
    await ctx.close();
  }
}
await browser.close();

console.log(['interaction', 'n', 'INP p75', 'INP max', 'LoAF block p75', 'long frames p75', 'feedback p75', 'audio median'].join('\t'));
for (const name of ONLY) {
  const rs = rows.filter((r) => r.interaction === name && !r.err && r.inp != null);
  if (!rs.length) continue;
  const q = (k) => Math.round(quantile(rs.map((r) => r[k]), 0.75) ?? NaN);
  const fb = Object.keys(rs[0].feedback || {})[0];
  console.log([name, rs.length, `${q('inp')}${rs.every((r) => r.inpFloor) ? ' (all under 16)' : ''}`, Math.max(...rs.map((r) => r.inp)),
    rs[0].loafs == null ? 'n/a' : q('loafBlock'), q('longFrames'), fb ? `${fb} ${Math.round(quantile(rs.map((r) => r.feedback[fb]), 0.75) ?? NaN)}` : '-',
    rs.some((r) => r.audio != null) ? `${Math.round(quantile(rs.filter((r) => r.audio != null).map((r) => r.audio), 0.5))} (${rs.filter((r) => r.audio != null).length} of ${rs.length})` : '-'].join('\t'));
}
