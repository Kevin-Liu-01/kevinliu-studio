// Render the same complete English faces as /cards, once per edition.
// PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/arena/prints.js http://127.0.0.1:4891 [id ...]
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { KEY } from '../../src/lib/state.mjs';
import { fieldEngine } from '../lib/field-engine.mjs';
const { FIGHTERS } = await fieldEngine();

const [, , url, ...ids] = process.argv;
const { origin } = new URL(url);
const target = new URL('../../src/battle/prints/', import.meta.url);
fs.mkdirSync(new URL('small/', target), { recursive: true });
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1040 }, reducedMotion: 'reduce' });
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  await page.addInitScript((key) => localStorage.setItem(key, '1'), KEY.pause);
  for (const { id } of FIGHTERS) {
    if (ids.length && !ids.includes(id)) continue;
    await page.goto(new URL('/cards/' + id, origin).href, { waitUntil: 'load' });
    const face = page.locator('.stand > #c-' + id);
    await page.addStyleTag({
      content: `
      body { background:transparent!important }
      .stand { position:fixed!important;inset:0 auto auto 0!important;width:504px!important;z-index:9999; padding:0!important;margin:0!important }
      .stand > .card { transform:none!important;width:504px!important }
      *,*::after,*::before { transition:none!important; animation:none!important }
    `,
    });
    await face.evaluate(async (el) => {
      await Promise.all([...el.querySelectorAll('img')].map((img) => img.decode()));
      await document.fonts.ready;
    });
    const bytes = await face.screenshot({ omitBackground: true });
    const { width, height } = await face.boundingBox();
    if (width !== 504 || height !== 704) throw new Error('Unexpected card dimensions for ' + id);
    for (const [folder, width, height, quality] of [
      ['', 378, 528, 88],
      ['small/', 189, 264, 77],
    ]) {
      const path = fileURLToPath(new URL(folder + id + '.webp', target));
      await sharp(bytes).resize(width, height).webp({ quality }).toFile(path);
    }
  }
} finally {
  await browser.close();
}
