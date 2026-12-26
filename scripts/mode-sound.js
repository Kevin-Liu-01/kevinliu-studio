// node scripts/mode-sound.js <served build> [chromium|webkit]
// Observe the actual samples reaching each output. Leave playback intact.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const [, , base, engine = 'chromium'] = process.argv;
const pw = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
const samples = {};
for (const [direction, key] of [['on', 'machine'], ['off', 'human']]) {
  const data = readFileSync(new URL('../src/audio/crt-' + direction + '.mp3', import.meta.url));
  samples[data.toString('base64')] = key;
}

try {
  for (const [width, path] of [[1280, '/'], [390, '/about'], [390, '/es/cards/claude-of-tanks']]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: 844 }, hasTouch: mobile, isMobile: mobile, serviceWorkers: 'block',
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(samples => {
      window.heard = [];
      window.oldCue = 0;
      document.addEventListener('cue', e => { if (e.detail.id === 'ui.mode') window.oldCue++; });
      const buffers = new WeakMap();
      const decode = AudioContext.prototype.decodeAudioData;
      AudioContext.prototype.decodeAudioData = function (bytes, ...rest) {
        const name = bytes.byteLength < 5000 && samples[btoa(String.fromCharCode(...new Uint8Array(bytes)))];
        const result = decode.call(this, bytes, ...rest);
        if (name) result.then(buffer => buffers.set(buffer, name));
        return result;
      };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        const name = buffers.get(this.buffer);
        const result = start.apply(this, args);
        if (name && this.context.state === 'running') window.heard.push(name);
        return result;
      };
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        const name = samples[this.src.split(',')[1]];
        if (name) this.addEventListener('playing', () => window.heard.push(name), { once: true });
        return play.apply(this, args);
      };
    }, samples);
    await page.goto(base + path, { waitUntil: 'load' });
    if (!mobile) await page.waitForFunction(() => window.Sound);
    if (mobile) await page.locator('#more').tap();
    const track = page.locator('.mode-switch:visible').first();
    await track.hover();
    const human = track.locator('[data-mode-set=human]');
    const machine = track.locator('[data-mode-set=machine]');
    const speaker = page.locator(mobile ? '#more-sheet [data-proxy=sound]' : '#sound');
    const expected = [];
    const check = async (mode, audible = true) => {
      if (audible) expected.push(mode);
      await page.waitForFunction(([mode, n]) => document.documentElement.dataset.mode === mode &&
        window.heard.length >= n, [mode, expected.length]);
      await page.waitForTimeout(200);
      assert.deepEqual(await page.evaluate(() => window.heard), expected);
      assert.equal(await page.evaluate(() => window.oldCue), 0);
    };
    await check('human', false);
    if (mobile) await machine.tap();
    else await machine.click();
    await check('machine');
    await machine.press('ArrowRight');
    await check('machine', false);
    await machine.press('ArrowLeft');
    await check('human');
    if (!mobile) {
      const r = await track.locator('.mode-thumb').boundingBox();
      const drag = async (from, to) => {
        const y = r.y + r.height / 2;
        await page.mouse.move(r.x + from * r.width, y);
        await page.mouse.down();
        await page.mouse.move(r.x + to * r.width, y, { steps: 6 });
        await page.mouse.up();
      };
      await drag(.5, .8);
      await check('human', false);
      await drag(.5, 1.4);
      await check('machine');
      await drag(1.5, .6);
      await check('human');
    }
    // Clicking the selected thumb dispatches one synthetic click to commit.
    await human.press('Space');
    await check('machine');
    await speaker.click();
    await human.click();
    await check('human', false);
    await speaker.click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await machine.click();
    await check('machine');
    await page.reload({ waitUntil: 'load' });
    expected.length = 0;
    await check('machine', false);
    assert.deepEqual(errors, []);
    console.log(engine, path, 'both samples, no duplicate, mute, explicit opt-in and silent reload passed');
    await page.close();
  }
} finally {
  await browser.close();
}
