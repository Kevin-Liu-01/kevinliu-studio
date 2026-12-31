// On a served build, e.g. node scripts/arena/language-switch.js http://127.0.0.1:4912 chromium
// Exercise the actual language links, including the phone's More sheet.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { fieldEngine } from '../lib/field-engine.mjs';
import { createRules } from '../../public/battle/shared/rules.js';
import { address, DEFAULT, settings } from '../../src/battle/engine.js';

const [, , base, engine = 'chromium'] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const rules = createRules(await fieldEngine());
const match = rules.start(DEFAULT);
const config = settings('#mat=momiji', 'mat', match.seed);
const opening = address(rules, match, config);
match.act({ kind: 'item', item: 'overclock', target: 0 });
config.mode = 'arena';
const playing = address(rules, match, config);
for (let i = 0; i < 100 && match.phase !== 'over'; i++) match.step();
assert.equal(match.phase, 'over');
const result = address(rules, match, config);
assert.doesNotMatch(result, /resume=/, 'a shared result should still open as a replay');

const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
try {
  for (const width of [320, 390, 1280]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 844 }, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const bounds = () => page.locator('header.top,#board,#console').evaluateAll((els) =>
      els.map((el) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]));
    for (const hash of [opening, playing, result]) {
      const phase = hash === result ? 'result' : 'live';
      const start = hash === result ? hash + '&resume=1' : hash;
      // Always load a new document, even when the previous check used the same route.
      await page.goto(new URL('/es/battle/classic' + start, base).href);
      await page.waitForSelector('#app[data-phase=' + phase + ']');
      // The live phase includes the cinematic opening. Let that finish
      // before checking that an idle turn stays idle across a switch.
      await page.locator('#skip').waitFor({ state: 'hidden' });
      const before = await bounds();
      const active = await page.locator('.side[data-side=player] .fighter').elementHandle();
      const previous = await page.locator('#kit').textContent();
      if (mobile) await page.locator('[popovertarget=more-sheet]:visible').click();
      await page.locator('.lang-key:visible').first().click();
      await page.locator('#lang-menu a[lang=ja]').click();
      await page.waitForSelector('html[lang=ja] #app[data-phase=' + phase + ']');
      assert.ok(await active.evaluate(el => el.isConnected), 'same document and active fighter');
      assert.notEqual(await page.locator('#kit').textContent(), previous, 'live controls translated');
      assert.equal(new URL(page.url()).hash, hash, 'same field, teams, turn and actions');
      assert.ok(await page.locator('#skip').isHidden(), 'language change must not restart the deal or replay');
      assert.deepEqual(await bounds(), before, 'header, board and controls stay in place');
      assert.equal(await page.locator('#error').textContent(), '');
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(engine, width, 'opening hand, live arena and result preserved');
  }
} finally {
  await browser.close();
}
