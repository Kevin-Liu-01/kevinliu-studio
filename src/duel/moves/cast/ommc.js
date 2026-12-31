// OMMC: a test with 25 boxes that must all be filled, a team of four, an atlas of past problems worked out with a
// compass, and answers that are kept in the browser as they are typed.
import { text, box, dot, line, win, typed, caret, check, chip, ramp, pointer } from '../ui.js';
import { plate, plane } from '../parts.js';
import { TAU, rbox, cyl, ball, tor, rod, fuse, lathe } from '../../models/kit.js';

const RED = '#c2303c', DEEP = '#7d1a28', BLUSH = '#f0e4e2', INK = '#26181b', GOLD = '#ffb066', NAVY = '#1d2440';
const ANS = [211, 64, 17, 9, 20, 108, 3, 256, 45, 12, 7, 81, 120, 36, 5, 144, 28, 99, 2, 60, 13, 75, 1, 343, 50];
/** The view's right hand `r` and the way to it `n`, at who is looked at; `p` a point there, `see` the shot of it. */
function eye(x, who = x.to) {
  const s = who === 'rival' ? -1 : 1, n = x.V(0.35 * s, 0, 0.94), r = x.V(0.94, 0, -0.35 * s), o = who === x.to ? x.ground : x.home;
  return { n, r, yaw: 0.356 * s, p: (a, h, c = 0) => o.clone().addScaledVector(r, a).addScaledVector(n, c).setY(h), see: (ms, a = 0, back = 6, h = 1.6, up = 1.3) => x.see([o.clone().addScaledVector(r, a).addScaledVector(n, back).setY(h), o.clone().addScaledVector(r, a).setY(up)], ms) };
}
const figure = (g, x, y, r, c, k = 1) => { g.save(); g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, -1.57, -1.57 + TAU * k); g.stroke(); g.restore(); line(g, [[x - r * 0.87, y + r * 0.5], [x + r * 0.87, y + r * 0.5], [x + r * 0.2, y - r * 0.98], [x - r * 0.87, y + r * 0.5]], c, 6, k); };

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the test on the left, 25 boxes on the right; the last is filled, Submit is pressed, and all 25 go in at once
  async 'test-portal'(x) {
    const { THREE } = x, v = eye(x), s = x.screen({ at: x.mid(0.5, 2.35), w: 4.0, px: [1000, 640], body: RED, draw(g, W, H, t) {
      win(g, W, H, { title: 'Test', tone: DEEP }); g.fillStyle = '#d9c8c6'; g.fillRect(0, 64, W, H - 64); box(g, 28, 92, 372, 520, 12, BLUSH); text(g, 'Problem 7', 56, 136, { size: 50, weight: 800, color: DEEP }); for (let i = 0; i < 3; i++) box(g, 56, 182 + i * 34, [310, 290, 210][i], 14, 7, '#a8908e'); figure(g, 214, 440, 118, RED, ramp(t, 0.05, 0.4));
      const n = Math.min(25, Math.floor(Math.max(0, t - 0.1) * 48)), full = n >= 25; for (let i = 0; i < 25; i++) { const a = 430 + (i % 5) * 110, b = 92 + Math.floor(i / 5) * 82, on = i < n; box(g, a, b, 98, 70, 14, on ? BLUSH : '#c3aeac', on ? RED : '#b09a98', 5); if (on) text(g, String(ANS[i]), a + 49, b + 37, { size: 42, weight: 800, align: 'center', color: INK }); }
      const press = t > 0.76 ? 6 : 0; box(g, 430, 514 + press, 538, 98, 30, full ? '#e0283a' : '#a99492'); text(g, full ? 'Submit' : `${n} of 25`, 699, 566 + press, { size: 58, weight: 800, align: 'center', color: full ? '#ffe9e4' : '#e3d5d3' }); if (t > 0.5) pointer(g, 760 - (1 - ramp(t, 0.5, 0.72)) * -160, 560 + (1 - ramp(t, 0.5, 0.72)) * 60, { color: INK, s: t > 0.76 ? 1.9 : 2.2 });
    } });
    x.see('show', 300); s.open(190); x.release(0.2); await x.wait(820);
    const SZ = 0.6, G = 0.68, grid = x.pic('grid', 640, 460, (g, W, H) => { for (let i = 0; i < 25; i++) { const a = (i % 5) * (W / 5), b = Math.floor(i / 5) * (H / 5); g.fillStyle = BLUSH; g.fillRect(a, b, W / 5, H / 5); text(g, String(ANS[i]), a + W / 10, b + H / 10 + 3, { size: 62, weight: 800, align: 'center', color: DEEP }); } });
    const slabs = x.add(x.inst(x.geo('slab', () => rbox(SZ, SZ * 0.72, 0.16, 0.05)), x.mat(RED, { rough: 0.3 }), 25)), faces = [], M = new THREE.Matrix4(), S = x.V(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = x.V();
    try {
      const starts = ANS.map((_, i) => s.point(479 + (i % 5) * 110, 127 + Math.floor(i / 5) * 82, 0.12)), mat = x.mat('#e9e2df', { map: grid, rough: 0.55 }); s.close(200); x.see('foe', 380);
      for (let i = 0; i < 25; i++) { const f = x.mesh(x.geo(`ans${i}`, () => { const q = new THREE.PlaneGeometry(SZ - 0.07, SZ * 0.72 - 0.07), u = q.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, ((i % 5) + u.getX(k)) / 5, 1 - (Math.floor(i / 5) + 1 - u.getY(k)) / 5); return q; }), mat); f.castShadow = false; x.add(f); faces.push(f); }
      const wall = (i, d, sq = 1) => v.p(((i % 5) - 2) * G * sq, 1.35 + (2 - Math.floor(i / 5)) * 0.5 * sq, d), place = (f) => { for (let i = 0; i < 25; i++) { const [p, k, spin] = f(i); E.set(spin * 2, v.yaw + spin * 3, spin); Q.setFromEuler(E); slabs.setMatrixAt(i, M.compose(p, Q, S.setScalar(k))); faces[i].position.copy(p).add(P.set(0, 0, 0.084 * k).applyQuaternion(Q)); faces[i].quaternion.copy(Q); faces[i].scale.setScalar(k); } slabs.instanceMatrix.needsUpdate = true; };
      const lean = x.to === 'rival' ? -1 : 1, off = v.r.clone().multiplyScalar(lean * 1.3).setY(0.3);
      await x.tween(430, (k) => place((i) => { const u = Math.min(1, Math.max(0, k * 1.6 - (i / 25) * 0.6)), e = x.ease.inOut(u), b = wall(i, 1.7, 0.86).add(off), p = starts[i].clone().lerp(b, e); p.y += Math.sin(e * Math.PI) * 0.5; return [p, 0.62 + 0.24 * e, (1 - e) * (i % 2 ? 1 : -1) * Math.min(1, u * 3)]; }), x.ease.linear);
      const hold = Array.from({ length: 25 }, (_, i) => wall(i, 1.7, 0.86).add(off)); await x.tween(110, (k) => place((i) => [hold[i].clone().addScaledVector(v.n, k * 0.45).addScaledVector(v.r, k * lean * 0.35), 0.86, 0]), x.ease.out);
      const hold2 = hold.map((p) => p.clone().addScaledVector(v.n, 0.45).addScaledVector(v.r, lean * 0.35)); await x.tween(130, (k) => place((i) => [hold2[i].clone().lerp(wall(i, 0.8), k), 0.86 + 0.14 * k, 0]), x.ease.in);
      x.hit(0, 2); x.shake(0.6); x.ring(x.ground, RED, { r: 3 }); for (let i = 0; i < 3; i++) x.spr({ p: x.at(0.3 + i * 0.25, 0.9), tile: 'burst', c: i % 2 ? GOLD : RED, k: 1.1, s: [0.5, 1.9, 1.3], life: 0.16, add: 0 });
      await x.tween(120, (k) => place((i) => [wall(i, 0.8 - k * 0.1, 1 - k * 0.45), 1 - k * 0.3, 0]), x.ease.in);
      for (let i = 0; i < 25; i++) { const p = wall(i, 0.7, 0.6); if (i < x.some(25)) x.block({ p, v: p.clone().sub(x.at(0.45, 0)).normalize().multiplyScalar(x.rnd(3, 6)).add(x.V(0, 2.5, 0)), c: i % 3 ? RED : BLUSH, s: x.V(0.46, 0.34, 0.12), life: x.rnd(0.8, 1.3) }); } x.hit(1, 2);
    } finally { x.drop(slabs); for (const f of faces) x.drop(f); }
  },
  // four students line up under one team; each runs in and throws themselves at the foe
  async 'team-of-four'(x) {
    const { THREE } = x, v = eye(x), hits = Math.max(1, Math.min(4, x.hits)), tags = [['14', '9th'], ['16', '11th'], ['anonymous', ''], ['17', '12th']], hues = [RED, GOLD, NAVY, '#e9d9d2'], kids = [];
    const mine = eye(x, x.side), way = x.side === 'player' ? 1 : -1; mine.see(380, way * 1.75, 7.4, 1.9, 1.15);
    const spot = (i) => mine.p(way * (1.75 + i * 1.02), 0, 0.75 - i * 0.12);
    try {
      for (let i = 0; i < 4; i++) {
        const g = new THREE.Group(), skin = x.mat(hues[i], { rough: 0.35 }), cap = x.mat(i === 2 ? RED : INK, { rough: 0.5 }); g.add(x.mesh(x.geo('body', () => fuse(lathe([[0, 0], [0.33, 0], [0.35, 0.06], [0.27, 0.16], [0.17, 0.5], [0.13, 0.72], [0.22, 0.77], [0.22, 0.83], [0, 0.86]], 32), ball(0.27, 24).translate(0, 1.04, 0))), skin), x.mesh(x.geo('cap', () => fuse(cyl(0.2, 0.12, 24).translate(0, 1.27, 0), rbox(0.62, 0.045, 0.62, 0.015).translate(0, 1.35, 0), rod([0, 1.38, 0], [0.33, 1.36, 0.33], 0.014, 6), rod([0.33, 1.37, 0.33], [0.34, 1.12, 0.34], 0.022, 6))), cap));
        const w = x.mesh(x.geo('badge', () => new THREE.PlaneGeometry(0.88, 0.377)), x.mat('#e9e2df', { map: x.pic(`badge${i}`, 280, 120, (c) => { c.fillStyle = BLUSH; c.fillRect(0, 0, 280, 120); c.fillStyle = i === 2 ? NAVY : RED; c.fillRect(0, 0, 14, 120); const [a, b] = tags[i]; if (b) { text(c, a, 32, 64, { size: 76, weight: 800, color: DEEP }); text(c, b, 262, 66, { size: 54, weight: 700, align: 'right', color: INK }); } else text(c, a, 146, 63, { size: 44, weight: 800, align: 'center', color: INK, max: 236 }); }), rough: 0.6 })), t = new THREE.Group(); w.position.z = 0.028; t.add(x.mesh(x.geo('badgeb', () => rbox(0.93, 0.43, 0.05, 0.02)), x.mat(i === 2 ? NAVY : RED)), w); t.position.y = 1.78; g.add(t); g.position.copy(spot(i)); g.scale.setScalar(0.01); x.add(g); kids.push([g, t]);
      }
      x.release(0.2); await Promise.all(kids.map(async ([g, t], i) => { await x.wait(i * 75); const y = x.side === 'player' ? 0.1 : -0.1; t.rotation.y = y; x.dust(spot(i), 4, 0.6); await x.tween(230, (k) => { g.scale.set(1.12 * Math.max(0.01, 2 - k), 1.12 * Math.max(0.01, k), 1.12 * Math.max(0.01, 2 - k)); g.scale.multiplyScalar(Math.min(1, k + 0.2)); }, x.ease.back); g.scale.setScalar(1.12); })); await x.wait(190); v.see(420, -0.5, 8.4, 2.1, 1.3);
      await Promise.all(kids.map(async ([g, t], i) => {
        await x.wait(i * 135); const a = spot(i), last = i === 3, b = x.at(0.3 + (i % 2) * 0.28, 0.35).addScaledVector(x.right, (i - 1.5) * 0.18), jump = a.clone().lerp(x.ground, 0.52);
        await x.tween(210, (k) => { g.position.lerpVectors(a, jump, k); g.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.22; g.rotation.z = Math.sin(k * Math.PI * 4) * 0.16; }, x.ease.linear); x.dust(jump, 3, 0.6); t.visible = false;
        await x.tween(170, (k) => { g.position.lerpVectors(jump, b, k); g.position.y += Math.sin(k * Math.PI) * 0.85; g.rotation.set(0, 0, 0); g.rotateOnAxis(x.right, -k * 5.2); }, x.ease.in);
        x.spr({ p: b, tile: 'burst', c: hues[i], k: 1.15, s: [0.4, 1.8, 1.2], life: 0.16, add: 0 }); x.ring(x.ground, hues[i], { r: 2.2, ms: 280 }); x.shake(0.35); if (last) x.hit(hits - 1, hits); else if (i < hits - 1 || hits === 1) x.hit(Math.min(i, Math.max(0, hits - 2)), Math.max(2, hits));
        const c = b.clone().addScaledVector(x.dir, -1.5).addScaledVector(x.right, (i - 1.5) * 0.9).setY(0); if (!last) { await x.tween(260, (k) => { g.position.lerpVectors(b, c, k); g.position.y += Math.sin(k * Math.PI) * 0.7; g.rotation.set(0, 0, 0); g.rotateOnAxis(x.right, k * 6.28); }, x.ease.out); } else for (let j = 0; j < x.some(8); j++) x.block({ p: b, v: x.sph(4).setY(x.rnd(3, 6)), c: x.pick(hues), s: x.V(0.3, 0.03, 0.3), life: 1.1 });
      }));
      await x.wait(60); await x.tween(130, (k) => { for (const [g] of kids) g.scale.setScalar(Math.max(0.01, 1.12 * (1 - k))); }, x.ease.in);
    } finally { for (const [g] of kids) x.drop(g); }
  },
  // a search finds the problem and opens its solution; then a compass the height of the court draws it round the foe
  async 'problem-atlas'(x) {
    const { THREE } = x, v = eye(x), s = x.screen({ at: x.mid(0.5, 2.35), w: 3.9, px: [980, 620], body: RED, draw(g, W, H, t) {
      g.fillStyle = '#d9c8c6'; g.fillRect(0, 0, W, H); box(g, 28, 26, W - 56, 96, 46, BLUSH, RED, 5); const w = text(g, typed('triangle in a circle', t - 0.05, 52), 72, 76, { size: 52, weight: 700, color: INK }); caret(g, 72 + w, 75, t, { h: 56, color: RED }); chip(g, 'Geometry', 28, 170, { fill: ramp(t, 0.3, 0.36) > 0.5 ? RED : '#c3aeac', color: BLUSH, size: 40, pad: 24 }); for (let i = 0; i < 5; i++) dot(g, 320 + i * 44, 170, 15, i < 3 && t > 0.34 ? RED : '#b9a3a1');
      const k = ramp(t, 0.4, 0.56); for (let i = 2; i >= 0; i--) box(g, 28 + i * 14, 226 + i * 12, W - 56 - i * 28, 330, 18, i ? '#cbb5b3' : BLUSH, i ? '' : RED, 4); figure(g, 196, 398, 116, RED, k); text(g, 'Solution', 360, 284, { size: 54, weight: 800, color: DEEP }); g.save(); g.globalAlpha = k; g.font = 'italic 600 64px Georgia, serif'; g.fillStyle = INK; g.textBaseline = 'middle'; g.fillText('a / sin A = 2R', 360, 376); g.restore(); for (let i = 0; i < 3; i++) box(g, 360, 438 + i * 34, [500, 460, 280][i] * ramp(t, 0.46 + i * 0.05, 0.58 + i * 0.05), 14, 7, '#a8908e');
    } });
    x.see('show', 300); s.open(190); x.release(); await x.wait(730); s.close(220); v.see(400, 0.05, 9.2, 3.2, 1.75);
    // legs hang from the hinge; `pin` stands in the ground beside the foe and `pen` runs round
    const R = 2.4, HY = 3.65, steel = x.mat('#cfd4e0', { rough: 0.22, metal: 0.65 }), g = new THREE.Group(), pinL = new THREE.Group(), penL = new THREE.Group(), L = Math.hypot(R, HY), legG = x.geo('leg', () => fuse(cyl(0.05, L * 0.72, 14, 0.115).translate(0, -L * 0.36, 0), cyl(0.1, 0.3, 16).translate(0, -L * 0.7, 0)));
    pinL.add(x.mesh(legG, steel), x.mesh(x.geo('needle', () => cyl(0.012, HY - L * 0.72, 10, 0.05).translate(0, -(HY + L * 0.72) / 2, 0)), steel)); penL.add(x.mesh(legG, steel), x.mesh(x.geo('pencil', () => cyl(0.08, L * 0.2, 12).translate(0, -L * 0.83, 0)), x.mat(RED, { rough: 0.35 })), x.mesh(x.geo('lead', () => new THREE.ConeGeometry(0.08, L * 0.07, 12).rotateX(Math.PI).translate(0, -L * 0.965, 0)), x.mat(INK)));
    g.add(x.mesh(x.geo('hinge', () => fuse(cyl(0.24, 0.3, 28).rotateX(Math.PI / 2), cyl(0.07, 0.5, 16).translate(0, 0.42, 0), ball(0.1, 16).translate(0, 0.68, 0))), x.mat(GOLD, { rough: 0.25, metal: 0.4 })), pinL, penL);
    const N = 72, ink = x.add(x.inst(x.geo('ink', () => rbox((TAU * R) / N + 0.02, 0.06, 0.17, 0.02)), x.lit('#ffe2b4', 1.15), N)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = x.V(0, 1, 0), sides = [], q0 = Math.atan2(v.n.z, v.n.x) + 0.7, on = (q, y = 0.05) => x.V(x.ground.x + Math.cos(q) * R, y, x.ground.z + Math.sin(q) * R); ink.castShadow = false; ink.count = 0;
    for (let i = 0; i < N; i++) { const q = q0 + ((i + 0.5) / N) * TAU; ink.setMatrixAt(i, M.compose(on(q), Q.setFromAxisAngle(U, Math.PI / 2 - q), x.V(1, 1, 1))); }
    try {
      await x.prop(g, async () => {
        const open = Math.atan2(R, HY), top = x.ground.clone().setY(HY + 0.02), pose = (q, y) => { g.position.set(top.x, y, top.z); g.rotation.set(0, -q, 0); }; penL.rotation.z = 0.04; pose(q0, HY + 4);
        await x.tween(230, (k) => { pose(q0 - (1 - k) * 2, HY + (1 - k) * 4); }, x.ease.in); x.hit(0, 3); x.shake(0.5); x.dust(x.ground, 8, 1); x.spr({ p: x.at(0.9, 0.3), tile: 'burst', c: GOLD, k: 1.2, s: [0.3, 1.5, 1], life: 0.15, add: 0.1 });
        await x.tween(130, (k) => { penL.rotation.z = 0.04 + (open - 0.04) * k; }, x.ease.back); x.ring(on(q0), GOLD, { r: 0.8, ms: 200 });
        await x.tween(430, (k) => { const q = q0 + k * TAU; pose(q, HY + 0.02); ink.count = Math.min(N, Math.ceil(k * N)); const p = on(q); x.spr({ p, v: x.V(x.rnd(-1, 1), x.rnd(1, 3.5), x.rnd(-1, 1)), tile: 'spark', c: GOLD, k: 1.7, s: [0.22, 0.02], life: 0.35, add: 0.4, g: 8, long: 0.3 }); x.spr({ p, tile: 'glow', c: '#ffdcb0', k: 1.5, s: [0.7, 0.1], life: 0.16, add: 0.6 }); }, x.ease.inOut); x.hit(1, 3);
        x.tween(260, (k) => { pose(q0 + TAU, HY + k * 4); penL.rotation.z = open * (1 - k); }, x.ease.in); const T = [0, 1, 2].map((i) => on(q0 + 0.55 + (i / 3) * TAU, 0.07)); for (let i = 0; i < 3; i++) { const a = T[i], b = T[(i + 1) % 3], m = x.add(x.mesh(x.geo('side', () => rbox(1, 0.06, 0.12, 0.02)), x.lit(RED, 2.2))), d = b.clone().sub(a), len = d.length(); m.castShadow = false; m.quaternion.setFromUnitVectors(x.V(1, 0, 0), d.normalize()); sides.push(m); x.tween(110, (k) => { m.position.copy(a).addScaledVector(d, (len * k) / 2); m.scale.x = Math.max(0.01, len * k); }, x.ease.linear); await x.wait(50); }
        await x.wait(70); x.ring(x.ground, GOLD, { r: R * 1.5, ms: 380 }); for (let i = 0; i < x.some(26); i++) { const q = x.rnd(0, TAU), w = R * Math.sqrt(Math.random()); x.spr({ p: x.V(x.ground.x + Math.cos(q) * w, 0.1, x.ground.z + Math.sin(q) * w), v: x.V(0, x.rnd(4, 9), 0), tile: x.pick(['plus', 'spark', 'star']), c: x.pick([GOLD, '#ff6a72', '#ffe6c8']), k: 1.5, s: [0.36, 0.05], life: x.rnd(0.35, 0.7), add: 0.25, long: 0.1, rot: 0 }); } x.hit(2, 3); await x.wait(140);
      });
    } finally { x.drop(ink); for (const m of sides) x.drop(m); }
  },
  // answers are typed and each drops into its own tray of the store; after a sign-in they all rise again
  async 'saved-locally'(x) {
    const { THREE } = x, v = eye(x, x.side), vals = ['211', '64', '17'], rings = [], tiles = [], RR = Math.max(1.35, Math.max(x.size.x, x.size.z) * 0.5 + 0.35);
    v.see(320, 1.05, 6.6, 2.1, 1.3);
    const s = x.screen({ at: v.p(2.75, 1.6, 0.4), w: 2.1, px: [700, 560], body: RED, draw(g, W, H, t) {
      g.fillStyle = '#d9c8c6'; g.fillRect(0, 0, W, H); vals.forEach((w, i) => { const y = 28 + i * 132, k = t - 0.1 - i * 0.17; box(g, 28, y, W - 56, 112, 24, BLUSH, k > 0.12 ? RED : '#b9a3a1', 5); text(g, String(i + 1), 60, y + 58, { size: 48, weight: 800, color: '#a8908e' }); const q = text(g, typed(w, k, 26), 130, y + 58, { size: 70, weight: 800, color: INK }); if (k > 0 && k < 0.14) caret(g, 130 + q, y + 56, 0, { h: 70, color: RED }); check(g, W - 92, y + 56, 32, { color: '#2f9e62', k: ramp(k, 0.1, 0.22) }); });
      const back = t > 0.95; box(g, 28, 432, W - 56, 100, 48, back ? '#2f9e62' : t > 0.62 ? DEEP : '#b9a3a1'); text(g, back ? 'All here' : t > 0.62 ? 'Reloading' : 'Saving', W / 2, 484, { size: 54, weight: 800, align: 'center', color: '#efe4e0' });
    } });
    s.open(190); x.release(0);
    try {
      for (let i = 0; i < 3; i++) {
        const g = new THREE.Group(); g.add(x.mesh(x.geo('tray', () => lathe([[0.9, -0.07], [1.12, -0.07], [1.15, -0.05], [1.15, 0.05], [1.12, 0.07], [0.9, 0.07], [0.88, 0.05], [0.88, -0.05], [0.9, -0.07]], 72)), x.mat([DEEP, RED, '#e2505a'][i], { rough: 0.25 })), x.mesh(x.geo('rim', () => tor(1.155, 0.022, 96).rotateX(Math.PI / 2)), x.lit(GOLD, 1.5))); g.position.copy(x.home).setY(-0.3); g.scale.set(RR, 1, RR); x.add(g); rings.push(g);
        const t = new THREE.Group(), f = x.mesh(x.geo('valf', () => new THREE.PlaneGeometry(0.72, 0.42)), x.mat('#e9e2df', { map: x.pic(`val${i}`, 240, 140, (c) => { c.fillStyle = BLUSH; c.fillRect(0, 0, 240, 140); text(c, vals[i], 120, 76, { size: 96, weight: 800, align: 'center', color: DEEP }); }), rough: 0.5 })); f.position.z = 0.056; t.add(x.mesh(x.geo('val', () => rbox(0.82, 0.52, 0.1, 0.04)), x.mat(RED)), f); t.scale.setScalar(0.01); t.rotation.y = v.yaw; x.add(t); tiles.push(t);
      }
      const seat = (i) => x.home.clone().addScaledVector(v.n, RR * 1.17).addScaledVector(v.r, i * 0.76 + 0.22).setY(0.3 + i * 0.3);
      await Promise.all(tiles.map(async (t, i) => {
        await x.wait(130 + i * 170); const a = s.point(200, 84 + i * 132, 0.15), b = seat(i), g = rings[i], y = 0.22 + i * 0.3; x.tween(190, (k) => { g.position.y = -0.3 + (y + 0.3) * k; g.rotation.y = (1 - k) * 2; }, x.ease.back);
        await x.tween(270, (k) => { t.position.lerpVectors(a, b, k); t.position.y += Math.sin(k * Math.PI) * 0.8; t.scale.setScalar(Math.max(0.01, 0.6 + k * 0.4)); t.rotation.x = k * TAU; }, x.ease.inOut); x.spr({ p: b, tile: 'ring', c: GOLD, k: 1.4, s: [0.3, 1.4], life: 0.24, add: 0.3 }); x.shake(0.12);
      }));
      await x.wait(110); const tops = tiles.map((_, i) => x.home.clone().addScaledVector(v.r, (i - 1) * 1.0).addScaledVector(v.n, 0.9).setY(x.size.y * 0.55 + 0.75));
      x.pillar(x.home, GOLD, { r: RR, ms: 480 }); x.ring(x.home, GOLD, { r: RR * 2.1 }); x.A.bob(x.side);
      await x.tween(280, (k) => { tiles.forEach((t, i) => { t.position.lerpVectors(seat(i), tops[i], k); t.rotation.x = 0; t.rotation.y = v.yaw + (1 - k) * -TAU; t.scale.setScalar(1 + k * 0.2); }); rings.forEach((g, i) => { g.rotation.y = k * (i % 2 ? -2 : 2); }); }, x.ease.back); await x.wait(130); s.close(150);
      await x.tween(170, (k) => { tiles.forEach((t) => t.scale.setScalar(Math.max(0.01, 1.2 * (1 - k)))); rings.forEach((g, i) => { g.position.y = 0.22 + i * 0.3 - k * 1.3; }); }, x.ease.in);
    } finally { for (const o of [...rings, ...tiles]) x.drop(o); }
  },
  // the first round's scores stand up as bars and a line is drawn; three teams stay. The final is three days of proofs: a page a day, written
  // out, shut round the foe like a triangle, and closed with the square that ends a proof
  async 'final-round'(x) {
    const { THREE: T, V } = x, N = 12, IN = [2, 5, 9], score = [9, 14, 23, 11, 16, 25, 7, 13, 10, 24, 15, 8], all = new T.Group(), O = new T.Object3D(), hi = new T.Color(GOLD), lo = new T.Color(RED), yaw0 = -0.06, row = (/** @type {number} */ i) => x.mid(0.5, 0, 0).add(V((i - 5.5) * 0.44 + 0.1, 0, 0)), step = (/** @type {number} */ ms, /** @type {(k: number) => void} */ f, /** @type {any} */ e = x.ease.out) => { f(0); return x.tween(ms, f, e); };
    // a bar a team, four heads on each
    const bars = x.inst(x.geo('frbar', () => rbox(0.36, 1, 0.36, 0.03, 2).translate(0, 0.5, 0)), x.mat('#ffffff', { rough: 0.28, glow: 0.04 }), N), heads = x.inst(x.geo('frhead', () => ball(0.075, 12)), x.mat(BLUSH, { rough: 0.35, glow: 0.12 }), N * 4), high = Array.from({ length: N }, () => 0), y0 = Array.from({ length: N }, () => 0), base = Array.from({ length: N }, (_, i) => row(i)); all.add(bars, heads);
    const lay = () => { base.forEach((b, i) => { const h = Math.max(0.001, high[i] ?? 0), dn = y0[i] ?? 0; O.position.copy(b).setY(dn); O.rotation.set(0, yaw0, 0); O.scale.set(1, h, 1); O.updateMatrix(); bars.setMatrixAt(i, O.matrix); O.scale.setScalar(h > 0.05 ? 1 : 0.001); for (let j = 0; j < 4; j++) { O.position.copy(b).add(V((j % 2 ? 1 : -1) * 0.085, dn + h + 0.075 + (j > 1 ? 0.14 : 0), 0)); O.updateMatrix(); heads.setMatrixAt(i * 4 + j, O.matrix); } }); bars.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; }; for (let i = 0; i < N; i++) bars.setColorAt(i, lo);
    const cutY = 1.98, rule = x.mesh(x.geo('frrule', () => rbox(1, 0.035, 0.05, 0.01, 1)), x.mat('#ffffff', { rough: 0.2, glow: 0.9 })); rule.rotation.y = yaw0; rule.position.copy(x.mid(0.5, cutY, 0)); rule.visible = false; all.add(rule);
    // a page a day
    const pages = [0, 1, 2].map((i) => { const g = new T.Group(), p = plate(x, `frday${i}`, [1.5, 2.0, 0.12], RED, 512, (/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) => {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.fillStyle = RED; c.fillRect(0, 0, W, 118); text(c, `Day ${i + 1}`, 34, 62, { size: 72, weight: 900, color: '#ffffff' }); text(c, 'Prove', W - 34, 64, { size: 50, weight: 700, align: 'right', color: '#ffd9cf' }); const S = 'Georgia, serif', wr = (/** @type {string} */ s, /** @type {number} */ y, px = 50) => { c.font = `600 ${px}px ${S}`; c.textAlign = 'left'; c.fillStyle = INK; c.fillText(s, 34, y); }; c.textBaseline = 'middle';
      if (i === 0) { wr('a² + b² = c²', 186, 62); line(c, [[70, 470], [330, 470], [330, 270], [70, 470]], INK, 7); line(c, [[300, 470], [300, 440], [330, 440]], RED, 6); text(c, 'c', 178, 338, { size: 50, weight: 800, color: RED }); } else if (i === 1) { wr('1 + 3 + 5 + …', 186, 58); for (let q = 0; q < 5; q++) for (let r = 0; r < 5; r++) box(c, 70 + q * 52, 240 + r * 52, 46, 46, 8, [RED, '#f28b7d', GOLD, '#6f7fd8', NAVY][Math.max(q, r)] ?? RED); text(c, '= n²', 400, 360, { size: 58, weight: 800, align: 'center', color: INK }); } else { wr('n primes, n → ∞', 186, 54); for (let q = 0; q < 20; q++) { const pr = [1, 2, 4, 6, 10, 12, 16, 18].includes(q); dot(c, 84 + (q % 5) * 86, 268 + Math.floor(q / 5) * 62, 26, pr ? RED : '#e9d9cf'); text(c, String(q + 1), 84 + (q % 5) * 86, 270 + Math.floor(q / 5) * 62, { size: 28, weight: 800, align: 'center', color: pr ? '#ffffff' : '#a58d86' }); } }
      [420, 380, 300].forEach((w, j) => line(c, Array.from({ length: 26 }, (_, q) => [34 + (q / 25) * w, 528 + j * 36 + Math.sin(q * 2.1 + j) * 7]), '#5b4a4d', 6)); box(c, W - 76, H - 62, 42, 42, 4, INK);
    }, { glow: 0.42, both: true, r: 0.06 }); g.add(p); const blind = x.mesh(x.geo('frblind', () => new T.PlaneGeometry(1.42, 1.6).translate(0, -0.8, 0)), x.mat('#fffaf0', { rough: 0.6, glow: 0.2 })); blind.position.set(0, 0.62, 0.07); g.add(blind); g.visible = false; all.add(g); return { g, blind }; });
    await x.prop(all, async () => {
      x.see('show', 300); lay(); await step(430, (/** @type {number} */ k) => { base.forEach((_, i) => { const u = Math.min(1, Math.max(0, k * 1.7 - i * 0.055)); high[i] = (score[i] ?? 9) * 0.095 * x.ease.back(u); }); lay(); }, x.ease.linear); x.release(0.2);
      // the line, and who is under it
      rule.visible = true; await step(200, (/** @type {number} */ k) => { rule.scale.x = Math.max(0.01, k * 6.2); }); IN.forEach((i) => { bars.setColorAt(i, hi); const p = base[i]?.clone().setY((high[i] ?? 2) + 0.2); if (p) { x.spr({ p, tile: 'burst', c: GOLD, k: 1.4, s: [0.3, 1.3, 0.5], life: 0.2, add: 0.3 }); x.light(p, GOLD, 18); } }); bars.instanceColor.needsUpdate = true; await x.wait(130);
      const tall = high.slice(); await step(300, (/** @type {number} */ k) => { base.forEach((_, i) => { if (!IN.includes(i)) y0[i] = -k * ((tall[i] ?? 1) + 0.5); }); rule.scale.y = rule.scale.z = Math.max(0.01, 1 - k); lay(); }, x.ease.in); rule.visible = false;
      // each of the three opens as a day, and the proof is written down it
      const at = [0, 1, 2].map((i) => x.mid(0.5, 1.95, 0).add(V((i - 1) * 1.7 + 0.1, 0, 0.3))), from = IN.map((i) => (base[i] ?? V()).clone().setY(1.2)); pages.forEach(({ g }) => { g.visible = true; }); const col = IN.map((i) => high[i] ?? 2);
      await step(300, (/** @type {number} */ k) => { pages.forEach(({ g }, i) => { g.position.lerpVectors(from[i] ?? at[0], at[i] ?? at[0], k); g.rotation.y = yaw0 + (1 - k) * 3.14; g.scale.set(0.25 + k * 0.75, 0.9 + k * 0.1, 1); }); IN.forEach((i, j) => { high[i] = (col[j] ?? 2) * (1 - k); }); if (k >= 1) IN.forEach((i) => { y0[i] = -4; }); lay(); }, x.ease.out);
      await step(420, (/** @type {number} */ k) => { pages.forEach(({ blind }, i) => { const u = Math.min(1, Math.max(0.002, k * 1.35 - i * 0.16)); blind.scale.y = Math.max(0.001, 1 - u); blind.position.y = 0.62 - u * 1.6; }); }, x.ease.linear); pages.forEach(({ blind }) => { blind.visible = false; });
      // they stand round the foe, one a side
      x.see('foe', 330); const { P, yaw } = plane(x), R = 1.24, side = [0, 1, 2].map((i) => { const a = yaw + ((i + 0.5) / 3) * TAU, c = Math.max(1.12, x.foeSize.y * 0.5); return { a, p: x.ground.clone().add(V(Math.sin(a) * R, c, Math.cos(a) * R)) }; }), a0 = pages.map(({ g }) => g.position.clone());
      await Promise.all(pages.map(async ({ g }, i) => { await x.wait(60 + i * 95); const e = side[i], r0 = g.rotation.y; if (!e) return; const up = e.p.clone().add(V(0, 1.7, 0)); await step(270, (/** @type {number} */ k) => { g.position.lerpVectors(a0[i] ?? up, up, k); g.position.y += Math.sin(k * 3.14) * 0.5; g.rotation.y = r0 + (e.a - r0) * k; g.scale.setScalar(1 + k * 0.06); }, x.ease.inOut); await step(90, (/** @type {number} */ k) => g.position.lerpVectors(up, e.p, k), x.ease.in); x.dust(e.p.clone().setY(0), 4, 1); x.shake(0.25); }));
      // the square that ends a proof
      const block = new T.Group(); block.add(x.mesh(x.geo('frqed', () => rbox(1.55, 1.55, 1.55, 0.07, 3)), x.mat('#17090d', { rough: 0.16 })), x.mesh(x.geo('fredge', () => fuse(...[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [rbox(1.6, 0.05, 0.05, 0.015, 1).translate(0, a * 0.765, b * 0.765), rbox(0.05, 1.6, 0.05, 0.015, 1).translate(a * 0.765, 0, b * 0.765), rbox(0.05, 0.05, 1.6, 0.015, 1).translate(a * 0.765, b * 0.765, 0)])))), x.mat(GOLD, { rough: 0.2, glow: 0.7 }))); const name = plate(x, 'frname', [1.2, 0.44, 0.05], '#17090d', 420, (/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) => { c.fillStyle = '#17090d'; c.fillRect(0, 0, W, H); text(c, 'Q.E.D.', W / 2, H / 2 + 4, { size: 118, weight: 900, align: 'center', color: GOLD }); }, { glow: 0.8, r: 0.02 }); name.position.z = 0.78; block.add(name); block.rotation.y = yaw; all.add(block);
      const top = P(0, 5.4, 0), low = P(0, Math.max(0.8, x.foeSize.y * 0.55), 0.35); await step(180, (/** @type {number} */ k) => { block.position.copy(top).setY(6.2 - k * 1.7); block.scale.setScalar(0.4 + k * 0.6); block.rotation.y = yaw + (1 - k) * 2.4; }); await x.wait(60); const y1 = block.position.clone(); await step(115, (/** @type {number} */ k) => { block.position.lerpVectors(y1, low, k); }, x.ease.in);
      x.spr({ p: P(0, 1.2, 1.2), tile: 'burst', c: GOLD, k: 1.3, s: [0.8, 4, 2.4], life: 0.18, add: 0.25 }); x.light(P(0, 1.5, 1.4), '#ffb066', 50); x.ring(x.ground, GOLD, { r: 4.6, ms: 400 }); x.shock(P(0, 1.2, 0.4), RED, { r: 3 }); x.dust(x.ground, 12, 2); x.shake(1); x.hit(0, 1);
      // the pages fall outward
      const p0 = pages.map(({ g }) => g.position.clone()); await step(300, (/** @type {number} */ k) => { pages.forEach(({ g }, i) => { const e = side[i], b = p0[i]; if (!e || !b) return; g.position.copy(b).add(V(Math.sin(e.a) * k * 1.2, -b.y * k * k, Math.cos(e.a) * k * 1.2)); g.rotation.set(k * 1.5, e.a, 0, 'YXZ'); g.scale.setScalar(1.06 * (1 - Math.max(0, k - 0.6) * 1.8)); }); block.scale.setScalar(k < 0.45 ? 1 : Math.max(0.01, 1 - (k - 0.45) * 1.82)); }, x.ease.linear); pages.forEach(({ g }) => { g.rotation.order = 'XYZ'; });
      for (let i = 0; i < x.some(16); i++) x.block({ p: low.clone().add(x.sph(0.5)), v: x.sph(4).setY(x.rnd(1, 5)), c: x.pick(['#17090d', RED, GOLD]), s: V(0.2, 0.2, 0.2), life: x.rnd(0.5, 0.9) }); await x.wait(60);
    });
  },
};
