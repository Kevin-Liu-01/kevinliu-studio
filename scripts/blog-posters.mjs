#!/usr/bin/env node
// Shoots each post's toy as its poster (src/blog/<id>/poster.webp, 960 x 640 on the post's own ground): the picture of
// the index's tiles, of the posts to read next and of the share images. Run it after a toy or its colors change:
//   astro dev --port 4893 &   PLAYWRIGHT_CORE=<path to playwright-core> node scripts/blog-posters.mjs [id ...] [--base http://localhost:4893]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2), at = args.indexOf('--base');
const base = at < 0 ? 'http://localhost:4893' : args.splice(at, 2)[1];
if (!process.env.PLAYWRIGHT_CORE) { console.error('blog-posters: set PLAYWRIGHT_CORE to the playwright-core package'); process.exit(2); }
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);
const ids = args.length ? args : fs.readdirSync(path.join(ROOT, 'src/blog'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const browser = await chromium.launch({ channel: 'chrome' });
// the dev server reloads its pages when a poster is written, so all are shot before the first is saved
/** @type {Map<string, Buffer>} */
const shots = new Map();
const one = async (/** @type {string} */ id) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`${base}/blog/${id}`, { waitUntil: 'load' });
  // the stage alone, at the poster's own shape, with the same margin on every side
  await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}.toy{position:fixed!important;inset:0 auto auto 0!important;width:900px!important;max-width:none!important;z-index:99;padding:30px 30px 60px;background:var(--pg)}.toy .stage{aspect-ratio:auto!important;height:580px}.toy .say,.toy .controls{visibility:hidden}' });
  await page.evaluate(() => document.fonts.ready);
  // a toy whose first state is too fine for a tile marks the control that leads to its poster
  await page.evaluate(() => /** @type {HTMLElement | null} */ (document.querySelector('.toy [data-poster]'))?.click());
  await page.waitForTimeout(900);
  const steady = await page.evaluate(() => { const toy = document.querySelector('.toy'); return !!toy && getComputedStyle(toy).position === 'fixed' && !document.querySelector('vite-error-overlay'); });
  if (!steady) { await page.close(); throw new Error(`${id}: the page reloaded while it was shot`); }
  shots.set(id, await page.screenshot({ clip: { x: 0, y: 0, width: 960, height: 640 } }));
  await page.close();
};
for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map((id) => one(id).catch(() => one(id)))); // the dev server reloads a page whose files change
await browser.close();
for (const [id, shot] of shots) {
  const out = path.join(ROOT, `src/blog/${id}/poster.webp`);
  fs.writeFileSync(out, await sharp(shot).resize(960, 640).webp({ quality: 82 }).toBuffer());
  console.log(`${id} ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}
