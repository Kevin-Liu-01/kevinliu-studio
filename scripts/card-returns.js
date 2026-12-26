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
        trips: document.querySelectorAll('#stage .returning, #stage .restoring').length,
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
    // Undo after landing must publish only the final order. Check that
    // both neighbours cover the old slots while moving to the right.
    await page.evaluate(() => {
      const slots = [...document.querySelectorAll('.you .well')];
      const portraits = slots.slice(0, 2).map(s => s.querySelector('.pic'));
      const boxes = slots.map(s => s.getBoundingClientRect());
      const target = document.querySelector('#card-claude-of-tanks').parentElement.getBoundingClientRect();
      window.orders = [];
      document.addEventListener('gallery:team', ({ detail }) => window.orders.push(detail.you));
      document.addEventListener('gallery:team', () => {
        const flight = document.querySelector('#stage .restoring');
        const start = flight.getBoundingClientRect();
        const hidden = s => getComputedStyle(s).opacity === '0';
        window.restore = {
          origin: start.top > target.top && start.bottom < target.bottom &&
            Math.abs(start.left + start.width / 2 - target.left - target.width / 2) < 2,
          moving: portraits.every((p, i) => {
            const b = boxes[i];
            return p.parentElement === slots[i + 1] && Math.abs(p.getBoundingClientRect().left - b.left) < 2 &&
              p.getAnimations().some(a => a.id === 'team-slide') &&
              document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('.pic') === p;
          }),
          solid: hidden(slots[0].querySelector('.pic')) && !hidden(flight) &&
            slots.every(s => hidden(s.querySelector('.plus'))),
        };
      }, { once: true });
    });
    const undo = page.locator('.toast-act');
    if (mobile) await undo.tap();
    else await undo.click();
    assert.deepEqual(await page.evaluate(() => [window.orders, window.restore]),
      [[you], { origin: true, moving: true, solid: true }]);
    await page.waitForSelector('.restoring, .you [data-waiting]', { state: 'detached' });
    await check(you);
    assert.ok(await page.evaluate(() => [...document.querySelectorAll('.you .well')].every(s =>
      !s.style.zIndex && getComputedStyle(s.querySelector('.pic')).opacity === '1')));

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
      const flight = trip.parentElement.getAnimations()[0];
      flight.pause();
      flight.currentTime = 135;
      const before = trip.getBoundingClientRect();
      document.querySelector('.toast-act').click();
      const restored = document.querySelector('.restoring .pic');
      const start = restored.getBoundingClientRect();
      const jump = Math.hypot(start.x - before.x, start.y - before.y);
      const arrive = restored.parentElement.getAnimations()[0];
      arrive.pause();
      arrive.currentTime = arrive.effect.getTiming().duration - .01;
      const end = restored.getBoundingClientRect(), slot = slots[1].getBoundingClientRect();
      arrive.finish();
      return { team, drift, jump, reused: restored === trip, offset: Math.hypot(end.x - slot.x, end.y - slot.y) };
    });
    assert.deepEqual(interrupted.team, you.slice(0, 1));
    assert.ok(interrupted.reused && interrupted.drift < 2 && interrupted.jump < 2 && interrupted.offset < 2,
      JSON.stringify(interrupted));
    // The earlier removal still travels home independently.
    await page.waitForSelector('.restoring, .returning', { state: 'detached' });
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
    const above = await page.evaluate(() => {
      document.querySelector('.toast-act').click();
      return document.querySelector('.restoring').getBoundingClientRect().bottom < 0;
    });
    assert.ok(above);
    await page.waitForSelector('.restoring', { state: 'detached' });
    assert.equal(await page.evaluate(() => scrollY), 1750);
    await check(you);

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
    await undo.click();
    await check(you);
    assert.equal(await page.evaluate(() => document.getAnimations().some(a => a.id === 'team-slide')), false);
    assert.deepEqual(errors, []);
    console.log(engine, width, 'team returns, slides, rapid removal, Undo, reordered wall, scroll, lens and reduced motion passed');
    await page.close();
  }
} finally {
  await browser.close();
}
