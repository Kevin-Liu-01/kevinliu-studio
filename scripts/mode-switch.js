// node scripts/mode-switch.js <served build> [chromium|webkit]
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const [, , base, engine = 'chromium'] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
try {
  for (const [width, path] of [[1280, '/'], [390, '/about'], [320, '/es/cards']]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 812 }, deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    });
    const errors = [];
    page.setDefaultTimeout(16000);
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      window.effects = [];
      document.addEventListener('animationstart', e => {
        if (e.animationName.startsWith('tube-')) window.effects.push(e.animationName);
      });
    });
    const mode = async expected => {
      await page.waitForFunction(name => document.documentElement.dataset.mode === name, expected);
      assert.ok(await page.evaluate(name => [...document.querySelectorAll('[data-mode-set]')].every(el =>
        el.getAttribute('aria-pressed') === String(el.dataset.modeSet === name)), expected));
    };
    const open = async () => {
      if (mobile) await page.locator('#more').tap();
      await page.locator('.mode-switch:visible').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (mobile) await page.locator('#more-sheet').evaluate(sheet =>
        Promise.allSettled(sheet.getAnimations().map(a => a.finished)));
    };
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    if (path === '/') await page.waitForFunction(() => window.Gallery);
    await open();
    const track = page.locator('.mode-switch:visible').first();
    const thumb = track.locator('.mode-thumb');
    const human = track.locator('[data-mode-set=human]');
    const machine = track.locator('[data-mode-set=machine]');
    await mode('human');
    const initial = await track.boundingBox();
    const start = await thumb.boundingBox();
    const label = track.locator('.mode-ink .mode-name').first();
    const x = (await label.boundingBox()).x;
    const cx = start.x + start.width / 2, cy = start.y + start.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + start.width * .68, cy, { steps: 6 });
    const mid = await thumb.boundingBox();
    assert.ok(Math.abs(mid.x - start.x - start.width * .68) < 2, 'thumb follows pointer');
    assert.ok(Math.abs((await label.boundingBox()).x - x) < 1, 'labels stay still');
    await mode('human');
    await page.mouse.up();
    await mode('machine');
    await page.waitForFunction(() => window.effects.includes('tube-scan') && window.effects.includes('tube-open'));
    await page.waitForSelector('.mode-fx', { state: 'detached' });
    assert.deepEqual(await track.boundingBox(), initial);
    assert.ok(Math.abs((await thumb.boundingBox()).x - start.x - start.width) < 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (mobile) {
      const visible = await page.locator('#more-sheet .tk').evaluateAll(controls =>
        controls.every(b => getComputedStyle(b.firstElementChild).visibility === 'visible'));
      assert.ok(visible, 'the More sheet still shows its icons and language');
    }
    await machine.press('ArrowLeft');
    await mode('human');
    await page.waitForFunction(() => window.effects.includes('tube-off'));
    await page.waitForSelector('.mode-fx', { state: 'detached' });
    if (mobile) await human.tap();
    else await human.press('Space');
    await mode('machine');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await open();
    await mode('machine');
    assert.ok(!await page.evaluate(() => window.effects.includes('tube-open')), 'no flash on reload');
    const pause = page.locator(mobile ? '#more-sheet [data-proxy=pause]' : '#pause');
    await pause.click();
    await page.waitForSelector('html[data-paused]');
    await human.click();
    await mode('human');
    assert.equal(await page.locator('.mode-fx').count(), 0);
    await machine.click();
    await mode('machine');
    assert.ok(await page.evaluate(() => !document.getAnimations().some(a => a.animationName?.startsWith('tube-'))));
    await pause.click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await human.click();
    await mode('human');
    await machine.press('ArrowRight');
    await mode('machine');
    assert.equal(await page.locator('.mode-fx').count(), 0);
    assert.equal(await thumb.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    assert.deepEqual(errors, []);
    console.log(engine, width, path, 'drag, ink, keyboard, power effects, persistence and reduced motion passed');
    await page.close();
  }
} finally {
  await browser.close();
}
