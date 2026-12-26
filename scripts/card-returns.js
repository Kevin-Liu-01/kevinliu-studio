// node scripts/card-returns.js <served build> [chromium|webkit]
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const [, , base, engine = 'chromium'] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
const you = ['claude-of-tanks', 'agent-pets', 'bday-land'];
try {
  for (const width of [390, 1280]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 844 }, deviceScaleFactor: mobile ? 3 : 1,
      isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    });
    const errors = [];
    page.setDefaultTimeout(16000);
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.Gallery);
    const reset = async () => {
      assert.ok(await page.evaluate(you => Gallery.adopt({ you, rival: ['jarhead', 'elo', 'cotfly'], seed: 905 }), you));
      await page.waitForSelector('.you .well[data-waiting]', { state: 'detached' });
    };
    const check = async ids => {
      const state = await page.evaluate(() => ({
        team: Gallery.state.you, saved: JSON.parse(sessionStorage.getItem('kl:team')).you,
        dock: Array.from(document.querySelectorAll('.you .well .pic'), p => p.dataset.id),
        trips: document.querySelectorAll('#stage .returning').length,
      }));
      assert.deepEqual(state, { team: ids, saved: ids, dock: ids, trips: 0 });
    };
    await reset();
    // Measure both sides of a real press in its own task, even on a slow phone.
    await page.evaluate(() => {
      const pics = () => Array.from(document.querySelectorAll('.you .well .pic'));
      const before = pics(), boxes = before.map(p => p.getBoundingClientRect());
      document.addEventListener('gallery:team', () => {
        const flight = document.querySelector('#stage .returning');
        const after = [flight, ...pics()];
        window.lift = {
          same: flight?.firstElementChild === before[0] && pics().every((p, i) => p === before[i + 1]),
          start: after.every((p, i) => p && Math.abs(p.getBoundingClientRect().left - boxes[i].left) < 2),
          // A correctly placed picture can still be covered by the button behind it.
          visible: pics().every((p, i) => {
            const b = boxes[i + 1];
            return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('.pic') === p;
          }),
          slides: pics().filter(p => p.getAnimations().some(a => a.id === 'team-slide')).length,
          inert: flight && getComputedStyle(flight).pointerEvents === 'none',
          team: Gallery.state.you,
        };
      }, { once: true });
    });
    const slot = page.locator('.you .well').first();
    if (mobile) await slot.tap();
    else await slot.click();
    assert.deepEqual(await page.evaluate(() => window.lift), {
      same: true, start: true, visible: true, slides: 2, inert: true, team: you.slice(1),
    });
    await page.waitForSelector('.returning', { state: 'detached' });
    await check(you.slice(1));
    await page.locator('.toast-act').click();
    await check(you);

    // Remove the middle, interrupt the slide, then Undo before landing.
    const interrupted = await page.evaluate(() => {
      const slots = document.querySelectorAll('.you .well');
      slots[1].click();
      const moving = slots[1].querySelector('.pic');
      const slide = moving.getAnimations().find(a => a.id === 'team-slide');
      slide.pause();
      slide.currentTime = 100;
      const from = moving.getBoundingClientRect().left;
      slots[1].click();
      const trip = document.querySelector('#stage .returning [data-id="bday-land"]');
      const drift = Math.abs(trip.getBoundingClientRect().left - from);
      const team = Gallery.state.you;
      document.querySelector('.toast-act').click();
      return { team, drift };
    });
    assert.deepEqual(interrupted.team, you.slice(0, 1));
    assert.ok(interrupted.drift < 2, JSON.stringify(interrupted));
    await check([you[0], you[2]]);

    await reset();
    // Removing the trailing card must leave the one ahead of it mid-slide.
    const jump = await page.evaluate(() => {
      const slots = document.querySelectorAll('.you .well');
      slots[0].click();
      const ahead = slots[0].querySelector('.pic');
      const slide = ahead.getAnimations().find(a => a.id === 'team-slide');
      slide.pause();
      slide.currentTime = 95;
      const x = ahead.getBoundingClientRect().left;
      slots[1].click();
      return Math.abs(ahead.getBoundingClientRect().left - x);
    });
    assert.ok(jump < 2, 'untouched card jumped ' + jump + 'px');
    await reset();

    // The flight must use this visit's order, including a different row on a phone.
    const card = page.locator('#card-claude-of-tanks');
    await card.press('Shift+ArrowRight');
    await page.waitForSelector('.wall[data-sorted]');
    await card.evaluate(c => Promise.all(c.parentElement.getAnimations().map(a => a.finished)));
    await card.evaluate(c => c.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const home = await card.evaluate(c => {
      const target = c.parentElement.getBoundingClientRect();
      document.querySelector('.you .well').click();
      const trip = document.querySelector('.returning');
      const animation = trip.getAnimations()[0];
      animation.pause();
      animation.currentTime = animation.effect.getTiming().duration - .01;
      const end = trip.getBoundingClientRect();
      animation.finish();
      return Math.abs(end.left + end.width / 2 - target.left - target.width / 2) < 2 &&
        end.top > target.top && end.bottom < target.bottom;
    });
    assert.ok(home, 'lands inside the reordered card');
    await reset();
    await page.evaluate(() => scrollTo(0, 1750));
    await page.waitForFunction(() => scrollY === 1750);
    await slot.click();
    await page.waitForSelector('.returning', { state: 'detached' });
    await check(you.slice(1));
    assert.equal(await page.evaluate(() => scrollY), 1750);

    await reset();
    await page.evaluate(() => Gallery.openInspect('claude-of-tanks'));
    await page.locator('#inspect .addbtn').click();
    await check(you.slice(1));
    await page.evaluate(() => Gallery.closeInspect());
    await page.waitForSelector('html[data-lens]', { state: 'detached' });
    await reset();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await slot.click();
    await check(you.slice(1));
    assert.equal(await page.evaluate(() => document.getAnimations().some(a => a.id === 'team-slide')), false);
    assert.deepEqual(errors, []);
    console.log(engine, width, 'team returns, slides, rapid removal, Undo, reordered wall, scroll, lens and reduced motion passed');
    await page.close();
  }
} finally {
  await browser.close();
}
