// node scripts/card-arrivals.js <served build> [chromium|webkit]
// Hold the sharp frames off the network until the first print is on screen.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const [, , base, engine = 'chromium'] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
try {
  for (const width of [390, 1280]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 844 }, deviceScaleFactor: mobile ? 3 : 1,
      isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    });
    const errors = [];
    page.setDefaultTimeout(18000);
    page.on('pageerror', e => errors.push(e.message));
    let gate = Promise.withResolvers();
    await page.route('**/frames/*.webp*', async route => {
      await gate.promise;
      await route.continue().catch(() => {});
    });
    const checkPrint = async (y, selector) => {
      await page.waitForSelector(selector);
      await page.waitForFunction(y => scrollY === y, y);
      const read = () => page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
        const r = node.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0;
      }).map(rim => {
        const strip = rim.querySelector('.bk');
        const rect = strip.getBoundingClientRect();
        const bg = getComputedStyle(strip).backgroundImage;
        return {
          id: rim.dataset.rk, box: [rect.x, rect.y, rect.width, rect.height],
          painted: bg.includes('data:image/'), sharp: bg.includes('/frames/') && rim.hasAttribute('data-sharp'),
        };
      }));
      const before = await read();
      assert.ok(before.length && before.every(r => r.painted), JSON.stringify(before));
      gate.resolve();
      await page.waitForFunction(s => Array.from(document.querySelectorAll(s)).every(r => {
        const b = r.getBoundingClientRect();
        return b.top >= innerHeight || b.bottom <= 0 || r.hasAttribute('data-sharp');
      }), selector);
      const after = await read();
      assert.ok(after.every(r => r.sharp));
      const boxes = list => list.map(({ id, box }) => [id, box]);
      assert.deepEqual(boxes(after), boxes(before));
      assert.equal(await page.evaluate(() => scrollY), y);
    };

    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    const wall = '.wall .rim[data-bake]';
    await checkPrint(0, wall);
    await page.waitForFunction(() => window.Gallery);
    await page.evaluate(() => {
      window.badLandings = [];
      window.tracked = 0;
      const sample = () => {
        for (const w of document.querySelectorAll('.you .well.full')) {
          if (Number(getComputedStyle(w.querySelector('.plus')).opacity)) window.badLandings.push('plus');
          if (!w.classList.contains('due') && Number(getComputedStyle(w.querySelector('.pic')).opacity) < 1)
            window.badLandings.push('portrait');
        }
        const { top, right } = document.querySelector('.dock .you').getBoundingClientRect();
        for (const c of document.querySelectorAll('.stage > .card,.stage > .pack-print')) {
          const box = c.getBoundingClientRect();
          if (box.bottom < top || box.width > 95 || box.left >= right) continue;
          window.tracked++;
          if (Number(getComputedStyle(c).opacity) !== 1) window.badLandings.push('flight');
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.locator('.you .well').first().click();
    await page.waitForSelector('.you .well.due');
    await page.waitForSelector('.well.due', { state: 'detached' });
    assert.equal(await page.locator('.you .well.full .pic').count(), 3);
    const landing = await page.evaluate(() => [window.tracked, window.badLandings]);
    assert.ok(landing[0], 'tracked an incoming card at the dock');
    assert.deepEqual(landing[1], []);
    // On desktop the last rival turns after its due marker clears. A press
    // on Pack during that turn skips the opening and consumes the press.
    await page.waitForSelector('#pack.open', { state: 'detached' });
    // A second tap during a deal should finish it, never remove the new card.
    await page.locator('#pack').click();
    await page.waitForSelector('.you .well.due');
    await page.locator('.you .well').first().click();
    await page.waitForSelector('.well.due', { state: 'detached' });
    assert.equal(await page.locator('.you .well.full .pic').count(), 3);
    assert.equal(await page.locator('.stage > .pack-print,.stage > .card').count(), 0);
    await page.evaluate(() => scrollTo(0, 1450));
    await page.locator('#play').click();
    // the pixel battle, or the 3D one once it asks for a move (its field takes longer to load)
    await page.waitForSelector('#app[data-phase=live], main.duel[data-phase=command]', { timeout: 60000 });
    gate = Promise.withResolvers();
    await page.locator('header .brand').click({ noWaitAfter: true });
    await page.waitForFunction(() => window.Gallery && location.pathname === '/');
    await checkPrint(1450, wall);
    gate = Promise.withResolvers();
    await page.goto(base + '/cards/claude-of-tanks', { waitUntil: 'domcontentloaded' });
    await checkPrint(0, '.stand .rim[data-bake]');
    assert.deepEqual(errors, []);
    console.log(engine, width, 'cold load, solid deal, battle return and card page pass');
    await page.close();
  }
} finally {
  await browser.close();
}
