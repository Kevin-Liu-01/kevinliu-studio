// Shared by the perf harness (docs/performance.md, "The perf harness"): the device profiles, a browser launch with the
// GPU on, the guard that refuses a software renderer, and the statistics. Never part of `pnpm build`.
import https from 'node:https';
import http from 'node:http';

export function playwright() {
  const dir = process.env.PLAYWRIGHT_CORE;
  if (!dir) { console.error('set PLAYWRIGHT_CORE to a playwright-core folder whose Chromium and WebKit are installed'); process.exit(2); }
  return import(new URL('index.mjs', `file://${dir.replace(/\/?$/, '/')}`).href);
}

// Headless Chromium draws WebGL in software (SwiftShader) unless told otherwise, and software readback made the wall
// look like 12 s of blocking time (2026-12-03). Metal through ANGLE is what a Mac, and closer to a phone, does.
export const GPU_ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];
// PERF_GPU=off forces the software renderer, as the negative control of the guard below
const SWIFTSHADER_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
export const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i;

// iphone: Playwright's iPhone 15 Pro (393 x 852 at 3x, touch, mobile UA, pointer coarse), Chromium at 4x CPU.
// desktop: 1440 x 900 at 2x with a fine pointer, as a MacBook draws it, no CPU throttle.
export function profile(pw, name) {
  if (name === 'iphone') return { name, cpu: 4, touch: true, context: { ...pw.devices['iPhone 15 Pro'] } };
  if (name === 'desktop') return { name, cpu: 1, touch: false, context: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, hasTouch: false, isMobile: false } };
  throw new Error(`unknown profile ${name} (iphone, desktop)`);
}

export async function launch(pw, engine) {
  const opts = engine === 'chromium'
    ? { channel: process.env.PERF_CHANNEL ?? 'chromium', headless: true, args: ['--ignore-certificate-errors', ...(process.env.PERF_GPU === 'off' ? SWIFTSHADER_ARGS : GPU_ARGS)] }
    : {};
  const browser = await pw[engine].launch(opts);
  // the guard: one blank page reports the WebGL renderer before any run
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const renderer = await page.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl');
    if (!g) return 'none';
    const x = g.getExtension('WEBGL_debug_renderer_info');
    return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
  });
  await ctx.close();
  if (renderer === 'none' || SOFTWARE.test(renderer)) {
    await browser.close();
    console.error(`perf: refusing to measure: WebGL renders in software (${renderer}). Run Chromium with ${GPU_ARGS.join(' ')}.`);
    process.exit(3);
  }
  return { browser, renderer };
}

export async function newContext(browser, prof, engine) {
  const ctx = await browser.newContext({ ...prof.context, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  let cdp = null;
  if (engine === 'chromium') {
    const session = await ctx.newCDPSession(page);
    cdp = session;
    if (prof.cpu > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
  }
  return { ctx, page, cdp };
}

// the throttling server keeps a closed run's streams in its downlink unless told to drop them (scripts/perf/serve.mjs)
export function reset(base) {
  return /** @type {Promise<void>} */ (new Promise((done) => {
    const u = new URL('/__reset', base);
    const q = (u.protocol === 'https:' ? https : http).request(u, { rejectUnauthorized: false }, (res) => { res.resume(); res.on('end', done); });
    q.on('error', () => done());
    q.end();
  }));
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function quantile(xs, q) {
  const v = xs.filter((x) => x != null && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const i = (v.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return v[lo] + (v[hi] - v[lo]) * (i - lo);
}
export const median = (xs) => quantile(xs, 0.5);
export const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
