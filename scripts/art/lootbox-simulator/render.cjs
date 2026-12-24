// lootbox-simulator art lane (12-09 concept, 12-10 finish of C from v2; after the redline lane's render.cjs): opens
// scene.html in the repository's Playwright Chromium on the Metal GPU and shoots it on transparency. Files come from a
// private origin answered from disk, read only (nothing is copied or installed):
//   http://lb.local/three/...  ~/claude-of-tanks/node_modules/three (MIT, r185)
//   http://lb.local/c/...      this folder
//   http://lb.local/v2/...     Lootbox-Simulator@0c02be9 extracted read only (LB_SRC, default the lane's work/v2src, from
//                              `git -C ~/repos/Lootbox-Simulator archive 0c02be9 src docs`): its icon.svg and Katagami Round
//   [SCENE=scene-a.html | scene-r1214.html] node render.cjs <out.png> <width> <height> [query]   (SCENE: another scene in this
//                              folder: scene-a.html the alternate printing, 12-11; scene-r1214.html the finish of R1, 12-14)
const { createRequire } = require('module');
const fs = require('fs');
const path = require('path');
const os = require('os');
const req = createRequire('/Users/kevinliu/Documents/ChatGPT/Personal Website/package.json');
const { chromium } = req('@playwright/test');
const MAP = { three: path.join(os.homedir(), 'claude-of-tanks/node_modules/three'), c: __dirname,
  v2: process.env.LB_SRC || '' };
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
(async () => {
  const [out, w, h, query = ''] = process.argv.slice(2);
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
    page.on('console', (m) => { if (m.type() === 'error' || /^\[scene\]/.test(m.text())) console.log(m.text()); });
    page.on('pageerror', (e) => console.log('pageerror', e.message));
    await page.goto(`http://lb.local/c/${process.env.SCENE || 'scene.html'}${query ? '?' + query : ''}`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.__done === true', null, { timeout: 180000 });
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    await page.screenshot({ path: out, omitBackground: true });
    console.log('shot', out);
  } catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
  finally { await browser.close(); }
})();
