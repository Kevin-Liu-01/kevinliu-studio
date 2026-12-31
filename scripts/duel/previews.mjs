// A still of every move's effect, for the picture behind its button (src/duel/previews/<fighter>.<move>.webp).
//   PLAYWRIGHT_CORE=<dir> node scripts/duel/previews.mjs <base-url> [fighter,fighter.move|all|places] [--sheet=<dir>]
// `places` photographs the eight arenas instead, for the arena picker (src/duel/places/views/<key>.webp).
// Each move is played at half speed in its fighter's own stadium, photographed all the way through, and the fullest frame is
// kept: colour and contrast count for it, burnt-out white against it. A frame can be chosen by hand in PICK, by its number
// on the sheet. Run it again after a move's effect or a stadium changes.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/** @type {Record<string, number>} */
// a frame, or below 1 a share of the move's time
const PICK = { 'prototemplate.27-directions': 0.66, 'aurematica.all-93-frames': 15, 'princeton-td.eq-smasher': 7, 'emberfold.wheel-rush': 13, 'redline.inline-flags': 9, 'aurematica.golden-grid': 14, 'aurematica.paper-and-ink': 13, 'aurematica.spiral-wordmark': 9, 'lootbox-simulator.crate-opening': 9, 'lootbox-simulator.portal-summon': 15 };
const [base = 'http://localhost:4321', want = 'all', ...rest] = process.argv.slice(2), sheets = rest.find((a) => a.startsWith('--sheet='))?.slice(8) ?? '';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');
const OUT = new URL('../../src/duel/previews/', import.meta.url).pathname, W = 1120, H = 630, CROP = { left: 0, top: 120, width: W, height: 420 };
mkdirSync(OUT, { recursive: true });

/** How much a frame shows. */
async function worth(/** @type {Buffer} */ png) {
  const { data } = await sharp(png).extract(CROP).resize(112, 42).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let sat = 0, sum = 0, sq = 0, burnt = 0; const n = data.length / 3;
  for (let i = 0; i < data.length; i += 3) { const r = data[i] ?? 0, g = data[i + 1] ?? 0, b = data[i + 2] ?? 0, l = (r + g + b) / 3; sat += Math.max(r, g, b) - Math.min(r, g, b); sum += l; sq += l * l; if (l > 238) burnt++; }
  return sat / n + 1.2 * Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2)) - 160 * (burnt / n);
}

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: W, height: H + 56 }, deviceScaleFactor: 1 });
await p.routeWebSocket(/.*/, () => {});
await p.goto(`${base}/battle#seed=900719`); await p.waitForSelector('.duel[data-phase=command]', { timeout: 60000 });
await p.addStyleTag({ content: 'astro-dev-toolbar,header,.plate,.deck,.tools,.say,.callout,.bub,.pops,.title,.where,.cloths{display:none!important}.duel{height:100dvh!important}' });
if (want === 'places') {
  const to = new URL('../../src/duel/places/views/', import.meta.url).pathname; mkdirSync(to, { recursive: true });
  for (const k of ['Data', 'Type', 'Interface', 'Game', 'Infra', 'Agent', 'Shader', 'Mat']) {
    await p.evaluate(async (/** @type {string} */ k) => { const { A, H, W, T, G } = /** @type {any} */ (window).__duel; H.away(); H.hush(); Object.assign(G.free, { top: 0, bottom: 0, left: 0, right: 0 }); G.resize(); await W.travel(k); A.frames(W.here().shots); T.two.player.root.visible = T.two.rival.root.visible = false; for (const s of ['player', 'rival']) await A.recall(s); await A.shot('tour2', 0, { idle: 0 }); await G.compile(G.scene); await G.drawn(4); }, k);
    await p.waitForTimeout(900); await sharp(await p.screenshot({ clip: { x: 60, y: 10, width: 976, height: 610 } })).resize(336, 210).webp({ quality: 76 }).toFile(path.join(to, `${k}.webp`)); console.log(k);
  }
  await b.close(); process.exit();
}
const ids = want === 'all' ? await p.evaluate(() => /** @type {any} */ (window).__duel.E.FIGHTERS.map((/** @type {any} */ f) => f.id)) : [...new Set(want.split(',').map((x) => x.split('.')[0] ?? x))], one = want.split(',').filter((x) => x.includes('.'));
for (const id of ids) {
  // Princeton TD fires its towers' shots, each from the tower it belongs to
  const moves = await p.evaluate(async (/** @type {string} */ id) => {
    const { A, H, W, M, T, G, E } = /** @type {any} */ (window).__duel, cast = (await import(/** @type {any} */ (document.querySelector('.duel')).dataset.cast)).CAST, def = E.fighterDef(id), foe = id === 'loop' ? 'mailroom' : 'loop';
    H.away(); H.hush(); Object.assign(G.free, { top: 0, bottom: 0, left: 0, right: 0 }); G.resize(); await W.travel(def.disciplines[0]); await M.loadMoves([id]); await M.prime();
    for (const [s, q] of [['player', id], ['rival', foe]]) { await A.recall(s); await A.cast(s, cast[q]); await A.enter(s); }
    T.two.player.root.visible = T.two.rival.root.visible = false; const el = document.querySelector('.duel'); if (el instanceof HTMLElement) el.dataset.phase = 'turn'; await A.shot('wide', 0); await G.compile(G.scene);
    const list = [...def.moves, ...(def.ability && id !== 'princeton-td' ? [def.ability] : [])].map((m) => ({ m, as: /** @type {any} */ (null) }));
    if (id === 'princeton-td') { const { FORMS } = await import(/** @type {any} */ ('/battle/shared/forms.js')); for (const [form, t] of Object.entries(FORMS[id].forms)) for (const [level, pair] of Object.entries(/** @type {any} */ (t).moves)) for (const m of pair) if (!list.some((o) => o.m.id === m.id)) list.push({ m, as: { form, level: Number(level) || level } }); }
    return list.map(({ m, as }) => ({ id: m.id, as, d: m.discipline === 'Neutral' ? 'Infra' : m.discipline, power: m.power, hits: m.hits?.max ?? 1 }));
  }, id);
  for (const m of moves) {
    if (one.length && !one.includes(`${id}.${m.id}`)) continue;
    if (m.as) await p.evaluate(async ([id, as]) => { const { A } = /** @type {any} */ (window).__duel, cast = (await import(/** @type {any} */ (document.querySelector('.duel')).dataset.cast)).CAST; await A.cast('player', { ...cast[/** @type {string} */ (id)], .../** @type {any} */ (as) }); A.place('player'); }, [id, m.as]);
    await p.evaluate(([id, m]) => { const w = /** @type {any} */ (window), { A, FX, M, setSpeed } = w.__duel; w.__done = false; setSpeed(0.5); A.shot(m.power ? 'player' : 'seeplayer', 0, { idle: 0 }); M.play({ id, move: m.id, side: 'player', name: m.d, power: m.power || 60, hits: m.hits, support: !m.power, onHit: (/** @type {number} */ i, /** @type {number} */ n) => { if (i < n - 1) FX.tap(m.d, 'rival'); else A.struck('rival', 0.3); } }).then(() => { w.__done = true; }); }, /** @type {[string, any]} */ ([id, m]));
    /** @type {{ png: Buffer, k: number, t: number }[]} */ const all = [];
    for (let i = 0; i < 40; i++) { const done = await p.evaluate(() => /** @type {any} */ (window).__done); const t = Date.now(), png = await p.screenshot({ clip: { x: 0, y: 0, width: W, height: H } }); all.push({ png, k: await worth(png), t }); if (done) break; await p.waitForTimeout(90); }
    await p.evaluate(() => { const { setSpeed, A } = /** @type {any} */ (window).__duel; setSpeed(3); A.shot('wide', 0); }); await p.waitForTimeout(450);
    // the wind-up and the settling are the fighter alone: look between them
    const from = Math.floor(all.length * 0.22), to = Math.max(from + 1, Math.ceil(all.length * 0.86)), mid = all.slice(from, to), key = `${id}.${m.id}`, pick = PICK[key], t0 = all[0]?.t ?? 0, share = (/** @type {number} */ q) => { const t = t0 + ((all.at(-1)?.t ?? t0) - t0) * q; return all.reduce((a, x, i) => (Math.abs(x.t - t) < Math.abs((all[a]?.t ?? 0) - t) ? i : a), 0); }, best = all[(pick !== undefined && pick < 1 ? share(pick) : pick) ?? from + mid.reduce((a, x, i) => (x.k > (mid[a]?.k ?? -Infinity) ? i : a), 0)] ?? all[0];
    if (!best) continue;
    await sharp(best.png).extract(CROP).resize(560, 210).webp({ quality: 70 }).toFile(path.join(OUT, `${key}.webp`));
    if (sheets) { const cells = await Promise.all(all.map(async (x, i) => ({ input: await sharp(x.png).extract(CROP).resize(280, 105).toBuffer(), left: (i % 6) * 280, top: Math.floor(i / 6) * 105 }))); await sharp({ create: { width: 1680, height: Math.ceil(all.length / 6) * 105, channels: 3, background: '#000' } }).composite(cells).jpeg({ quality: 75 }).toFile(path.join(sheets, `pv-${key}.jpg`)); }
    console.log(`${key}: frame ${all.indexOf(best)} of ${all.length}`);
  }
}
await b.close();
