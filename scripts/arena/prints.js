// Render the complete faces from /cards. Pass --translated for the localized editions.
// PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/arena/prints.js http://127.0.0.1:4891 [--translated] [id ...]
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { DEFAULT, OTHER, lp } from '../../src/i18n/locales.mjs';
import { KEY } from '../../src/lib/state.mjs';
import { fieldEngine } from '../lib/field-engine.mjs';
const { FIGHTERS } = await fieldEngine();

const [, , url, ...args] = process.argv;
const ids = args.filter((s) => s !== '--translated');
const codes = args.includes('--translated') ? OTHER : [DEFAULT];
const { origin } = new URL(url);
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1040 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  await page.addInitScript((key) => localStorage.setItem(key, '1'), KEY.pause);
  for (const code of codes) {
    const directory = code === DEFAULT ? 'src/battle/prints' : `public/editions/${code}`;
    const target = new URL(`../../${directory}/`, import.meta.url);
    fs.mkdirSync(new URL('small/', target), { recursive: true });
    console.log('Rendering', code);
    for (const { id } of FIGHTERS) {
      if (ids.length && !ids.includes(id)) continue;
      await page.goto(new URL(lp(code, '/cards/' + id), origin).href, { waitUntil: 'load' });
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
        // the border, rims and effects are backgrounds: a shot before they load prints the card without its frame
        const urls = [el, ...el.querySelectorAll('*')].flatMap((n) => [null, '::before', '::after'].flatMap((pseudo) => {
          const st = getComputedStyle(n, pseudo);
          return [...`${st.backgroundImage} ${st.maskImage} ${st.borderImageSource}`.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
        }));
        await Promise.all([...new Set(urls)].map((src) => Object.assign(new Image(), { src }).decode()));
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        await document.fonts.ready;
      });
      // a loaded frame can still paint a moment later on a busy computer: keep the shot once it stops changing
      await page.waitForLoadState('networkidle');
      let bytes, last;
      for (let same = 0, i = 0; same < 3; i++) {
        if (i === 40) throw new Error('The card never settled: ' + code + ' ' + id);
        bytes = await face.screenshot({ omitBackground: true });
        same = last?.equals(bytes) ? same + 1 : 0;
        last = bytes;
        await page.waitForTimeout(200);
      }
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
  }
} finally {
  await browser.close();
}
