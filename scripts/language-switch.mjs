// Run against a served build. Scroll while the header is offscreen and
// use the lens's own language picker while the rest of the wall is inert.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const [, , base, engine = 'chromium'] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs').href);
const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
try {
  for (const width of [390, 1280]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 750 }, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    });
    const errors = [];
    page.setDefaultTimeout(12000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.text().includes('Language unavailable')) console.log(m.text()); });
    await page.goto(new URL('/?theme=light', base).href);
    await page.waitForFunction(() => globalThis.Gallery);
    assert.ok(await page.evaluate(() => globalThis.Gallery.adopt({
      you: ['claude-of-tanks', 'agent-pets', 'bday-land'], rival: ['jarhead', 'elo', 'cotfly'], seed: 905,
    })));
    await page.evaluate(() => scrollTo(0, 200));
    const y = await page.evaluate(() => scrollY);
    const card = await page.locator('#card-claude-of-tanks').elementHandle();
    const switchTo = lang => page.locator('a[hreflang="' + lang + '"]').evaluate(a => a.click());
    await switchTo('es');
    await page.waitForSelector('html[lang=es]');
    assert.equal(await page.evaluate(() => scrollY), y);
    assert.ok(await card.evaluate(el => el.isConnected));
    await page.evaluate(() => globalThis.Gallery.openInspect('claude-of-tanks'));
    await page.waitForFunction(() => globalThis.Gallery.lensSettled);
    await page.locator('button[data-show=frame]').click();
    await page.locator('#inspect [data-frame]').nth(1).click();
    await page.waitForFunction(() => document.getElementById('lifted')?.getAttribute('data-bd') !== 'ex');
    const rim = await page.locator('#lifted .rim').first().elementHandle();
    const frame = await page.locator('#lifted').getAttribute('data-bd');
    const row = await page.locator('#inspect details.mv').first().elementHandle();
    await row.evaluate(el => new Promise(resolve => {
      el.addEventListener('toggle', resolve, { once: true });
      el.open = true;
    }));
    const positions = () => page.evaluate(() => [scrollY, document.getElementById('inspect')?.scrollTop,
      document.querySelector('#inspect .sheet-body')?.scrollTop]);
    // Interrupt the move preview's own scroll-into-view before measuring.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
      for (const node of document.querySelectorAll('#inspect, #inspect .sheet-body'))
        if (getComputedStyle(node).overflowY === 'auto') node.scrollTo({ top: 106, behavior: 'instant' });
      requestAnimationFrame(resolve);
    })));
    const before = await positions();
    const name = () => page.locator('#lifted .mn').first().textContent();
    for (const lang of ['ja', 'de', 'en', 'fr']) {
      const old = await name();
      await page.locator('.lens-language').click();
      await page.locator('#lang-menu [lang=' + lang + ']').click();
      await page.waitForSelector('html[lang=' + lang + ']');
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.ok(await rim.evaluate(el => el.isConnected), 'original frame stayed mounted');
      assert.ok(await row.evaluate(el => el.isConnected && el.open), 'move stays expanded');
      assert.equal(await page.locator('#lifted').getAttribute('data-bd'), frame);
      assert.notEqual(await name(), old);
      assert.equal(await name(), await page.locator('#card-claude-of-tanks .mn').first().textContent());
      assert.deepEqual(await positions(), before);
      assert.equal(new URL(page.url()).pathname, (lang === 'en' ? '' : '/' + lang) + '/cards/claude-of-tanks');
    }
    await page.locator('#inspect .close').click();
    await page.waitForURL(new URL('/fr?theme=light', base).href);
    assert.equal(await page.evaluate(() => scrollY), y);
    assert.ok(await card.evaluate(el => el.isConnected));
    assert.equal(await card.getAttribute('data-bd'), frame);
    assert.equal(new URL(await page.evaluate(() => globalThis.Gallery.state.battle)).pathname, '/fr/battle');

    for (const path of ['/cards', '/cards/claude-of-tanks', '/launches', '/about', '/photography']) {
      await page.goto(new URL(path + '?theme=dark', base).href);
      const main = await page.locator('main').elementHandle();
      if (path === '/photography') await page.fill('input[name=when]', 'Friday');
      if (path === '/cards') await page.locator('.filt button').nth(1).click();
      // The photo links live in the footer. Exercise the lower boundary
      // where a late image decode or shorter page could clamp the offset.
      await page.evaluate(() => window.scrollTo(0, document.querySelector('.langs') ? document.body.scrollHeight : 265));
      const top = await page.evaluate(() => scrollY);
      await switchTo('ko');
      await switchTo('ja');
      await page.waitForSelector('html[lang=ja]');
      await page.evaluate(() => document.fonts.ready.then(() => null));
      assert.ok(await main.evaluate(el => el.isConnected), path + ' kept its main element');
      assert.equal(new URL(page.url()).pathname, '/ja' + path);
      assert.equal(new URL(page.url()).search, '?theme=dark');
      assert.equal(await page.evaluate(() => scrollY), top, path);
      if (path === '/photography') assert.equal(await page.inputValue('input[name=when]'), 'Friday');
      if (path === '/cards') assert.equal(await page.locator('.filt button').nth(1).getAttribute('aria-pressed'), 'true');
    }
    assert.deepEqual(errors, []);
    console.log(engine, width, 'wall, alternate frame, open move and scroll preserved');
    await page.close();
  }
} finally {
  await browser.close();
}
