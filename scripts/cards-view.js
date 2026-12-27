// PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/cards-view.js <served build>
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await chromium.launch({ channel: 'chrome' });
const base = process.argv[2];
const errors = [];

try {
  for (const width of [1280, 390]) {
    const mobile = width === 390;
    const page = await browser.newPage({
      viewport: { width, height: 820 }, hasTouch: mobile, isMobile: mobile, serviceWorkers: 'block',
    });
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => errors.push(e.message));
    const requests = new Set();
    page.on('request', r => requests.add(r.url()));
    await page.goto(base + '/cards');
    const grid = page.locator('#grid');
    const bars = page.locator('.clips a');
    const face = page.locator('.bar-preview img');
    const names = page.locator('.tl-key input');
    const open = page.locator('[aria-controls=timeline]');
    const select = async key => mobile ? key.tap() : key.click();
    assert(await grid.isVisible());
    const urls = await bars.evaluateAll(links => links.map(a => new URL(a.dataset.printSrc, location.href).href));
    assert(!urls.some(url => requests.has(url)), 'the grid must not fetch any full previews');
    // Scrub just the moving faces, whose start and end must agree with
    // the two layouts even when timeline and grid orders disagree.
    await page.evaluate(() => document.fonts.ready);
    const flight = page.locator('.card-flight');
    const result = await open.evaluate(button => {
      const cards = [...document.querySelectorAll('#grid .mini')].map(el => ({
        href: el.closest('a').href, box: el.getBoundingClientRect(),
      })).filter(({ box }) => box.top < innerHeight && box.bottom > 0);
      button.click();
      const layer = document.querySelector('.card-flight');
      const faces = [...layer.querySelectorAll('.mini')];
      const bars = new Map([...document.querySelectorAll('.clips a')].map(el =>
        [el.href, el.querySelector('i').getBoundingClientRect()]));
      const matches = (el, box) => {
        const rect = el.getBoundingClientRect();
        return ['x', 'y', 'width', 'height'].every(k => Math.abs(rect[k] - box[k]) < 1);
      };
      const pairs = faces.map((el, i) => {
        const animation = el.getAnimations()[0];
        const start = matches(el, cards[i].box);
        animation.currentTime = animation.effect.getTiming().duration;
        const end = matches(el, bars.get(cards[i].href));
        return start && end;
      });
      for (const a of layer.getAnimations({ subtree: true })) a.currentTime = a.effect.getTiming().duration / 2;
      document.querySelector('[aria-controls=grid]').click();
      return { paired: cards.length > 0 && cards.length === faces.length && pairs.every(Boolean),
        reversed: layer === document.querySelector('.card-flight') };
    });
    assert.deepEqual(result, { paired: true, reversed: true });
    await flight.waitFor({ state: 'detached' });
    assert(await grid.isVisible());
    await select(open);
    await flight.waitFor({ state: 'detached' });
    assert(!await grid.isVisible());

    if (!mobile) {
      for (const bar of await bars.all()) {
        await bar.hover();
        await face.waitFor();
        assert.equal(await face.getAttribute('src'), await bar.getAttribute('data-print-src'));
        const r = await face.boundingBox();
        assert(r.x >= 0 && r.y >= 0 && r.x + r.width <= width && r.y + r.height <= 820);
      }
      await page.keyboard.press('Escape');
      assert.equal(await face.count(), 0);
      await page.locator('.lang-key:visible').click();
      await page.locator('#lang-menu a[hreflang="es"]').click();
      await page.waitForURL('**/es/cards');
      await names.focus();
      await page.keyboard.press('Tab');
      await face.waitFor();
      assert.match(await face.getAttribute('src'), /^\/editions\/es\//);
      await page.locator('[data-mode-set=machine]:visible').click();
      assert(await grid.isVisible());
      await page.locator('[data-mode-set=human]:visible').click();
      assert(!await grid.isVisible());
    }
    await select(names);
    await select(page.locator('.filt [data-d=Game]'));
    const shown = await page.locator('.clips a:visible').count();
    assert(shown > 0 && shown < urls.length);
    await select(page.locator('[aria-controls=grid]'));
    assert.equal(await page.locator('.posters li:visible').count(), shown);
    await flight.waitFor({ state: 'detached' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await select(open);
    assert.equal(await flight.count(), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    assert(await names.isChecked());
    assert.equal(await page.locator('.clips a:visible').count(), shown);
    const link = page.locator('.clips a[href$="/ashsong"]');
    if (mobile) {
      await link.scrollIntoViewIfNeeded();
      const session = await page.context().newCDPSession(page);
      const r = await link.boundingBox();
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + 22, y: r.y + 22 }] });
      await face.waitFor();
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await face.waitFor({ state: 'detached' });
      assert.equal(new URL(page.url()).pathname, '/cards');
    }
    await select(link);
    await page.waitForURL('**/cards/ashsong');
    await page.close();
    console.log(width, 'view, preview, filtering and opening a card passed');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
