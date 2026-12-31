// Ariadne: a phone that turns a first name into a gem, three gems that close a colour triangle, a drink ordered in plain
// words, the big board that ranks the room, and the hour every guest wrote at once.
import { text, box, dot, ramp, check } from '../ui.js';
import { TAU, rbox, cyl, tube, lathe, poly, slab, fuse, rng } from '../../models/kit.js';

const NIGHT = '#1a1129', PLUM = '#4a2f7d', LILAC = '#c9b3ff', GEMS = ['#9a5cff', '#ff9a2e', '#2fd47a', '#3f8cff', '#ff4d6a', '#ffd34d'];
/** The view's right hand `r` and the way to it `n`, at who is looked at; `p` a point there, `see` the shot of it. */
function eye(x, who = x.to) {
  const s = who === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = who === x.to ? x.ground : x.home;
  return { n, r, yaw: 0.356 * s, p: (a, h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}
const gemOf = (x, i) => x.geo(`gem${i % 3}`, () => [new x.THREE.OctahedronGeometry(1).scale(0.8, 1.15, 0.8), new x.THREE.DodecahedronGeometry(0.88), new x.THREE.IcosahedronGeometry(0.94)][i % 3]);
const stone = (x, c) => x.mat(c, { rough: 0.12, metal: 0.05, glow: 0.38 });
/** A gem drawn flat: the outline, and the facets of a cut stone. */
function jewel(g, cx, cy, r, c) { g.save(); g.translate(cx, cy); const P = [[-0.62, -0.8], [0.62, -0.8], [1, -0.28], [0, 1], [-1, -0.28]]; g.beginPath(); P.forEach(([a, b]) => g.lineTo(a * r, b * r)); g.closePath(); g.fillStyle = c; g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); [[-0.62, -0.8], [0.62, -0.8], [0.36, -0.28], [-0.36, -0.28]].forEach(([a, b]) => g.lineTo(a * r, b * r)); g.fill(); g.fillStyle = 'rgba(20,0,50,.25)'; g.beginPath(); [[1, -0.28], [0, 1], [0.36, -0.28]].forEach(([a, b]) => g.lineTo(a * r, b * r)); g.fill(); g.restore(); }

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // a first name goes in; a gem, a word and a quest come back, and the gem drops on the foe the size of a boulder
  async 'check-in-by-text'(x) {
    const hue = GEMS[0], s = x.screen({ at: x.mid(0.5, 2.05), w: 2.0, px: [560, 768], round: 64, body: '#2a1c44', draw(g, W, H, t) {
      g.fillStyle = PLUM; g.fillRect(0, 0, W, H); g.fillStyle = NIGHT; g.fillRect(0, 0, W, 92); dot(g, 62, 47, 24, '#0d0916'); g.strokeStyle = LILAC; g.lineWidth = 5; for (const r of [9, 18]) { g.beginPath(); g.arc(62, 47, r, r, r + 5); g.stroke(); } text(g, 'Ariadne', 104, 49, { size: 42, weight: 800, color: '#e9e2fb' });
      const a = ramp(t, 0.06, 0.16), b = ramp(t, 0.3, 0.42); g.save(); g.translate(0, (1 - a) * 40); g.globalAlpha = a; box(g, W - 214, 122, 184, 92, 44, '#3f8cff'); text(g, 'Sam', W - 122, 170, { size: 54, weight: 700, align: 'center', color: '#f2f6ff' }); g.restore();
      if (t > 0.17 && b < 0.5) { box(g, 30, 240, 156, 82, 40, '#6a4aa6'); for (let i = 0; i < 3; i++) dot(g, 72 + i * 36, 281 + Math.sin(t * 20 - i) * 6, 11, LILAC); }
      if (b > 0) { g.save(); g.globalAlpha = b; g.translate(0, (1 - b) * 40); box(g, 30, 240, W - 60, 496, 40, '#2f1d55'); text(g, 'You’re in.', 66, 296, { size: 58, weight: 800, color: '#e9e2fb' }); jewel(g, W / 2, 432, 82 + Math.sin(t * 9) * 4, hue); text(g, 'Amethyst', W / 2, 562, { size: 52, weight: 800, align: 'center', color: LILAC }); text(g, 'Word: lantern', W / 2, 632, { size: 42, align: 'center', color: '#e9e2fb' }); text(g, 'Quest 1', W / 2, 692, { size: 42, align: 'center', color: '#ffd34d', weight: 700 }); g.restore(); }
    } });
    x.see('show', 300); s.open(190); x.release(); await x.wait(700);
    const a = s.point(280, 432, 0.3), top = x.ground.clone().setY(5.2), gem = x.mesh(gemOf(x, 0), stone(x, hue)), hit = x.at(0.62, 0.1);
    await x.prop(gem, async () => {
      gem.position.copy(a); await x.tween(120, (k) => gem.scale.setScalar(0.3 + 0.25 * k), x.ease.back); x.spr({ p: a, tile: 'star', c: LILAC, k: 1.6, s: [0.3, 1.5, 0], life: 0.3, add: 0.3 }); x.see('foe', 330); s.close(260);
      await x.tween(300, (k) => { gem.position.lerpVectors(a, top, k); gem.position.y = a.y + (3.55 - a.y) * k + Math.sin(k * Math.PI) * 0.35; gem.scale.setScalar(0.55 + k * 0.6); gem.rotation.y = k * 7; }, x.ease.inOut); x.ring(x.ground, hue, { r: 1.6, ms: 260, w: 0.3 }); const hang = gem.position.clone();
      await x.tween(120, (k) => { gem.rotation.y = 7 + k * 2; gem.position.y = hang.y + 0.16 * k; }, x.ease.out);
      await x.tween(125, (k) => { gem.position.lerpVectors(hang, hit, k); gem.scale.set(1.15 - k * 0.1, 1.15 + k * 0.25, 1.15 - k * 0.1); }, x.ease.in);
      x.hit(0, 2); x.shake(0.7); x.dust(x.ground, 12, 1.3);
      const many = x.some(9), teeth = Array.from({ length: many }, (_, i) => { const q = (i / many) * TAU + 0.4, m = x.add(x.mesh(gemOf(x, 0), stone(x, i % 3 ? hue : '#d3b8ff'))), r = 1.25 + (i % 2) * 0.35; m.position.set(x.ground.x + Math.cos(q) * r, -0.6, x.ground.z + Math.sin(q) * r); m.rotation.set(Math.sin(q) * 0.55, q, -Math.cos(q) * 0.55); return m; });
      try { await x.tween(120, (k) => teeth.forEach((m, i) => { const h = 0.62 + (i % 3) * 0.2; m.scale.set(0.24, h * k + 0.01, 0.24); m.position.y = h * 0.45 * k; }), x.ease.back); x.shock(hit, hue, { r: 2.6 }); x.hit(1, 2); await x.wait(150); for (const m of [gem, ...teeth]) for (let j = 0; j < x.some(m === gem ? 14 : 2); j++) x.block({ p: m.position, v: x.sph(5).setY(x.rnd(2, 7)), c: x.pick([hue, LILAC, '#7a3cff']), s: x.V(x.rnd(0.1, 0.32), x.rnd(0.16, 0.45), 0.12), life: x.rnd(0.7, 1.2) }); } finally { for (const m of teeth) x.drop(m); }
    });
  },
  // your gem and two guests' take the corners round the foe; each side drawn cuts through it, and the triangle shuts
  async 'color-quest'(x) {
    const { THREE } = x, v = eye(x), n = Math.max(3, x.hits), c = v.p(0, 1.45, 0.75), hues = GEMS.slice(0, 3), ids = ['YOU', 'R7QX', 'B4NE'], big = Math.max(1.75, x.foeSize.y * 0.62 + 0.55), at = (i, r) => { const q = -Math.PI / 2 + (i + 1) * (TAU / 3) + Math.PI; return c.clone().addScaledVector(v.r, Math.cos(q) * r * 1.12).add(x.V(0, Math.sin(q) * r * 0.93, 0)); };
    const from = [x.from(0.8, 0.8), v.p(-5.4, 3.4, 1.4), v.p(5.2, 0.9, 1.8)], g = [], rods = [], tags = [];
    v.see(420, -0.1, 8.3, 2.0, 1.72); x.release();
    const tag = (i) => x.pic(`tag${i}`, 256, 104, (q) => { q.fillStyle = NIGHT; q.fillRect(0, 0, 256, 104); q.fillStyle = hues[i]; q.fillRect(0, 90, 256, 14); text(q, ids[i], 128, 47, { size: 66, weight: 800, align: 'center', color: '#f1eaff', mono: i > 0 }); });
    try {
      for (let i = 0; i < 3; i++) { const m = x.add(x.mesh(gemOf(x, i), stone(x, hues[i]))), t = new THREE.Group(); t.add(x.mesh(x.geo('tagb', () => rbox(1.02, 0.45, 0.06, 0.03)), x.mat(NIGHT))); const f = x.mesh(x.geo('tagf', () => new THREE.PlaneGeometry(0.98, 0.4)), x.mat('#ffffff', { map: tag(i), rough: 0.6 })); f.position.z = 0.034; t.add(f); t.rotation.y = v.yaw; x.add(t); m.scale.setScalar(0.01); t.scale.setScalar(0.01); g.push(m); tags.push(t); }
      await Promise.all(g.map(async (m, i) => { await x.wait(i * 110); const to = at(i, big); await x.tween(400, (k) => { m.position.lerpVectors(from[i], to, k); m.position.y += Math.sin(k * Math.PI) * 0.7; m.rotation.set(k * 5, k * 8 + i, 0); m.scale.setScalar(0.12 + 0.38 * k); x.spr({ p: m.position, tile: 'glow', c: hues[i], k: 1.2, s: [0.6, 0], life: 0.24, add: 0.35 }); tags[i].position.copy(m.position).add(x.V(0, i === 2 ? -0.74 : 0.05, 0)).addScaledVector(v.r, [-1.1, 1.1, 0][i]).addScaledVector(v.n, 0.2); tags[i].scale.setScalar(Math.max(0.01, k * 0.95)); }, x.ease.out); x.spr({ p: to, tile: 'star', c: '#ffffff', k: 1.5, s: [0.3, 1.3, 0], life: 0.25, add: 0.3 }); }));
      await x.wait(110);
      const edge = (i, r) => { const a = at(i, r), b = at((i + 1) % 3, r); return [a, b]; }, pose = (m, a, b, k, w) => { const d = b.clone().sub(a), L = d.length(); m.quaternion.setFromUnitVectors(x.V(0, 1, 0), d.normalize()); m.position.copy(a).addScaledVector(d, (L * k) / 2); m.scale.set(w, Math.max(0.001, L * k), w); };
      for (let i = 0; i < 3; i++) {
        const m = x.add(x.mesh(x.geo('edge', () => cyl(1, 1, 10)), x.lit(hues[i], 1.7))), [a, b] = edge(i, big); m.castShadow = false; rods.push(m);
        await x.tween(125, (k) => { pose(m, a, b, k, 0.06); g[i].rotation.y += 0.2; }, x.ease.in); x.spr({ p: b, tile: 'burst', c: hues[i], k: 1.3, s: [0.3, 1.5, 0.9], life: 0.16, add: 0.1 }); const p = x.at(0.5, 0.3); x.sparks(p, 6); x.shake(0.25); x.light(b, hues[i], 12);
        if (i < 2) { x.hit(i, n); await x.wait(55); }
      }
      await x.wait(90); const a0 = g.map((m) => m.rotation.y);
      await x.tween(170, (k) => { const r = big * (1 - k * 0.76); g.forEach((m, i) => { m.position.copy(at(i, r)); m.rotation.y = a0[i] + k * 4; m.scale.setScalar(0.5 + k * 0.1); tags[i].scale.setScalar(Math.max(0.01, 0.95 * (1 - k * 2))); }); rods.forEach((m, i) => { const [a, b] = edge(i, r); pose(m, a, b, 1, 0.06 + k * 0.07); }); }, x.ease.in);
      const win = x.mesh(x.geo('plus', () => new THREE.PlaneGeometry(1.9, 0.8)), x.mat('#ffffff', { map: x.pic('plus100', 380, 160, (q) => { box(q, 0, 0, 380, 160, 0, '#ffd34d'); text(q, '+100', 190, 86, { size: 136, weight: 800, align: 'center', color: NIGHT }); }), rough: 0.5 })), plate = new THREE.Group(); win.position.z = 0.05; plate.add(x.mesh(x.geo('plusb', () => rbox(2.04, 0.94, 0.09, 0.04)), x.mat(NIGHT)), win); plate.rotation.y = v.yaw; x.add(plate); tags.push(plate); const p0 = v.p(0, x.foeSize.y * 0.5, 1.1), p1 = v.p(-0.15, x.foeSize.y + 0.45, 0.9);
      g.forEach((m, i) => { for (let j = 0; j < x.some(7); j++) x.block({ p: m.position, v: x.sph(5).setY(x.rnd(2, 6)), c: hues[i], s: x.V(x.rnd(0.1, 0.26), x.rnd(0.12, 0.3), 0.12), life: x.rnd(0.6, 1.1) }); m.visible = false; }); rods.forEach((m) => { m.visible = false; }); x.shock(c, '#ffffff', { r: 2.5 }); x.hit(n - 1, n);
      await x.tween(190, (k) => { plate.position.lerpVectors(p0, p1, k); plate.scale.setScalar(Math.max(0.01, k)); }, x.ease.back); await x.wait(160);
    } finally { for (const m of [...g, ...rods, ...tags]) x.drop(m); }
  },
  // the order is typed, matched to the menu and queued; the glass fills, and the drink goes down
  async 'drink-order'(x) {
    const { THREE } = x, v = eye(x, x.side), g = new THREE.Group(), at = v.p(1.2, 0.03, 1.35);
    v.see(320, 1.25, 6.3, 1.6, 1.4);
    const s = x.screen({ at: v.p(2.95, 1.5, 0.5), w: 2.1, px: [760, 520], body: PLUM, round: 40, draw(q, W, H, t) {
      q.fillStyle = PLUM; q.fillRect(0, 0, W, H); const a = ramp(t, 0.05, 0.16), b = ramp(t, 0.3, 0.42), c = ramp(t, 0.8, 0.92); q.save(); q.globalAlpha = a; box(q, 90, 30, W - 120, 118, 54, '#3f8cff'); text(q, 'smth cold n limey', 90 + (W - 120) / 2, 90, { size: 60, weight: 700, align: 'center', color: '#f2f6ff', max: W - 190 }); q.restore();
      q.save(); q.globalAlpha = b; box(q, 30, 176, W - 90, 150, 44, '#2f1d55'); text(q, 'Lime Soda', 70, 228, { size: 62, weight: 800, color: '#e9e2fb' }); text(q, 'queued', 70, 290, { size: 42, color: '#ffd34d', weight: 700 }); check(q, W - 124, 250, 34, { color: '#2fd47a', k: b }); q.restore();
      q.save(); q.globalAlpha = c; box(q, 30, 352, W - 90, 134, 44, '#2fd47a'); text(q, 'It’s ready', 70, 420, { size: 66, weight: 800, color: '#0b2c19' }); q.restore();
    } });
    const glass = x.mesh(x.geo('glass', () => lathe([[0, 0], [0.36, 0], [0.4, 0.04], [0.5, 1.5], [0.53, 1.52], [0.55, 1.5], [0.44, 0], [0.4, -0.04], [0, -0.04]], 40)), x.mat('#ffffff', { transparent: true, opacity: 0.32, rough: 0.05, depthWrite: false })), liquid = x.mesh(x.geo('soda', () => { const q = new THREE.CylinderGeometry(0.485, 0.39, 1.25, 36); return q.translate(0, 0.625, 0); }), x.mat('#7be04a', { rough: 0.15, glow: 0.35 })), straw = x.mesh(x.geo('straw', () => tube([[0.05, 0.1, 0], [0.24, 1.5, 0.05], [0.3, 1.85, 0.06], [0.58, 2.02, 0.06]], 0.045, 30)), x.mat('#ff4d6a', { rough: 0.35 }));
    const rind = x.pic('lime', 128, 128, (q) => { dot(q, 64, 64, 64, '#3fae2f'); dot(q, 64, 64, 55, '#eaffc4'); for (let i = 0; i < 8; i++) { q.beginPath(); q.moveTo(64 + Math.cos(i * 0.785 + 0.39) * 7, 64 + Math.sin(i * 0.785 + 0.39) * 7); q.arc(64, 64, 49, i * 0.785 + 0.07, i * 0.785 + 0.71); q.closePath(); q.fillStyle = '#9be05a'; q.fill(); } }), lime = new THREE.Group(); lime.add(x.mesh(x.geo('rind', () => cyl(0.3, 0.07, 32).rotateX(Math.PI / 2)), x.mat('#3fae2f', { rough: 0.5 }))); for (const w of [1, -1]) { const f = x.mesh(x.geo('slice', () => new THREE.CircleGeometry(0.295, 32)), x.mat('#ffffff', { map: rind, rough: 0.5 })); f.position.z = w * 0.037; if (w < 0) f.rotation.y = Math.PI; lime.add(f); } lime.position.set(-0.48, 1.52, 0.12);
    const ice = [0, 1, 2].map((i) => { const m = x.mesh(x.geo('ice', () => rbox(0.3, 0.3, 0.3, 0.06)), x.mat('#e4f7ff', { rough: 0.1, glow: 0.12 })); m.rotation.set(i, i * 2, 0.4); return m; }); liquid.renderOrder = 1; glass.renderOrder = 3; g.add(liquid, straw, lime, ...ice, glass); g.position.copy(at); const pour = x.mesh(x.geo('pour', () => cyl(0.07, 1, 14).translate(0, 0.5, 0)), x.mat('#9df06a', { glow: 0.5, rough: 0.2 })); x.add(pour); pour.position.copy(at);
    try {
      await x.prop(g, async () => {
        s.open(200); lime.scale.setScalar(0.01); straw.scale.setScalar(0.01); pour.visible = false; for (const m of ice) m.position.set(0, 4, 0); liquid.scale.y = 0.02;
        await x.tween(210, (k) => { g.scale.setScalar(Math.max(0.01, k)); g.rotation.y = v.yaw + (1 - k) * 4; }, x.ease.back); x.release(0); await x.wait(120); pour.visible = true;
        await x.tween(430, (k) => { liquid.scale.y = 0.02 + 0.98 * k; pour.position.y = 0.05 + 1.2 * k; pour.scale.set(k > 0.9 ? (1 - k) * 10 + 0.01 : 1, 4, k > 0.9 ? (1 - k) * 10 + 0.01 : 1); ice.forEach((m, i) => { const u = Math.min(1, Math.max(0, k * 2.2 - i * 0.35)), y = 0.1 + 1.24 * k - 0.05 * i; m.position.set([-0.17, 0.18, 0.02][i], y + (1 - u) * 2.4, [0.1, -0.05, 0.22][i]); m.rotation.x += 0.02; }); }, x.ease.linear); pour.visible = false;
        await x.tween(170, (k) => { lime.scale.setScalar(Math.max(0.01, k)); straw.scale.setScalar(Math.max(0.01, k)); lime.rotation.z = (1 - k) * 4; }, x.ease.back); for (let i = 0; i < x.some(14); i++) x.spr({ p: at.clone().add(x.V(x.rnd(-0.3, 0.3), x.rnd(1.2, 1.6), x.rnd(-0.2, 0.4))), v: x.V(x.rnd(-0.4, 0.4), x.rnd(1.2, 2.6), 0), tile: 'bubble', c: '#c8ff9a', k: 1.2, s: [0.08, 0.26], life: x.rnd(0.5, 0.9), add: 0.1 });
        await x.wait(130); const a = x.from(0.7, 0.3); s.close(170); x.A.bob(x.side); await x.tween(260, (k) => { g.position.lerpVectors(at, a, k); g.position.y += Math.sin(k * Math.PI) * 0.9; g.rotation.z = -k * 1.9; g.scale.setScalar(1 - k * 0.7); }, x.ease.in); x.ring(x.home, '#7be04a', { r: 2.7 }); for (let i = 0; i < x.some(16); i++) x.spr({ p: a, v: x.sph(x.rnd(2, 5)).setY(x.rnd(1, 5)), tile: 'bubble', c: x.pick(['#7be04a', '#d9ff9f']), k: 1.2, s: [0.3, 0.06], life: x.rnd(0.4, 0.8), add: 0.1, g: 9 });
      });
    } finally { x.drop(pour); }
  },
  // the big screen stands up behind the foe, the tiles change places as the points come in, and the board comes down
  async 'room-board'(x) {
    const { THREE } = x, v = eye(x), root = new THREE.Group(), board = new THREE.Group(), W = 5.0, H = 3.35, cols = 4, tiles = [], pts = [900, 800, 700, 600, 500, 400, 300, 200, 200, 100, 100, 0];
    board.add(x.mesh(x.geo('board', () => rbox(W, H, 0.2, 0.08).translate(0, H / 2, 0)), x.mat('#120c1e', { rough: 0.35 })), x.mesh(x.geo('trim', () => { const s = poly([[-W / 2 - 0.09, -0.09, 0.14], [W / 2 + 0.09, -0.09, 0.14], [W / 2 + 0.09, H + 0.09, 0.14], [-W / 2 - 0.09, H + 0.09, 0.14]]); s.holes.push(poly([[-W / 2 + 0.05, 0.05, 0.1], [-W / 2 + 0.05, H - 0.05, 0.1], [W / 2 - 0.05, H - 0.05, 0.1], [W / 2 - 0.05, 0.05, 0.1]], THREE.Path)); return slab(s, 0.26, 0.03); }), x.mat('#8c5bff', { glow: 0.6, rough: 0.3 })));
    const head = x.mesh(x.geo('head', () => new THREE.PlaneGeometry(W - 0.3, 0.52)), x.mat('#ffffff', { map: x.pic('head', 1024, 114, (g) => { g.fillStyle = '#120c1e'; g.fillRect(0, 0, 1024, 114); text(g, 'The Room', 24, 60, { size: 82, weight: 800, color: '#e9e2fb' }); text(g, 'points', 1000, 62, { size: 58, align: 'right', color: LILAC }); }), rough: 0.6 })); head.position.set(0, H - 0.42, 0.106); board.add(head);
    const cell = (i) => x.V(((i % cols) - 1.5) * 1.18, H - 1.15 - Math.floor(i / cols) * 0.82, 0.15);
    for (let i = 0; i < 12; i++) { const t = new THREE.Group(), h = GEMS[(i * 5 + 1) % 6]; t.add(x.mesh(x.geo('tile', () => rbox(1.08, 0.72, 0.14, 0.06)), x.mat(h, { rough: 0.3, glow: 0.1 }))); const f = x.mesh(x.geo('tilef', () => new THREE.PlaneGeometry(0.98, 0.62)), x.mat('#ffffff', { map: x.pic(`tile${i}`, 200, 126, (g) => { g.fillStyle = h; g.fillRect(0, 0, 200, 126); jewel(g, 38, 66, 25, 'rgba(255,255,255,.9)'); text(g, String(pts[i]), 128, 68, { size: 58, weight: 800, align: 'center', color: NIGHT }); }), rough: 0.5 })); f.position.z = 0.075; t.add(f); t.userData.i = i; t.userData.h = h; board.add(t); tiles.push(t); }
    const order = [[3, 0, 6, 1, 9, 2, 4, 11, 5, 8, 7, 10], [1, 0, 3, 2, 6, 4, 9, 5, 8, 11, 7, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], slot = (o, i) => cell(order[o].indexOf(i)); tiles.forEach((t, i) => t.position.copy(slot(0, i)));
    root.add(board); root.position.copy(v.p(0, 0.02, -1.45)); root.rotation.y = v.yaw; const lean = Math.atan2(1.45 + 0.1, x.foeSize.y * 0.92); v.see(420, -0.15, 8, 2.0, 1.75); x.release(); x.dust(v.p(0, 0, -1.2), 10, 1.4);
    await x.prop(root, async () => {
      await x.tween(300, (k) => { board.position.y = -(1 - k) * (H + 0.4); }, x.ease.back); x.shake(0.3);
      const shuffle = async (a, b, ms) => { await Promise.all(tiles.map((t, i) => { const p = slot(a, i), q = slot(b, i), up = q.y > p.y || (q.y === p.y && q.x < p.x); return x.tween(ms, (k) => { t.position.lerpVectors(p, q, k); t.position.z = 0.15 + (p.equals(q) ? 0 : Math.sin(k * Math.PI) * (up ? 0.55 : 0.12)); t.scale.setScalar(1 + (up ? Math.sin(k * Math.PI) * 0.22 : 0)); }, x.ease.inOut); })); };
      await x.wait(110); await shuffle(0, 1, 240); await x.wait(50); await shuffle(1, 2, 240);
      const one = tiles[0]; await x.tween(150, (k) => { one.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.35); one.position.z = 0.15 + Math.sin(k * Math.PI) * 0.4; board.rotation.x = -0.13 * k; }, x.ease.out); x.see('foe', 380);
      await x.tween(240, (k) => { board.rotation.x = -0.13 + (lean + 0.13) * k; }, x.ease.in); x.hit(0, 2); x.shake(0.6); x.dust(x.ground, 12, 1.3);
      await x.tween(90, (k) => { board.rotation.x = lean - Math.sin(k * Math.PI) * 0.09; }, x.ease.linear); root.updateMatrixWorld(true);
      for (const t of tiles) { const p = t.getWorldPosition(x.V()); x.block({ p, v: x.sph(3.2).addScaledVector(v.n, 1.5).setY(x.rnd(1, 5)), c: t.userData.h, s: x.V(0.95, 0.62, 0.13), life: x.rnd(1, 1.5) }); } for (let i = 0; i < x.some(16); i++) x.block({ p: board.localToWorld(x.V(x.rnd(-W / 2, W / 2), x.rnd(0.4, H), 0)), v: x.sph(4).setY(x.rnd(1, 5)), c: x.pick(['#120c1e', '#8c5bff', '#2a1c44']), s: x.V(x.rnd(0.3, 0.8), x.rnd(0.2, 0.5), 0.14), life: x.rnd(0.8, 1.3) });
    });
    x.hit(1, 2);
  },
  // the busiest hour: the count runs up on the phone, a labyrinth stands up round the foe, and wave after wave of texts runs its
  // lanes to the middle; the last of them come together overhead as one, the whole hour's worth, and it lands
  async 'peak-hour'(x) {
    const { THREE } = x, v = eye(x), R = rng(11), n = Math.max(2, x.hits), waves = n - 1, N = x.some(84), TOTAL = 494, W = 1.02, st = { n: 0 }, hues = ['#ffffff', '#c9b3ff', '#9a5cff', '#3f8cff', '#ffd34d', '#ff6f8b'];
    const words = ['Sam', 'done!', 'who is next?', 'lime soda pls', 'R7QX B4NE', 'I found it', 'my gem is red', '+100??', 'where is the bar', 'LANTERN'];
    const s = x.screen({ at: x.mid(0.5, 2.05), w: 2.05, px: [560, 768], round: 64, body: '#2a1c44', draw(g, w, h, t) {
      g.fillStyle = PLUM; g.fillRect(0, 0, w, h); const roll = st.n * 0.11 + t * 1.6; for (let i = -1; i < 7; i++) { const q = i + Math.floor(roll), y = 640 - (i - (roll % 1)) * 92, me = q % 3, m = words[((q % 10) + 10) % 10], bw = 70 + m.length * 21; box(g, me ? w - 30 - bw : 30, y - 36, bw, 74, 36, me ? '#3f8cff' : '#2f1d55'); text(g, m, (me ? w - 30 - bw : 30) + bw / 2, y + 2, { size: 38, weight: 600, align: 'center', color: '#f1eaff' }); }
      g.fillStyle = NIGHT; g.fillRect(0, 0, w, 300); text(g, 'Peak hour', w / 2, 58, { size: 50, weight: 800, align: 'center', color: LILAC }); text(g, String(Math.round(st.n)), w / 2, 168, { size: 170, weight: 800, align: 'center', color: '#ffd34d' }); text(g, 'messages', w / 2, 264, { size: 42, weight: 600, align: 'center', color: '#e9e2fb' }); } });
    // the walls, laid flat: five lanes, each with a gate
    const ring = (i) => 0.92 + i * 0.4, gate = (i) => i * 2.35 + 0.5, big = Math.max(1, x.foeSize.x / 2.4), lanes = (w, h) => fuse(Array.from({ length: 5 }, (_, i) => { const q = new THREE.Shape(), r = ring(i), g = 0.3 / r, a = gate(i) + g, b = gate(i) - g + TAU; q.absarc(0, 0, r + w, a, b, false); q.absarc(0, 0, r - w, b, a, true); return slab(q, h, Math.min(0.02, h * 0.3), 1, 40); })).translate(0, 0, h / 2).rotateX(-Math.PI / 2), walls = new THREE.Group(); walls.add(x.mesh(x.geo('lanes', () => lanes(0.05, 1)), x.mat('#2b1c52', { rough: 0.25, glow: 0.12 })), x.mesh(x.geo('caps', () => lanes(0.062, 0.12).translate(0, 0.99, 0)), x.mat('#b48cff', { rough: 0.3, glow: 0.75 })));
    // the texts
    const bub = x.inst(x.geo('bub', () => fuse(rbox(0.5, 0.3, 0.13, 0.12, 2), slab(poly([[-0.17, -0.08], [0.02, -0.12], [-0.2, -0.27]]), 0.1, 0.02, 1))), x.mat('#ffffff', { rough: 0.35, glow: 0.12 }), N), C = new THREE.Color(), O = new THREE.Object3D(), P = x.V(), A = x.V(), from = x.V(), top = x.at(1, 0).add(x.V(0, 1.5, 0)), body = x.at(0.45, 0);
    const T = Array.from({ length: N }, (_, i) => { const w = Math.floor((i / N) * (waves + 1)), a = R() * TAU; bub.setColorAt(i, C.set(hues[Math.floor(R() * 6)])); return { w, at: w * 215 + R() * 130, a, turn: (R() < 0.5 ? -1 : 1) * (2.4 + R() * 1.8), up: 0.25 + R() * 0.8, s: 0.72 + R() * 0.5, k: 0 }; });
    const FLY = 640, last = waves * 215 + FLY + 50; let landed = 0, off = 0;
    x.see('show', 300); s.open(200); x.release(); await x.wait(140); x.tween(1800, (k) => { st.n = Math.min(TOTAL, TOTAL * k * 1.04); }, x.ease.inOut); await x.wait(330);
    x.add(walls); x.add(bub); walls.position.copy(x.ground).setY(0.02); walls.scale.set(big, 0.01, big); bub.count = N;
    const word = plateOf(x); word.g.visible = false; x.add(word.g);
    const draw = (ms) => { for (let i = 0; i < N; i++) { const b = T[i], u = Math.min(1, Math.max(0, (ms - b.at) / FLY)), over = b.w >= waves; if (u <= 0 || (u >= 1 && !over) || off >= 1) O.scale.setScalar(0.0001); else {
      // out of the phone in an arc, to the outermost gate, then round and in
      const e = Math.min(1, u / 0.5), q = Math.max(0, (u - 0.5) / 0.5), r = (over ? 1.5 - q * 0.55 : (ring(4) + 0.25) * (1 - q) + 0.25 * q) * big, a = b.a + q * b.turn + (over ? ms * 0.006 : 0); A.set(x.ground.x + Math.cos(a) * r, over ? top.y - 0.1 + Math.sin(b.a * 5) * 0.5 : b.up * (1 - q) + body.y * q, x.ground.z + Math.sin(a) * r); P.lerpVectors(from, A, x.ease.out(e)); P.y += Math.sin(e * Math.PI) * 0.8; if (over && off > 0) P.lerp(top, off); O.position.copy(P); O.rotation.set(0, v.yaw + Math.sin(b.a + ms * 0.01) * 0.5, Math.sin(ms * 0.012 + b.a) * 0.3); O.scale.setScalar(b.s * Math.min(1, u * 6) * (1 - q * 0.25) * (1 - off * 0.6)); }
      O.updateMatrix(); bub.setMatrixAt(i, O.matrix); } bub.instanceMatrix.needsUpdate = true; };
    try {
      from.copy(s.point(280, 420)); draw(0); v.see(460, 0.1, 8.4, 3.9, 1.5); s.move({ at: v.p(x.to === 'rival' ? -2.3 : 2.3, 2.5, -0.4), scale: 0.86, yaw: v.yaw }, 420); x.dust(x.ground, 12, 1.6); x.shake(0.25);
      await x.tween(last, (k) => {
        const ms = k * last; from.copy(s.root.position); walls.scale.y = Math.max(0.01, x.ease.back(Math.min(1, ms / 320)) * 0.62); walls.rotation.y = ms * 0.0009; draw(ms);
        while (landed < waves && ms >= landed * 215 + FLY + 40) { const h = hues[1 + (landed % 5)]; x.spr({ p: body, tile: 'burst', c: h, k: 1.25, s: [0.5, 2.1, 1.5], life: 0.16, add: 0.1 }); x.ring(x.ground, h, { r: 2.6, ms: 300 }); x.shake(0.3); x.light(body, h, 14); for (let j = 0; j < x.some(7); j++) x.block({ p: body, v: x.sph(5).setY(x.rnd(2, 6)), c: x.pick(hues), s: x.V(x.rnd(0.18, 0.4), x.rnd(0.12, 0.22), 0.08), life: x.rnd(0.5, 1) }); x.hit(landed, n); landed++; }
      }, x.ease.linear);
      // the rest close up into one, over the foe, while the walls draw in
      v.see(330, 0, 10.6, 2.5, 2.55); await x.tween(210, (k) => { off = k * 0.98; draw(last + k * 210); walls.scale.set(big * (1 - k * 0.45), 0.62 + k * 0.5, big * (1 - k * 0.45)); walls.rotation.y += 0.05; }, x.ease.in); off = 1; draw(last); word.g.visible = true; word.g.position.copy(top); word.g.rotation.y = v.yaw; x.spr({ p: top, tile: 'star', c: '#ffffff', k: 1.6, s: [0.6, 3.2, 0], life: 0.3, add: 0.3 });
      await x.tween(230, (k) => { word.g.scale.setScalar(Math.max(0.01, k)); word.g.position.y = top.y + k * 0.35; }, x.ease.back); const y1 = x.foeSize.y * 0.5 + W; await x.wait(110);
      await x.tween(135, (k) => { word.g.position.y = top.y + 0.35 + (y1 - top.y - 0.35) * k; word.g.scale.set(1 - k * 0.06, 1 + k * 0.12, 1); }, x.ease.in);
      x.shake(1); x.dust(x.ground, 18, 1.8); x.ring(x.ground, '#ffffff', { r: 4.6, ms: 520 }); x.pillar(x.ground, '#9a5cff', { r: 1.6, ms: 520 }); x.shock(body, LILAC, { r: 3 }); x.hit(n - 1, n);
      await x.tween(150, (k) => { word.g.scale.set(1 + k * 0.16, 1 - k * 0.22, 1); walls.scale.y = Math.max(0.02, 1.12 * (1 - k)); }, x.ease.out);
      for (let i = 0; i < x.some(26); i++) x.block({ p: word.g.position.clone().addScaledVector(v.r, x.rnd(-1, 1)).add(x.V(0, x.rnd(-0.5, 0.6), 0)), v: x.sph(6).setY(x.rnd(2, 8)), c: x.pick(hues), s: x.V(x.rnd(0.2, 0.55), x.rnd(0.14, 0.34), 0.1), life: x.rnd(0.7, 1.3) }); word.g.visible = false; s.close(180); await x.wait(180);
    } finally { x.drop(walls); x.drop(bub); x.drop(word.g); }
  },
};
/** The hour as one message, big enough to stand under: 494, with its tail pointing down. */
function plateOf(x) {
  const g = new x.THREE.Group(), art = x.pic('494', 640, 360, (c) => { c.fillStyle = '#7a45f0'; c.fillRect(0, 0, 640, 360); text(c, '494', 320, 158, { size: 270, weight: 800, align: 'center', color: '#ffffff' }); text(c, 'in one hour', 320, 306, { size: 60, weight: 700, align: 'center', color: '#e4d8ff' }); });
  g.add(x.mesh(x.geo('b494', () => fuse(rbox(2.9, 1.7, 0.62, 0.3, 4), slab(poly([[-0.34, -0.7, 0.05], [0.42, -0.7, 0.05], [-0.1, -1.5, 0.06]]), 0.46, 0.06, 2, 6))), x.mat('#7a45f0', { rough: 0.3, glow: 0.28 }))); for (const z of [1, -1]) { const f = x.mesh(x.geo('f494', () => new x.THREE.PlaneGeometry(2.44, 1.37)), x.mat('#ffffff', { map: art, rough: 0.4 })); f.position.z = z * 0.316; if (z < 0) f.rotation.y = Math.PI; g.add(f); }
  return { g };
}
