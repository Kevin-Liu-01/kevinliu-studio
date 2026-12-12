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
//   - any element of a resting wall card computes a filter, a will-change, a zoom, or a scaled face;
//   - over ten touch lifts and drops (two cards in turn): a held card adds layers anywhere but on itself, the page holds
//     120 MB or more while it is held, or once it is home any wall card keeps a layer, the layer count or the live
//     surfaces differ from before the lifts, or the tenth drop holds more than the first;
//   - lifting and dropping nine cards down the whole wall (every third, scrolled to in turn), any drop leaves a wall-card
//     layer, or more layers, bytes (outside the root and the tiles) or live surfaces than before that card's lift; or,
//     a second card lifted while the first is still on its way home, the first keeps a layer.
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
  if (el.closest('[data-gate-lift]')) return 'lifted';
  if (el.closest('[data-gate-prev]')) return 'prev';
  if (el.closest('.wall > .pocket .card')) return 'card';
  if (el.closest('.wall > .pocket.tile')) return 'tile';
  return 'other';
}`;
async function read(label, y) {
  const { root } = await session.send('DOM.getDocument', { depth: 1 });
  const { layers } = await session.send('LayerTree.layersForNode', { nodeId: root.nodeId });
  const r = { label, y, layers: layers.length, total: 0, root: 0, tile: 0, card: 0, cardLayers: 0, cardWho: /** @type {string[]} */ ([]), lifted: 0, liftedLayers: 0, prevLayers: 0, live: -1 };
  for (const l of layers) {
    const bytes = l.memory || 0;
    r.total += bytes;
    if (!l.nodeId) { r.root += bytes; continue; }
    let where = 'other';
    try {
      const { object } = await session.send('DOM.resolveNode', { nodeId: l.nodeId });
      where = (await session.send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: WHERE, returnByValue: true })).result.value;
    } catch { where = 'other'; }
    if (where === 'lifted') { r.lifted += bytes; r.liftedLayers++; continue; }
    if (where === 'prev') { r.prevLayers++; r.cardLayers++; r.card += bytes; continue; }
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
// a touch lifts a card (the 300 ms hold that starts a drag) and lets it go, ten times, two cards in turn: the lifted
// card may print live while it is held, only it may add layers, and once it is home everything is as it was
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1200);
const lift = { before: await read('lift-before', 0), held: /** @type {any[]} */ ([]), after: /** @type {any[]} */ ([]), surfaces: /** @type {number[]} */ ([]) };
const surfaces = () => page.evaluate(() => { const G = /** @type {any} */ (self).Ground; return G && G.surfaces ? G.surfaces.size : -1; });
const surf0 = await surfaces();
for (let i = 0; i < 10; i++) {
  const at = await page.evaluate((k) => {
    const vh = innerHeight;
    const on = [...document.querySelectorAll('.wall > .pocket .card')].filter((c) => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.bottom <= vh * 0.8; });
    const c = /** @type {HTMLElement} */ (on[k % on.length] || document.querySelector('.wall > .pocket .card'));
    // the lifted card's stack is the card and its pocket (raised while it is held)
    /** @type {HTMLElement} */ (c.parentElement).setAttribute('data-gate-lift', '');
    const r = c.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 3;
    c.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    return { x, y };
  }, i);
  await page.waitForTimeout(700);
  const held = await read(`lift${i}-held`, 0); held.live = await surfaces(); lift.held.push(held);
  await page.evaluate(({ x, y }) => {
    const c = /** @type {HTMLElement} */ (document.querySelector('[data-gate-lift] .card'));
    // a lift that ends where it began is a tap, which opens the lens (cards pin 78c617553, W-P4): the drop moves 12 px
    c.dispatchEvent(new PointerEvent('pointermove', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: y + 12, bubbles: true, cancelable: true }));
    c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 0, clientX: x, clientY: y + 12, bubbles: true, cancelable: true }));
  }, at);
  await page.waitForTimeout(1200);
  const after = await read(`lift${i}-after`, 0); lift.after.push(after); lift.surfaces.push(await surfaces());
  await page.evaluate(() => { const c = document.querySelector('[data-gate-lift]'); if (c) c.removeAttribute('data-gate-lift'); });
  if (out) { fs.appendFileSync(out, JSON.stringify(held) + '\n'); fs.appendFileSync(out, JSON.stringify(after) + '\n'); }
}

// many cards: every third card down the whole wall (nine of 26), each scrolled to, lifted, held and dropped; and a
// hand-off, a second card lifted while the first is still on its way home, so the pool frees its previous card
const touch = (type, i, at) => page.evaluate(({ type, i, at }) => {
  const c = /** @type {HTMLElement} */ (document.querySelectorAll('.wall > .pocket .card')[i]);
  let x = at && at.x, y = at && at.y;
  if (!at) { const r = c.getBoundingClientRect(); x = r.x + r.width / 2; y = r.y + r.height / 3; }
  // a drop moves 12 px first: a lift let go where it began is a tap, which opens the lens (cards pin 78c617553, W-P4)
  if (type === 'pointerup') { y += 12; c.dispatchEvent(new PointerEvent('pointermove', { pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: y, bubbles: true, cancelable: true })); }
  c.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  return { x, y };
}, { type, i, at });
const mark = (i, attr) => page.evaluate(({ i, attr }) => {
  for (const e of document.querySelectorAll(`[${attr}]`)) e.removeAttribute(attr);
  if (i >= 0) /** @type {HTMLElement} */ (document.querySelectorAll('.wall > .pocket .card')[i].parentElement).setAttribute(attr, '');
}, { i, attr });
const count = await page.evaluate(() => document.querySelectorAll('.wall > .pocket .card').length);
const many = /** @type {{ i: number, rest: any, held: any, after: any }[]} */ ([]);
for (let i = 0; i < count; i += 3) {
  await page.evaluate((i) => document.querySelectorAll('.wall > .pocket .card')[i].scrollIntoView({ block: 'center' }), i);
  await page.waitForTimeout(1200);
  const rest = await read(`many${i}-rest`, i); rest.live = await surfaces();
  await mark(i, 'data-gate-lift');
  const at = await touch('pointerdown', i, null);
  await page.waitForTimeout(700);
  const heldR = await read(`many${i}-held`, i); heldR.live = await surfaces();
  await touch('pointerup', i, at);
  await page.waitForTimeout(1200);
  const after = await read(`many${i}-after`, i); after.live = await surfaces();
  await mark(-1, 'data-gate-lift');
  many.push({ i, rest, held: heldR, after });
  if (out) for (const r of [rest, heldR, after]) fs.appendFileSync(out, JSON.stringify(r) + '\n');
}
// the hand-off: two neighbouring cards at the top, the second lifted 40 ms after the first is let go
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1200);
const hand = { rest: await read('hand-rest', 0), held: /** @type {any} */ (null), after: /** @type {any} */ (null) };
hand.rest.live = await surfaces();
await mark(0, 'data-gate-prev');
const at0 = await touch('pointerdown', 0, null); await page.waitForTimeout(700);
await touch('pointerup', 0, at0); await page.waitForTimeout(40);
await mark(1, 'data-gate-lift');
const at1 = await touch('pointerdown', 1, null); await page.waitForTimeout(700);
hand.held = await read('hand-held', 0); hand.held.live = await surfaces();
await touch('pointerup', 1, at1); await page.waitForTimeout(1500);
hand.after = await read('hand-after', 0); hand.after.live = await surfaces();
await mark(-1, 'data-gate-lift'); await mark(-1, 'data-gate-prev');
if (out) for (const r of [hand.rest, hand.held, hand.after]) fs.appendFileSync(out, JSON.stringify(r) + '\n');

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
// the lift: outside the lifted card the layers are the resting ones; under 120 MB held; home, nothing of it is left,
// the live surfaces are back to what they were, and the tenth drop holds what the first did
const outside = (r) => r.layers - r.liftedLayers;
for (const h of lift.held) {
  if (outside(h) !== lift.before.layers) fail.push(`${h.label}: ${outside(h)} layers outside the lifted card, at rest ${lift.before.layers}`);
  if (h.cardLayers) fail.push(`${h.label}: another wall card holds ${h.cardLayers} layers`);
  if (MB(h.total) >= 120) fail.push(`${h.label}: ${MB(h.total)} MB held (bar 120)`);
}
for (const [i, a] of lift.after.entries()) {
  if (a.liftedLayers || a.cardLayers) fail.push(`${a.label}: ${a.liftedLayers + a.cardLayers} wall-card layers after the drop`);
  if (a.layers !== lift.before.layers) fail.push(`${a.label}: ${a.layers} layers after the drop, at rest ${lift.before.layers}`);
  if (lift.surfaces[i] !== surf0) fail.push(`${a.label}: ${lift.surfaces[i]} live surfaces after the drop, before ${surf0}`);
}
// many cards: home, each leaves the wall as it found it at that place, whichever card it was
for (const m of many) {
  const a = m.after, r = m.rest;
  if (a.cardLayers || a.liftedLayers) fail.push(`card ${m.i}: ${a.cardLayers + a.liftedLayers} wall-card layers after its drop`);
  if (a.layers !== r.layers) fail.push(`card ${m.i}: ${a.layers} layers after its drop, ${r.layers} before its lift`);
  if (Math.abs(held(a) - held(r)) > Math.max(held(r) * 0.1, 2 * 1048576)) fail.push(`card ${m.i}: ${MB(held(a))} MB outside the root and the tiles after its drop, ${MB(held(r))} before`);
  if (a.live !== r.live) fail.push(`card ${m.i}: ${a.live} live surfaces after its drop, ${r.live} before`);
  if (m.held.cardLayers) fail.push(`card ${m.i}: another wall card holds ${m.held.cardLayers} layers while it is lifted`);
  if (MB(m.held.total) >= 120) fail.push(`card ${m.i}: ${MB(m.held.total)} MB held (bar 120)`);
}
// the hand-off: the first card keeps nothing while the second is held, one live surface, and home the wall is as it was
if (hand.held.prevLayers) fail.push(`hand-off: the pool's previous card keeps ${hand.held.prevLayers} layers while the next is held`);
if (hand.held.live > hand.rest.live + 1) fail.push(`hand-off: ${hand.held.live} live surfaces while one card is held, ${hand.rest.live} at rest`);
if (hand.after.layers !== hand.rest.layers || hand.after.cardLayers || hand.after.liftedLayers || hand.after.live !== hand.rest.live) fail.push(`hand-off: after both drops ${hand.after.layers} layers (rest ${hand.rest.layers}), ${hand.after.cardLayers + hand.after.liftedLayers} on wall cards, ${hand.after.live} live surfaces (rest ${hand.rest.live})`);
const a0 = lift.after[0], a9 = lift.after[lift.after.length - 1];
if (a0 && a9 && held(a9) > held(a0) + 2 * 1048576) fail.push(`ten lifts grew what the wall holds: ${MB(held(a0))} -> ${MB(held(a9))} MB outside the root and the tiles`);
const range = (k) => { const v = rows.map((r) => MB(r[k])); return `${Math.min(...v)}-${Math.max(...v)}`; };
console.log(`${rows.length} readings, ${style.cards} wall cards. Layers ${Math.min(...rows.map((r) => r.layers))}-${Math.max(...rows.map((r) => r.layers))}; backing ${range('total')} MB (root tiles ${range('root')}, deck and pack tiles ${range('tile')}, wall cards ${range('card')}, the rest ${MB(sorted[0])}-${MB(sorted[sorted.length - 1])}); peak ${MB(peak.total)} MB at ${peak.label} y=${peak.y}. Masks on wall cards: ${style.masks}. Lifted: ${Math.min(...lift.held.map((h) => h.liftedLayers))}-${Math.max(...lift.held.map((h) => h.liftedLayers))} layers on the card, live surfaces ${surf0} -> ${Math.max(...lift.held.map((h) => h.live))} held, peak held ${Math.max(...lift.held.map((h) => MB(h.total)))} MB; after the drops ${Math.min(...lift.after.map((a) => a.layers))}-${Math.max(...lift.after.map((a) => a.layers))} layers, surfaces ${Math.min(...lift.surfaces)}-${Math.max(...lift.surfaces)}. Many cards (${many.map((m) => m.i).join(', ')}): held ${Math.min(...many.map((m) => MB(m.held.total)))}-${Math.max(...many.map((m) => MB(m.held.total)))} MB; after each drop ${many.map((m) => `${m.after.layers}/${m.rest.layers}`).join(' ')} layers (after/before), ${Math.min(...many.map((m) => MB(held(m.after))))}-${Math.max(...many.map((m) => MB(held(m.after))))} MB outside the root and tiles. Hand-off: the first card ${hand.held.prevLayers} layers while the second is held, ${hand.held.live} live surface(s); after ${hand.after.layers} layers.`);
if (fail.length) { console.log('FAIL\n  ' + fail.join('\n  ')); process.exit(1); }
console.log('PASS: no wall card holds a layer, the rest is flat and the same on both passes, peak under 80 MB, resting cards unfiltered and unzoomed; a lifted card adds only its own layers, under 120 MB, all gone at the drop, ten times over and for nine cards down the wall, and the pool hands off');
