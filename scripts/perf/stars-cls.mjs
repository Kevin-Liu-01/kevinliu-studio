// The live star swap moves nothing (src/scripts/stars.js, Card.astro). Serve a build first (scripts/perf/serve.mjs),
// then
//   PLAYWRIGHT_CORE=<playwright-core folder> node scripts/perf/stars-cls.mjs <base-url>
// Chromium (WebKit reports no layout-shift entries), at 393 x 659 (touch) and 1440 x 900. /api/stars is answered by the
// test, held until the card's numbers are on screen, so the swap happens where a shift would count:
//   - live counts that change a card's count within its room (584 → 640), its unit (1 → 2: "GitHub star" → "GitHub
//     stars") and its digits (274 → 301): the page shows the live count, its unit agrees, its receipt takes the
//     answer's day, the count's unit stays where it was to the pixel, and the layout shift after the answer is 0;
//   - GitHub's failures as the endpoint passes them on (a 503, a body that is not a map): the build's count stays;
//   - the Machine view's twin keeps the build's dated count and receipt;
//   - at 1440, the wall's lens: a lens open when the answer comes shows the live count, and so does the same card's lens
//     lifted again (its record was written before the answer).
// Exits 1 on any failure.
const pw = await import(new URL('index.mjs', `file://${(process.env.PLAYWRIGHT_CORE ?? '').replace(/\/?$/, '/')}`).href);
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!base) { console.error('usage: node scripts/perf/stars-cls.mjs <base-url>'); process.exit(2); }
const BAKE = (await import('../../src/lib/stars.gen.mjs')).default;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2099-01-02';
const LIVE = { ...Object.fromEntries(Object.entries(BAKE.stars).map(([id, [n]]) => [id, n])), 'claude-of-tanks': 640, shirushi: 2, katagami: 301 };
const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const browser = await pw.chromium.launch({ headless: true, args: ['--disable-3d-apis', '--disable-webgl'] });

/** a page whose /api/stars waits for release() */
async function open(path, [w, h, touch], answer) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: touch ? 3 : 1, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => {
    window.__shifts = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__shifts.push({ v: e.value, t: e.startTime, n: e.sources?.map((s) => s.node?.nodeName + '.' + (s.node?.className ?? '')).join(' ') }); }).observe({ type: 'layout-shift', buffered: true });
  });
  let release;
  const held = new Promise((r) => { release = r; });
  await ctx.route('**/api/stars', async (route) => { await held; await route.fulfill(answer); });
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  return { ctx, page, release };
}
const shiftsAfter = (page, t) => page.evaluate((t) => window.__shifts.filter((s) => s.t >= t), t);
const now = (page) => page.evaluate(() => performance.now());

const CARDS = [['claude-of-tanks', 640, 'GitHub stars'], ['shirushi', 2, 'GitHub stars'], ['katagami', 301, 'GitHub stars']];
for (const size of [[393, 659, true], [1440, 900, false]]) {
  const tag = `${size[0]}`;
  for (const [id, want, unitWant] of CARDS) {
    const { ctx, page, release } = await open(`/cards/${id}`, size, { status: 200, contentType: 'application/json', body: JSON.stringify({ at: AT, live: true, stars: LIVE }) });
    const el = page.locator(`data[data-stars="${id}"]`);
    await el.scrollIntoViewIfNeeded();
    await sleep(400);
    const before = await el.evaluate((d) => { const u = d.nextElementSibling.getBoundingClientRect(), b = d.getBoundingClientRect(); return { text: d.textContent, ux: u.x, uy: u.y, bx: b.x, by: b.y, bw: b.width, code: d.closest('details').querySelector('code').textContent }; });
    check(before.text === String(BAKE.stars[id][0]), `${tag} ${id}: the build's count first (${before.text})`);
    const t = await now(page);
    release();
    await page.waitForFunction(([id, want]) => document.querySelector(`data[data-stars="${id}"]`)?.value === String(want), [id, want], { timeout: 5000 }).catch(() => {});
    await sleep(600);
    const after = await el.evaluate((d) => { const u = d.nextElementSibling.getBoundingClientRect(), b = d.getBoundingClientRect(); return { text: d.textContent, unit: d.nextElementSibling.textContent, ux: u.x, uy: u.y, bx: b.x, by: b.y, bw: b.width, code: d.closest('details').querySelector('code').textContent }; });
    const shifts = await shiftsAfter(page, t);
    check(after.text === new Intl.NumberFormat('en').format(want), `${tag} ${id}: the live count (${after.text})`);
    check(after.unit === unitWant, `${tag} ${id}: the unit agrees (${after.unit})`);
    check(after.code.endsWith(`(${AT})`), `${tag} ${id}: the receipt takes the answer's day`);
    check(after.ux === before.ux && after.uy === before.uy && after.bx === before.bx && after.by === before.by && after.bw === before.bw, `${tag} ${id}: the count's box and its unit stay put (unit ${before.ux},${before.uy} → ${after.ux},${after.uy}; box ${before.bw} → ${after.bw})`);
    check(shifts.reduce((a, s) => a + s.v, 0) === 0, `${tag} ${id}: no layout shift after the answer (${JSON.stringify(shifts)})`);
    const twin = await page.locator('.cp-facts li.mx').textContent();
    check(twin.includes(`${BAKE.stars[id][0]} GitHub star`) && twin.includes(`(${BAKE.stars[id][1]})`), `${tag} ${id}: the Machine view keeps the build's dated count`);
    const total = await page.evaluate(() => window.__shifts.reduce((a, s) => a + s.v, 0));
    console.log(`     ${tag} ${id}: the page's whole CLS ${total.toFixed(4)}`);
    await ctx.close();
  }
  for (const [name, answer] of [['a 503', { status: 503, body: 'unavailable' }], ['a body that is not a map', { status: 200, contentType: 'application/json', body: '{"message":"nope"}' }]]) {
    const { ctx, page, release } = await open('/cards/claude-of-tanks', size, answer);
    await page.locator('data[data-stars]').scrollIntoViewIfNeeded();
    const t = await now(page);
    release();
    await sleep(1200);
    const text = await page.locator('data[data-stars]').textContent();
    check(text === String(BAKE.stars['claude-of-tanks'][0]), `${tag} on ${name}: the build's count stays (${text})`);
    check((await shiftsAfter(page, t)).length === 0, `${tag} on ${name}: no layout shift`);
    await ctx.close();
  }
}

// the wall's lens at 1440
{
  const { ctx, page, release } = await open('/', [1440, 900, false], { status: 200, contentType: 'application/json', body: JSON.stringify({ at: AT, live: true, stars: LIVE }) });
  const fig = () => page.evaluate(() => { const f = document.querySelector('.fig[data-stat="atk"]'); return f && f.isConnected ? { b: f.querySelector('b').textContent, unit: f.querySelector('.unit').textContent, code: f.querySelector('code').textContent } : null; });
  await page.waitForFunction(() => !!globalThis.__sheetDrop && !!globalThis.MARKUP?.__stars, null, { timeout: 15000 }).catch(() => {});
  const lift = async (id) => { await page.locator(`.wall [data-id="${id}"]`).first().click(); await page.waitForFunction(() => !!document.querySelector('.fig[data-stat="atk"]'), null, { timeout: 8000 }); await sleep(500); };
  await lift('claude-of-tanks');
  const first = await fig();
  check(first?.b === String(BAKE.stars['claude-of-tanks'][0]) && first.code.endsWith(`(${BAKE.stars['claude-of-tanks'][1]})`), `lens: the build's count and day before the answer (${JSON.stringify(first)})`);
  release();
  await sleep(1000);
  const open1 = await fig();
  check(open1?.b === '640' && open1.code.endsWith(`(${AT})`), `lens: the open lens takes the live count (${open1?.b})`);
  await page.keyboard.press('Escape');
  await sleep(600);
  await lift('claude-of-tanks');
  const again = await fig();
  check(again?.b === '640', `lens: lifted again, the live count (${again?.b})`);
  await page.keyboard.press('Escape');
  await sleep(600);
  await lift('shirushi');
  const one = await fig();
  check(one?.b === '2' && one.unit === 'GitHub stars', `lens: 1 → 2 takes the plural unit (${JSON.stringify(one)})`);
  await ctx.close();
}

await browser.close();
console.log(fails.length ? `\nstars-cls: ${fails.length} FAILED` : '\nstars-cls: all pass');
process.exit(fails.length ? 1 : 0);
