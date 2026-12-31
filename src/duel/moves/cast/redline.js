// redline: flags under the exact characters at fault, a reason with its fix, the marks AI-written code leaves, and a
// prompt an agent can act on.
import { text, box, win, typed, caret, check, pointer, chip, ramp, dot, line, DIM, LINE, MONO } from '../ui.js';
import { plate, plane, fly, beside } from '../parts.js';

const RED = '#e8321c', SOFT = '#ffe1db', GOOD = '#12834b', MINT = '#d8f5e4', INKED = '#1d1b20';
const wide = (/** @type {any} */ g, /** @type {string} */ s, /** @type {number} */ px) => { g.font = `600 ${px}px ${MONO}`; return g.measureText(s).width; };
/** The squiggle that says: here. */
const wave = (/** @type {any} */ g, /** @type {number} */ x0, /** @type {number} */ y, /** @type {number} */ w, k = 1, color = RED) => { const p = []; for (let i = 0; i <= w * k; i += 9) p.push([x0 + i, y + ((i / 9) % 2 ? 6 : -4)]); line(g, p, color, 6); };
/** The same squiggle as a solid, 1.7 metres long. */
const snake = (/** @type {any} */ x) => x.mesh(x.geo('snake', () => { const p = []; for (let i = 0; i <= 48; i++) p.push(x.V(-0.85 + (i / 48) * 1.7, Math.sin((i / 48) * 40) * 0.085, 0)); return new x.THREE.TubeGeometry(new x.THREE.CatmullRomCurve3(p), 190, 0.042, 8); }), x.lit('#ff3b22', 1.45));
const flag = (/** @type {any} */ x) => { const { THREE } = x, g = new THREE.Group(), pole = x.mesh(x.geo('pole', () => new THREE.CylinderGeometry(0.03, 0.03, 1.25, 10).translate(0, 0.62, 0)), x.mat('#f4f1ea', { rough: 0.4 })), cloth = x.mesh(x.geo('cloth', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.62, 0.02); s.lineTo(0.5, 0.2); s.lineTo(0.62, 0.38); s.lineTo(0, 0.4); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(0.02, 0.8, -0.02); }), x.mat(RED, { glow: 0.45 })); g.add(pole, cloth); return g; };

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // a file is read from top to bottom; two runs of characters are flagged, and their underlines leave the page as whips
  async 'inline-flags'(x) {
    const rows = [['const q = headers.get(', '', ')', ''], ['db.query(', '`SELECT ${q}`', ')', 'SQL built from strings.'], ['for (const row of rows) {', '', '', ''], ['  ', 'await one(row)', '', 'Await inside a loop (N+1).'], ['}', '', '', '']], spot = [[430, 250], [330, 430], [520, 250]];
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 4.3, px: [1024, 640], body: '#efece6', draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'search.ts' }), scan = r.y + ramp(t, 0.08, 0.8) * (r.h + 20); let y = r.y + 34;
      rows.forEach(([a = '', b = '', c = '', why = ''], i) => { const k = why ? ramp(scan, y, y + 90) : 0; if (k > 0) box(g, r.x + 54, y - 34, r.w - 54, 68, 10, `rgba(255,205,194,${k})`); text(g, String(i + 5), r.x + 34, y, { size: 32, mono: true, color: '#aaa4a0', align: 'right' }); let q = r.x + 70; q += text(g, a, q, y, { size: 42, mono: true, color: INKED }); const w = b ? wide(g, b, 42) : 0; if (b) text(g, b, q, y, { size: 42, mono: true, color: k > 0.4 ? '#b3200d' : INKED, weight: 700 }); text(g, c, q + w, y, { size: 42, mono: true, color: INKED }); if (k > 0) { wave(g, q, y + 32, w, k); y += 78; box(g, r.x + 54, y - 34, (r.w - 54) * k, 68, 14, '#ffffff', RED, 4); if (k > 0.6) { dot(g, r.x + 88, y, 11, RED); text(g, why, r.x + 114, y + 1, { size: 39, weight: 700, color: INKED }); } } y += 82; });
      if (t < 0.85) { g.fillStyle = 'rgba(232,50,28,.16)'; g.fillRect(0, scan - 60, W, 60); g.fillStyle = RED; g.fillRect(0, scan, W, 5); }
    } });
    x.see('show', 280); s.open(200); x.release(); await x.wait(900); x.see('foe', 330); s.aside(300); await x.wait(120);
    const { P, yaw } = plane(x), N = 3;
    await Promise.all(spot.map(async ([a, b], i) => {
      await x.wait(i * 130); const m = snake(x), from = s.point(a, b), to = P(0, 0.55 + i * 0.6, 0.75); m.rotation.set(0, yaw, (i - 1) * 0.42);
      await x.prop(m, async () => { await fly(x, m, from, to, { ms: 230, arc: 0.7, spin: [0, 0, 9], s0: 0.3, s1: 1.25, trail: '#ff5a3c' }); x.sparks(to, 10); x.shock(to, '#ff5a3c', { r: 1.1, ms: 200 }); if (i === N - 1) { x.ring(x.ground, RED, { r: 2.6 }); for (let j = 0; j < x.some(14); j++) x.block({ p: P(x.rnd(-0.5, 0.5), x.rnd(0.5, 1.7), 0.5), v: x.sph(4).setY(x.rnd(2, 5)), c: x.pick(['#ffffff', RED, SOFT]), s: x.V(0.24, 0.09, 0.03), life: 0.9 }); x.hit(0, 1); } await x.tween(190, (/** @type {number} */ k) => { m.scale.set(1.25 + k * 0.9, 1.25 * (1 - k), 1.25); }, x.ease.out); });
    })); s.close();
  },
  // the bulb is pressed, the reason opens, and the better line comes down on the flagged one
  async 'why-and-fix'(x) {
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 4.1, px: [960, 620], body: '#efece6', draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'Await inside a loop' }), k = ramp(t, 0.42, 0.62), down = t > 0.32 && t < 0.44; box(g, r.x, r.y + 4, r.w, 84, 12, SOFT); text(g, 'await one(row)', r.x + 24, r.y + 47, { size: 42, mono: true, color: '#b3200d', weight: 700 }); wave(g, r.x + 24, r.y + 78, wide(g, 'await one(row)', 42));
      const bx = r.x + r.w - 60, by = r.y + 46; box(g, bx - 36, by - 36, 72, 72, 18, down || k > 0 ? '#ffd23e' : '#ffffff', INKED, 4); dot(g, bx, by - 7, 15, k > 0 ? '#ffffff' : '#ffd23e'); g.lineWidth = 4; g.strokeStyle = INKED; g.beginPath(); g.arc(bx, by - 7, 15, 0, 7); g.stroke(); box(g, bx - 8, by + 10, 16, 14, 4, INKED);
      if (k > 0) { g.globalAlpha = k; const y = r.y + 112; text(g, 'Why', r.x + 4, y + 22, { size: 36, weight: 800, color: RED }); text(g, 'One trip to the database for each row.', r.x + 92, y + 22, { size: 34, color: DIM, max: r.w - 100 }); const b = ramp(t, 0.6, 0.75), c = ramp(t, 0.74, 0.9); box(g, r.x, y + 62, r.w * b, 116, 16, SOFT); box(g, r.x, y + 196, r.w * c, 116, 16, MINT); if (b > 0.8) { text(g, 'Flagged', r.x + 22, y + 94, { size: 28, weight: 800, color: RED }); text(g, 'for (r of rows) await one(r)', r.x + 22, y + 144, { size: 38, mono: true, color: '#8a1a0b', max: r.w - 44 }); } if (c > 0.8) { text(g, 'Better', r.x + 22, y + 228, { size: 28, weight: 800, color: GOOD }); text(g, 'await all(rows)', r.x + 22, y + 278, { size: 42, mono: true, color: '#0d5a34', weight: 700 }); check(g, r.x + r.w - 52, y + 254, 30, { color: GOOD, k: ramp(t, 0.86, 1) }); } g.globalAlpha = 1; }
      const p = ramp(t, 0.08, 0.32); if (t < 0.7) pointer(g, W * 0.45 + (bx - W * 0.45) * p, H * 0.9 + (by + 6 - H * 0.9) * p, { s: down ? 2 : 2.3 });
    } });
    x.see('show', 280); s.open(200); x.release(0.2); await x.wait(1080); x.see('foe', 340); s.aside(300);
    const { P, yaw } = plane(x), slab = (/** @type {string} */ k, /** @type {string} */ a, /** @type {string} */ b, /** @type {string} */ edge, /** @type {string} */ fill, /** @type {string} */ ink) => plate(x, k, [2.3, 0.74, 0.18], edge, 640, (/** @type {any} */ g, W, H) => { g.fillStyle = fill; g.fillRect(0, 0, W, H); text(g, a, 30, 48, { size: 38, weight: 800, color: edge }); text(g, b, 30, 134, { size: 62, mono: true, weight: 700, color: ink, max: W - 60 }); }, { glow: 0.25 });
    const bad = slab('bad', 'Flagged', 'await one(r)', RED, SOFT, '#8a1a0b'), good = slab('good', 'Better', 'await all(rows)', '#17a35e', MINT, '#0d5a34'); bad.rotation.y = good.rotation.y = yaw;
    await x.prop(bad, async () => {
      await fly(x, bad, s.point(480, 380), P(0, 1.0, 0.95), { ms: 260, arc: 0.4, spin: [2, 0, 0], s0: 0.4, s1: 1 }); x.shake(0.05); await x.wait(130);
      await x.prop(good, async () => { good.rotation.z = -0.12; await fly(x, good, P(0.1, 4.6, 0.8), P(0, 1.35, 0.9), { ms: 190, arc: 0, s0: 0.9, s1: 1.3 }); bad.visible = false; for (let i = 0; i < x.some(20); i++) x.block({ p: P(x.rnd(-1.1, 1.1), x.rnd(0.5, 1.3), 0.95), v: x.sph(4.5).setY(x.rnd(1, 5)), c: x.pick([RED, SOFT, '#ff8a72']), s: x.V(x.rnd(0.12, 0.36), 0.2, 0.12), life: 1 }); x.shock(P(0, 1.2, 0.8), '#5df0a0', { r: 1.9 }); x.ring(x.ground, '#17a35e', { r: 2.8 }); x.dust(x.ground, 12); x.hit(0, 1); x.tween(150, (/** @type {number} */ k) => { good.position.copy(P(0, 1.35 - 0.7 * k, 0.9)); good.rotation.z = -0.12 * (1 - k); }, x.ease.out); await x.wait(420); await x.tween(130, (/** @type {number} */ k) => good.scale.setScalar(1.3 * (1 - k) + 0.001), x.ease.in); });
    }); s.close();
  },
  // a chatty file: each tell is flagged where it stands, torn out, and stuck in the ground round the foe
  async 'ai-tells'(x) {
    const n = Math.max(2, x.hits), tells = ['Great question!', 'dash', 'smile', '// TODO: rest', 'delve'], at = [[300, 170], [640, 270], [300, 370], [420, 470], [720, 170]];
    const smile = (/** @type {any} */ g, /** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ r) => { dot(g, cx, cy, r, '#ffcf3e'); dot(g, cx - r * 0.34, cy - r * 0.2, r * 0.12, INKED); dot(g, cx + r * 0.34, cy - r * 0.2, r * 0.12, INKED); g.strokeStyle = INKED; g.lineWidth = r * 0.12; g.beginPath(); g.arc(cx, cy + r * 0.05, r * 0.5, 0.35, 2.8); g.stroke(); };
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 4.0, px: [960, 580], body: '#efece6', draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'helpers.ts' }), on = (/** @type {number} */ i) => ramp(t, 0.22 + i * 0.11, 0.36 + i * 0.11), hot = (/** @type {number} */ i, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ w) => { const k = on(i); if (k > 0) { box(g, a - 10, b - 38, (w + 20) * k, 74, 10, SOFT); wave(g, a, b + 34, w, k); } }, L = r.x + 20, y = r.y + 62;
      hot(0, L, y, 470); text(g, '// Great question!', L, y, { size: 44, mono: true, color: GOOD }); hot(4, L + 540, y, 260); text(g, 'We delve in', L + 540, y, { size: 44, mono: true, color: GOOD, max: 270 });
      text(g, 'Fast', L, y + 100, { size: 44, mono: true, color: INKED }); hot(1, L + 124, y + 100, 60); text(g, '—', L + 124, y + 100, { size: 60, mono: true, color: RED, weight: 800 }); text(g, 'and simple', L + 216, y + 100, { size: 44, mono: true, color: INKED });
      text(g, "log('Done", L, y + 200, { size: 44, mono: true, color: INKED }); hot(2, L + 262, y + 200, 62); smile(g, L + 294, y + 198, 29); text(g, "')", L + 344, y + 200, { size: 44, mono: true, color: INKED }); hot(3, L, y + 300, 500); text(g, '// TODO: rest of code', L, y + 300, { size: 44, mono: true, color: GOOD, max: 500 });
      box(g, r.x, r.y + r.h - 62, r.w, 62, 16, INKED); const c = [0, 1, 2, 3, 4].filter((i) => on(i) > 0.5).length; dot(g, r.x + 36, r.y + r.h - 31, 13, RED); text(g, `${c} AI tells`, r.x + 66, r.y + r.h - 30, { size: 36, weight: 800, color: '#ffffff' }); text(g, '19 rules', r.x + r.w - 24, r.y + r.h - 30, { size: 32, color: '#c9c4c0', align: 'right' });
    } });
    x.see('show', 280); s.open(190); x.release(); await x.wait(820); x.see('foe', 330); s.aside(300);
    const { P, yaw } = plane(x), token = (/** @type {number} */ i) => plate(x, `tell${i}`, i === 1 || i === 2 ? [0.72, 0.72, 0.2] : [1.35, 0.5, 0.18], RED, 320, (/** @type {any} */ g, W, H) => { g.fillStyle = '#fffaf6'; g.fillRect(0, 0, W, H); if (i === 1) box(g, W * 0.16, H * 0.43, W * 0.68, H * 0.15, 8, RED); else if (i === 2) smile(g, W / 2, H / 2, W * 0.36); else text(g, tells[i] ?? '', W / 2, H * 0.54, { size: 60, weight: 800, align: 'center', color: '#b3200d', max: W * 0.86 }); }, { glow: 0.3 });
    const left = /** @type {any[]} */ ([]);
    for (let i = 0; i < n; i++) {
      const q = i % 5, side = i % 2 ? 1 : -1, m = token(q), [a = 0, b = 0] = at[q] ?? [], end = P(side * 0.12, 0.7 + (i % 3) * 0.45, 0.6); m.rotation.y = yaw;
      await x.prop(m, async () => { await fly(x, m, s.point(a, b), end, { ms: 190, arc: 0.6, spin: [3, 0, side * 5], s0: 0.35, s1: 1.15, trail: '#ff7a5c' }); });
      x.spr({ p: end, tile: 'burst', c: RED, k: 1.3, s: [0.4, 1.9, 1.2], life: 0.17 }); for (let j = 0; j < x.some(5); j++) x.block({ p: end, v: x.sph(4).setY(x.rnd(2, 5)), c: x.pick(['#fffaf6', RED]), s: x.V(0.26, 0.14, 0.05), life: 0.8 });
      const f = flag(x); f.position.copy(P(side * (0.95 + (i % 3) * 0.22), 0, 0.55 - (i % 2) * 0.5)); f.rotation.set(0.1, yaw, side * -0.12); x.add(f); left.push(f); x.tween(170, (/** @type {number} */ k) => { f.position.y = (1 - k) * 1.6; f.scale.setScalar(0.4 + k * 0.6); }, x.ease.in).then(() => x.dust(f.position, 4, 0.6)); x.hit(i, n); await x.wait(60);
    }
    s.close(); await x.wait(260); await x.tween(160, (/** @type {number} */ k) => left.forEach((f) => f.scale.setScalar(1.001 - k)), x.ease.in); left.forEach((f) => x.drop(f));
  },
  // a template is picked, the prompt writes itself, and the page of it is taken in: three flags turn to ticks
  async 'agent-prompt'(x) {
    const say = 'Fix 3 flags in search.ts. Keep the tests green.', s = x.screen({ ...beside(x, 1.75, 1.95), w: 2.35, px: [860, 640], body: '#efece6', draw(/** @type {any} */ g, W, H, t) {
      const r = win(g, W, H, { title: 'Export for an agent', tone: '#2b272f' }); ['Fix prompt', 'Issue', 'PR note'].reduce((a, q, i) => a + 14 + chip(g, q, a, r.y + 26, { fill: i ? '#eeebe6' : RED, color: i ? DIM : '#ffffff', size: 31 }), r.x); text(g, '11 templates', r.x + r.w, r.y + 26, { size: 28, color: DIM, align: 'right' });
      box(g, r.x, r.y + 72, r.w, 210, 20, '#1d1b20'); const q = typed(say, t - 0.16, 70); [q.slice(0, 25), q.slice(25)].forEach((l, i) => text(g, l, r.x + 28, r.y + 134 + i * 62, { size: 44, mono: true, color: '#ffffff', max: r.w - 56 })); if (q.length < say.length) caret(g, r.x + 28 + Math.min(r.w - 60, wide(g, q.length > 25 ? q.slice(25) : q, 44)), r.y + 134 + (q.length > 25 ? 62 : 0), t, { color: '#ff6a52' });
      ['SQL', 'Await', 'Naming'].forEach((l, i) => { const k = ramp(t, 0.86 + i * 0.12, 1.02 + i * 0.12), a = r.x + i * (r.w / 3); box(g, a + 4, r.y + 308, r.w / 3 - 12, 108, 18, k > 0.5 ? MINT : SOFT, k > 0.5 ? '#17a35e' : RED, 4); if (k > 0.3) check(g, a + 44, r.y + 362, 24, { color: '#17a35e', k }); else dot(g, a + 44, r.y + 362, 14, RED); text(g, l, a + 80, r.y + 363, { size: 36, weight: 700, color: k > 0.5 ? GOOD : '#b3200d', max: r.w / 3 - 104 }); });
    } });
    s.open(210); await x.wait(880); x.release(0); x.A.bob(x.side);
    const page = plate(x, 'prompt', [0.9, 1.1, 0.06], '#17a35e', 300, (/** @type {any} */ g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); box(g, 0, 0, W, 62, 0, RED); text(g, 'Prompt', 22, 33, { size: 36, weight: 800, color: '#ffffff' }); for (let i = 0; i < 4; i++) box(g, 24, 92 + i * 38, [240, 200, 250, 150][i] ?? 0, 16, 8, LINE); check(g, W / 2, H - 70, 42, { color: '#17a35e' }); }, { glow: 0.4, both: true });
    await x.prop(page, async () => { await fly(x, page, s.point(430, 200), x.from(0.75, 0.1), { ms: 420, arc: 1.2, spin: [0, 8, 0], s0: 0.5, s1: 0.8, trail: '#7ff0b4', e: x.ease.inOut }); await x.tween(120, (/** @type {number} */ k) => page.scale.setScalar(0.8 * (1 - k) + 0.001), x.ease.in); });
    x.ring(x.home, '#17a35e', { r: 2.8 }); x.shock(x.from(0.6, 0), '#7ff0b4', { r: 2 }); x.light(x.from(0.6, 0.5), '#7ff0b4', 34); for (let i = 0; i < x.some(14); i++) x.spr({ p: x.from(x.rnd(0.1, 0.9), 0.2), v: x.V(x.rnd(-1.4, 1.4), x.rnd(1, 3), x.rnd(-1.4, 1.4)), tile: x.pick(['plus', 'star']), c: x.pick(['#5df0a0', '#ffffff']), k: 1.3, s: [0.1, 0.34, 0.05], life: x.rnd(0.5, 0.9), add: 0.2, rot: 0 }); await x.wait(180); await s.close();
  },
};
