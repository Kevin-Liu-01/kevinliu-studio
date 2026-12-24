// lootbox-simulator art lane, 12-10 finish of C (the rune reveal, from v2; the redline lane's loop.cjs): the loop. Opens
// scene.html once in the repository's Playwright Chromium on the Metal GPU (files answered from disk as render.cjs does)
// and shoots every frame of its 4 s clock through window.__frame(t), the still's own scene in motion: the odds ring
// spins one turn and lands the Starlight Prism under the needle again, the runes lighting one by one, and the sheen
// sweeps the pulled card as it lands. Frame 0 is the still.
//   node loop.cjs <out dir> <width> <height> <fps> [query]      writes f000.jpg ... (JPEG q 96)
//   SCENE=scene-r1214.html (12-14): the finish of R1, the Dyson Sphere (c-rune's main printing from 12-14), query v=1
const { createRequire } = require('module');
const fs = require('fs');
const path = require('path');
const req = createRequire('/Users/kevinliu/Documents/ChatGPT/Personal Website/package.json');
const { chromium } = req('@playwright/test');
const os = require('os');
const MAP = { three: path.join(os.homedir(), 'claude-of-tanks/node_modules/three'), c: __dirname,
  v2: process.env.LB_SRC || '' };
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
(async () => {
  const [out, w, h, fps, query = ''] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
    await ctx.route('http://lb.local/**', async (route) => {
      const u = new URL(route.request().url());
      const [, root, ...rest] = decodeURIComponent(u.pathname).split('/');
      const base = MAP[root]; const file = base && path.join(base, ...rest);
      if (!file || !file.startsWith(base) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: 'missing ' + u.pathname });
      route.fulfill({ status: 200, body: fs.readFileSync(file), headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' } });
    });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') console.log(m.text()); });
    page.on('pageerror', (e) => console.log('pageerror', e.message));
    await page.goto(`http://lb.local/c/${process.env.SCENE || 'scene.html'}?${query}&t=0`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.__done === true', null, { timeout: 180000 });
    const n = Math.round(4.0 * +fps);
    for (let i = 0; i < n; i++) {
      await page.evaluate((t) => window.__frame(t), i / +fps);
      await page.screenshot({ path: path.join(out, `f${String(i).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 96 });
    }
    console.log('frames', n, out);
  } catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
  finally { await browser.close(); }
})();
