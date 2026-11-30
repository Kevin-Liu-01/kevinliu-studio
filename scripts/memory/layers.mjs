// The phone wall's layer gate (docs/performance.md, Memory): a wall card on a touch screen costs one raster and no
// composited layer. Serve a build first, then
//   PLAYWRIGHT_CORE=<path to a playwright-core whose WebKit is installed> node scripts/memory/layers.mjs <base-url>
// WebKit at iPhone 15 Pro (393 x 852, DPR 3, touch) opens the wall, then scrolls it end to end twice, 700 px a step. At
// each step it reads the Inspector's LayerTree twice: 120 ms after the step (while pictures arrive) and settled. It fails
// (exit 1) when
//   - any composited layer belongs to a wall card (.wall > .pocket .card or inside one);
//   - the layer backing at any reading is 80 MB or more;
//   - the layer backing outside the page's root tiles and the deck and pack tiles moves more than 10% from its median at
//     any reading (it should be flat wherever the wall is scrolled), or the second pass differs from the first at the
//     same place (by 10% and 2 MB): the cost would follow scroll position or history. The root and the deck and pack
//     tiles are exempt: the root tiles its own coverage, which moves with each reading, and the tiles are not cards;
//   - any element of a resting wall card computes a filter, a will-change, a zoom, or a scaled face.
// It prints how much of the variation between places is the page's own root tiles and the deck and pack tiles, which
// are not cards. Masks on a card are counted and printed, not failed: unlayered, WebKit paints them in the page's raster.
// Local builds or previews only, never production. A protected preview takes VERCEL_OIDC_TOKEN or
// VERCEL_AUTOMATION_BYPASS_SECRET from the environment, as scripts/smoke.mjs does.
import fs from 'node:fs';
import { KEY } from '../../src/lib/state.mjs';
import { bypassHeaders } from '../lib/http.mjs';
if (!process.env.PLAYWRIGHT_CORE) { console.error('set PLAYWRIGHT_CORE to a playwright-core folder'); process.exit(2); }
const pw = await import(new URL('index.mjs', `file://${process.env.PLAYWRIGHT_CORE.replace(/\/?$/, '/')}`).href);
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!base) { console.error('usage: node scripts/memory/layers.mjs <base-url>'); process.exit(2); }
const out = process.argv[3];
const MB = (b) => +(b / 1048576).toFixed(1);

const browser = await pw.webkit.launch(process.env.WEBKIT_PATH ? { executablePath: process.env.WEBKIT_PATH } : {});
const ctx = await browser.newContext({ ...pw.devices['iPhone 15 Pro'] });
// the grounds animating, as a visitor who chose motion sees them
await ctx.addInitScript((k) => { try { localStorage.setItem(k, '0'); } catch {} }, KEY.pause);
// a protected preview's bypass header (scripts/lib/http.mjs), on requests to the build's own origin only
const bypass = bypassHeaders();
if (Object.keys(bypass).length) await ctx.route((u) => u.origin === new URL(base).origin, (route) => route.continue({ headers: { ...route.request().headers(), ...bypass } }));
const page = await ctx.newPage();
// the raw inspector protocol, through Playwright's in-process server page
const impl = page._connection && page._connection.toImpl ? page._connection.toImpl(page) : null;
const session = impl && impl.delegate && impl.delegate._session;
if (!session) { console.error('no inspector session: this playwright-core is not in-process'); process.exit(2); }
await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(4000);
await session.send('LayerTree.enable');

const WHERE = `function () {
  if (this.nodeType === 9 || this === document.documentElement) return 'root';
  const el = this.nodeType === 1 ? this : this.parentElement;
  if (!el) return 'other';
  if (el.closest('.wall > .pocket .card')) return 'card';
  if (el.closest('.wall > .pocket.tile')) return 'tile';
  return 'other';
}`;
async function read(label, y) {
  const { root } = await session.send('DOM.getDocument', { depth: 1 });
  const { layers } = await session.send('LayerTree.layersForNode', { nodeId: root.nodeId });
  const r = { label, y, layers: layers.length, total: 0, root: 0, tile: 0, card: 0, cardLayers: 0, cardWho: /** @type {string[]} */ ([]) };
  for (const l of layers) {
    const bytes = l.memory || 0;
    r.total += bytes;
    if (!l.nodeId) { r.root += bytes; continue; }
    let where = 'other';
    try {
      const { object } = await session.send('DOM.resolveNode', { nodeId: l.nodeId });
      where = (await session.send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: WHERE, returnByValue: true })).result.value;
    } catch { where = 'other'; }
    if (where === 'card') { r.card += bytes; r.cardLayers++; if (r.cardWho.length < 4) r.cardWho.push(`${l.compositedBounds.width}x${l.compositedBounds.height}`); }
    else if (where === 'tile') r.tile += bytes;
    else if (where === 'root') r.root += bytes;
  }
  return r;
}
const rows = [];
const take = async (label) => {
  const y = await page.evaluate(() => Math.round(scrollY));
  const r = await read(label, y);
  rows.push(r);
  if (out) fs.appendFileSync(out, JSON.stringify(r) + '\n');
  return r;
};
await take('rest');
const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (const pass of [1, 2]) for (const dir of [1, -1]) {
  for (let i = 0; i < 60; i++) {
    const y = await page.evaluate((d) => { scrollBy(0, d * 700); return scrollY; }, dir);
    await page.waitForTimeout(120); await take(`p${pass}-fresh`);
    await page.waitForTimeout(600); await take(`p${pass}-settled`);
    if ((dir > 0 && y >= max - 2) || (dir < 0 && y <= 2)) break;
  }
}
// what a resting wall card computes
const style = await page.evaluate(() => {
  const bad = []; let masks = 0;
  for (const card of document.querySelectorAll('.wall > .pocket .card')) {
    for (const el of [card, ...card.querySelectorAll('*')]) {
      const cs = getComputedStyle(el);
      const what = `${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '').split(' ')[0]}`;
      if (cs.filter && cs.filter !== 'none') bad.push(`${what} filter ${cs.filter.slice(0, 40)}`);
      if (cs.willChange && cs.willChange !== 'auto') bad.push(`${what} will-change ${cs.willChange}`);
      if (cs.zoom && cs.zoom !== '1') bad.push(`${what} zoom ${cs.zoom}`);
      if ((cs.webkitMaskImage && cs.webkitMaskImage !== 'none') || (cs.maskImage && cs.maskImage !== 'none')) masks++;
    }
    const face = card.querySelector('.body > .face');
    if (face) { const t = getComputedStyle(face).transform; if (t && t !== 'none' && !/^matrix\(1, 0, 0, 1,/.test(t)) bad.push(`face transform ${t}`); }
  }
  return { bad, masks, cards: document.querySelectorAll('.wall > .pocket .card').length };
});
await browser.close();

const fail = [];
const cardRows = rows.filter((r) => r.cardLayers > 0);
if (cardRows.length) fail.push(`${cardRows.length} readings hold wall-card layers (most ${Math.max(...cardRows.map((r) => r.cardLayers))}, e.g. ${cardRows[0].label} y=${cardRows[0].y}: ${cardRows[0].cardWho.join(', ')})`);
const peak = rows.reduce((a, r) => (r.total > a.total ? r : a));
if (MB(peak.total) >= 80) fail.push(`peak ${MB(peak.total)} MB at ${peak.label} y=${peak.y} (bar 80)`);
const byY = (p) => new Map(rows.filter((r) => r.label === `p${p}-settled`).map((r) => [r.y, r]));
const p1 = byY(1), p2 = byY(2);
// what the wall holds outside the exempt root and deck and pack tiles: flat at every reading, and pass 2 equals pass 1
const held = (r) => r.total - r.root - r.tile;
const sorted = rows.map(held).sort((a, c) => a - c), median = sorted[sorted.length >> 1];
const off = rows.filter((r) => Math.abs(held(r) - median) > median * 0.1);
if (off.length) fail.push(`${off.length} readings move more than 10% from the median ${MB(median)} MB outside the root and the tiles (e.g. ${off[0].label} y=${off[0].y}: ${MB(held(off[0]))} MB)`);
for (const [y, b] of p2) { const a = p1.get(y); if (a && Math.abs(held(b) - held(a)) > Math.max(held(a) * 0.1, 2 * 1048576)) fail.push(`y=${y}: the second pass holds ${MB(held(b))} MB outside the root and the tiles against ${MB(held(a))} MB`); }
for (const b of style.bad.slice(0, 12)) fail.push(`resting wall card: ${b}`);
const range = (k) => { const v = rows.map((r) => MB(r[k])); return `${Math.min(...v)}-${Math.max(...v)}`; };
console.log(`${rows.length} readings, ${style.cards} wall cards. Layers ${Math.min(...rows.map((r) => r.layers))}-${Math.max(...rows.map((r) => r.layers))}; backing ${range('total')} MB (root tiles ${range('root')}, deck and pack tiles ${range('tile')}, wall cards ${range('card')}, the rest ${MB(sorted[0])}-${MB(sorted[sorted.length - 1])}); peak ${MB(peak.total)} MB at ${peak.label} y=${peak.y}. Masks on wall cards: ${style.masks}.`);
if (fail.length) { console.log('FAIL\n  ' + fail.join('\n  ')); process.exit(1); }
console.log('PASS: no wall card holds a layer, the rest is flat and the same on both passes, peak under 80 MB, resting cards unfiltered and unzoomed');
