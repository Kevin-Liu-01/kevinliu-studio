// Run on a served production build, e.g.
// PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/arena/text-fit.js http://127.0.0.1:4912 webkit
// Use the actual card renderer, command grid, hand and fonts. No font metrics from the layout code in the assertions.
import { pathToFileURL } from 'node:url';
import { fieldEngine } from '../lib/field-engine.mjs';
import { moveLabel } from '../../src/battle/labels.js';
import { OTHER } from '../../src/i18n/locales.mjs';
import names from '../../src/i18n/card-names.json' with { type: 'json' };

const [, , base, engine = 'chromium', ...languages] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const { FIGHTERS } = await fieldEngine();
const specials = new Set(FIGHTERS.map((f) => f.ability?.name));
const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
const failures = new Set();
const sizes = [[320,568],[360,740],[390,844],[430,932],[768,1024],[568,320],[667,375],[844,390],[740,630],[960,720],[1091,670],[1280,720],[1440,940]];
try {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  const quiet = '*{animation:none!important;transition:none!important}';
  for (const code of languages.length ? languages : OTHER) {
    await page.setViewportSize({ width: 320, height: 620 });
    const report = (msg) => failures.add(code + ' ' + msg);
    const url = new URL('/' + code, base);
    const staticOnly = (route) => ['document', 'stylesheet', 'font'].includes(route.request().resourceType()) ? route.continue() : route.abort();
    await page.route('**/*', staticOnly);
    await page.goto(url.href, { waitUntil: 'domcontentloaded' });
    await page.addStyleTag({ content: quiet + `
      .wall .pocket,.wall .pocket>.card{content-visibility:visible!important;transform:none!important;
        zoom:1!important;width:var(--test)!important;max-width:none!important}` });
    // Check both sides of the print's container breakpoints, including the 504px raster source.
    const issues = await page.evaluate(async (expected) => {
      const cards = document.querySelectorAll('.wall .card[data-id]');
      if (cards.length !== expected) throw new Error('Missing wall cards');
      const errors = new Set();
      const rect = (x) => x.getBoundingClientRect();
      for (const w of [192,200,224,225,239,240,261,312,390,504]) {
        document.documentElement.style.setProperty('--test', w + 'px');
        void document.body.offsetHeight;
        await document.fonts.ready;
        for (const card of cards) {
          const fail = (what) => errors.add(card.dataset.id + ' ' + w + 'px ' + what);
          const foot = rect(card.querySelector('.foot'));
          const last = rect(card.querySelector('.move:last-child'));
          if (foot.height && last.bottom > foot.top + 0.5) fail('overlaps footer');
          for (const el of card.querySelectorAll('.mn,.tn,.mp,.ms,.tr,.md,.what p')) {
            if (!el.clientWidth) continue;
            const box = rect(el.parentElement);
            const r = rect(el);
            const range = document.createRange();
            range.selectNodeContents(el);
            const ink = range.getBoundingClientRect();
            if (ink.left < box.left - 1 || ink.right > box.right + 1) fail(el.textContent);
            if (el.matches('.what p') && r.height > box.height + 1) fail('summary');
            if (el.matches('.mn') && el.nextElementSibling && rect(el.nextElementSibling).left - r.right < w * .0075)
              fail('no gap after ' + el.textContent);
          }
        }
      }
      return [...errors];
    }, FIGHTERS.length);
    issues.forEach(report);
    await page.unroute('**/*', staticOnly);

    // The narrowest record used to split Agentenfähigkeiten beside its multi-hit damage.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.Gallery && window.FIGHTERS);
    const tile = page.locator('.wall .card[data-id=sigil-ui]').first();
    await tile.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.wall .card[data-id=sigil-ui]')?.getBoundingClientRect().width > 0);
    await tile.tap();
    const headings = page.locator('#inspect .rec[data-id=sigil-ui] .mvh');
    await headings.first().waitFor({ state: 'visible' });
    const broken = await headings.evaluateAll(async (rows) => {
      await document.fonts.ready;
      return rows.flatMap((row) => {
        const title = row.querySelector('b');
        const node = title.firstChild;
        const range = document.createRange();
        for (const part of node.textContent.matchAll(/[\p{Script=Latin}]{4,}/gu)) {
          range.setStart(node, part.index);
          range.setEnd(node, part.index + part[0].length);
          if (range.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(title).lineHeight))
            return [part[0]];
        }
        return row.scrollWidth > row.clientWidth + 1 ? [row.textContent] : [];
      });
    });
    broken.forEach(report);

    await page.goto(url.href + '/battle/classic#mode=mat', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#moves .cmove b');
    if (await page.locator('#skip').isVisible()) await page.locator('#skip').click();
    await page.waitForSelector('#app[data-busy=false]');
    await page.addStyleTag({ content: quiet + 'button.in-hand,.move-card,.cmove{rotate:none!important;transform:none!important}' });
    await page.locator('#kit').click();
    await page.waitForSelector('.kit-grid button');
    // Place every label in the same real slot, out of flow, to avoid replaying a new match per fighter.
    const labels = Object.entries(names).map(([key, table]) => ({ ...moveLabel(table[code]), special: specials.has(key) }));
    await page.evaluate((labels) => {
      for (const [selector, slot] of [['.move-copy b','move'],['#ability b','ability'],['button.in-hand .move-card b','hand']]) {
        const original = document.querySelector(selector);
        const host = original.parentElement;
        if (slot !== 'hand') host.style.position = 'relative';
        for (const { caption, fit, special } of labels) {
          if (slot === 'ability' && !special) continue;
          const el = original.cloneNode(false);
          el.textContent = caption;
          el.dataset.slotTest = slot;
          el.style.setProperty('--fit', fit);
          Object.assign(el.style, { position: 'absolute', width: '100%', left: 0, top: 0, visibility: 'hidden' });
          host.append(el);
        }
      }
    }, labels);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const errors = await page.evaluate(async () => {
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        await document.fonts.ready;
        const errors = [];
        for (const el of document.querySelectorAll('[data-slot-test]')) {
          const slot = el.dataset.slotTest;
          const line = parseFloat(getComputedStyle(el).lineHeight);
          const r = el.getBoundingClientRect();
          const button = el.closest('button');
          const numbers = button.querySelector('.numbers,.line');
          const stacked = slot === 'move' || getComputedStyle(el.closest('.copy') || button).display === 'grid';
          const below = numbers && stacked ? numbers.offsetHeight + (slot === 'move' ? 5 : 1) : 0;
          const tooTall = slot === 'hand'
            ? el.scrollHeight > el.clientHeight + 1
            : r.height > 2 * line + 1 || r.height + below > button.clientHeight;
          if (!r.width || el.scrollWidth > el.clientWidth + 1 || tooTall) errors.push(slot + ' ' + el.textContent);
        }
        for (const el of document.querySelectorAll('.kit-grid b')) {
          const r = el.getBoundingClientRect();
          const tile = el.closest('button').getBoundingClientRect();
          const style = getComputedStyle(el);
          if (r.left < tile.left || r.right > tile.right || r.height > 2 * parseFloat(style.lineHeight) + 1 ||
              parseFloat(style.fontSize) < 10 || el.scrollWidth > el.clientWidth + 1)
            errors.push('kit ' + el.textContent);
        }
        for (const el of document.querySelectorAll('.numbers,#ability .line,.actions button')) {
          if (el.getBoundingClientRect().right > el.closest('button').getBoundingClientRect().right + 1 ||
              (!el.matches('.numbers') && el.scrollWidth > el.clientWidth + 1)) errors.push(el.innerText);
        }
        return errors;
      });
      errors.forEach((msg) => report(width + 'x' + height + ' ' + msg));
    }
    console.log(engine, code, FIGHTERS.length, 'cards,', labels.length, 'labels');
  }
} finally {
  await browser.close();
}
if (failures.size) throw new Error(failures.size + ' layout failures\n' + [...failures].slice(0, 30).join('\n'));
