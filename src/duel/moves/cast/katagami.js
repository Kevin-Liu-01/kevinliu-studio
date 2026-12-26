// Katagami: a curve point dragged until the letter lashes out, one file with every weight, five styles on one skeleton, and
// five characters that are never mistaken for each other.
import { text, box, dot, line, pointer, ramp, MONO, SANS } from '../ui.js';
import { poly, slab, rbox, ball, rod, tor, fuse } from '../../models/kit.js';
import { camera } from '../../gfx.js';

const NIGHT = '#0f141c', GRID = '#1f2937', RED = '#ff5140', BLUE = '#3f7bff', PAPER = '#fdf6ee';
/** A tween whose first step is drawn at once, so nothing new shows for a frame where it was made. */
const tw = (/** @type {any} */ x, /** @type {number} */ ms, /** @type {(k: number) => void} */ f, /** @type {any} */ e = x.ease.out) => { f(0); return x.tween(ms, f, e); };
const turn = (/** @type {any} */ m) => { m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), 0); return m; };
/** Thrown off after a blow: it arcs away, spins and is gone. */
function toss(/** @type {any} */ x, /** @type {any} */ m, /** @type {any} */ v, ms = 560) { const p = m.position.clone(), s = m.scale.clone(), wx = x.rnd(3, 7), wz = x.rnd(-6, 6), r = m.rotation.clone(); return tw(x, ms, (/** @type {number} */ k) => { const q = (k * ms) / 1000; m.position.set(p.x + v.x * q, Math.max(0.25, p.y + v.y * q - 9 * q * q), p.z + v.z * q); m.rotation.set(r.x + wx * q, r.y + wx * q * 0.6, r.z + wz * q); m.scale.copy(s).multiplyScalar(k > 0.65 ? Math.max(0.001, (1 - k) / 0.35) : 1); }, x.ease.linear).then(() => x.drop(m)); }
/** A screen that has served goes out where it stands. */
const away = (/** @type {any} */ s, ms = 150) => s.move({ scale: 0.02 }, ms).then(() => { s.root.position.y = -60; return s.close(1); });
/** Where a screen stands beside who acts, seen from 'me': on the side of the foe, clear of the panels. */
const beside = (/** @type {any} */ x, y = 1.5, d = 1.65) => x.home.clone().add(x.side === 'player' ? x.V(d * 0.965, y, -d * 0.26) : x.V(-d * 0.956, y, -d * 0.29));
/** The type designer's paper: a dark ground, its grid, and the guides letters stand on. */
function sheet(/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H, /** @type {number[]} */ guides) { g.fillStyle = NIGHT; g.fillRect(0, 0, W, H); g.fillStyle = GRID; for (let i = 60; i < W; i += 60) g.fillRect(i, 0, 2, H); for (let i = 60; i < H; i += 60) g.fillRect(0, i, W, 2); g.fillStyle = '#4a74d8'; for (const y of guides) g.fillRect(0, y, W, 3); }

// ---------------------------------------------------------------- the letter a, its points, and what one of them pulls along
const PTS = [[-0.96, 1.68, 0, 0.3], [0.06, 2.36, 0.42, 0], [0.98, 1.5, 0, 0.36], [0.98, 0, 0, 0], [0.42, 0, 0, 0], [0.42, 0.3, -0.14, -0.18], [-0.32, -0.05, 0.36, 0], [-1.02, 0.66, 0, 0.36], [0, 1.42, 0.3, 0.02], [0.04, 1.92, 0.24, 0], [-0.38, 1.68, 0.05, 0.12], [-0.46, 0.68, 0, 0.2], [-0.12, 0.38, 0.26, 0], [0.4, 0.9, 0, 0.2]];
function aShape(/** @type {any} */ T) {
  const s = new T.Shape(); s.moveTo(-0.96, 1.68); s.bezierCurveTo(-0.82, 2.16, -0.4, 2.36, 0.06, 2.36); s.bezierCurveTo(0.64, 2.36, 0.98, 2.04, 0.98, 1.5); for (let i = 1; i <= 6; i++) s.lineTo(0.98, 1.5 - i * 0.25); s.lineTo(0.42, 0); s.lineTo(0.42, 0.3); s.bezierCurveTo(0.22, 0.04, -0.06, -0.05, -0.32, -0.05); s.bezierCurveTo(-0.78, -0.05, -1.02, 0.24, -1.02, 0.66); s.bezierCurveTo(-1.02, 1.18, -0.6, 1.38, 0.0, 1.42); s.lineTo(0.4, 1.46); s.lineTo(0.4, 1.56); s.bezierCurveTo(0.4, 1.8, 0.26, 1.92, 0.04, 1.92); s.bezierCurveTo(-0.18, 1.92, -0.3, 1.84, -0.38, 1.68); s.closePath();
  const h = new T.Path(); h.moveTo(0.4, 1.08); h.lineTo(0.02, 1.04); h.bezierCurveTo(-0.3, 1.0, -0.46, 0.88, -0.46, 0.68); h.bezierCurveTo(-0.46, 0.48, -0.32, 0.38, -0.12, 0.38); h.bezierCurveTo(0.2, 0.38, 0.4, 0.6, 0.4, 0.9); h.closePath(); s.holes.push(h); return s;
}
function wire(/** @type {any} */ T, /** @type {any} */ shape) { return fuse([shape, ...shape.holes].map((p) => { const pts = p.getPoints(18).map((/** @type {any} */ q) => new T.Vector3(q.x, q.y, 0.2)), c = new T.CurvePath(); pts.forEach((/** @type {any} */ a, /** @type {number} */ i) => { const b = pts[(i + 1) % pts.length]; if (a.distanceTo(b) > 1e-4) c.add(new T.LineCurve3(a, b)); }); return new T.TubeGeometry(c, 220, 0.035, 6, true); })); }
/** Pull a solid by one point: what is near it goes with it, the rest follows less. */
function pull(/** @type {any} */ geo, /** @type {string} */ tag, /** @type {number[]} */ at, /** @type {any} */ v) {
  const p = geo.attributes.position, u = geo.userData; u.base ??= p.array.slice(); if (u.tag !== tag) { u.tag = tag; u.w = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { const dx = u.base[i * 3] - at[0], dy = u.base[i * 3 + 1] - at[1], q = dx * dx + dy * dy; u.w[i] = Math.exp(-q / 0.2) * 0.86 + Math.exp(-q / 0.9) * 0.14; } }
  for (let i = 0; i < p.count; i++) { const w = u.w[i], z = u.base[i * 3 + 2]; p.setXYZ(i, u.base[i * 3] + v.x * w, u.base[i * 3 + 1] + v.y * w, z * (1 - w * Math.min(0.75, v.length() * 0.2)) + v.z * w); } p.needsUpdate = true;
}

// ---------------------------------------------------------------- a letter of any weight
/** An outline as a solid that can gain weight: `heavy(geo, w)` moves every edge out by `w`. */
function variable(/** @type {any} */ T, /** @type {any} */ shape, /** @type {number} */ d) {
  const g = slab(shape, d, 0.03, 2, 10), { shape: o, holes } = shape.extractPoints(10), all = [[o, false], ...holes.map((/** @type {any} */ h) => [h, true])], c = /** @type {number[][]} */ ([]);
  for (const [raw, hole] of all) { const p = raw.filter((/** @type {any} */ a, /** @type {number} */ i) => a.distanceTo(raw[(i + 1) % raw.length]) > 1e-4); if (T.ShapeUtils.isClockWise(p) !== hole) p.reverse(); p.forEach((/** @type {any} */ b, /** @type {number} */ i) => { const a = p[(i + p.length - 1) % p.length], q = p[(i + 1) % p.length], n = (/** @type {any} */ s, /** @type {any} */ e) => { const L = s.distanceTo(e); return [(e.y - s.y) / L, (s.x - e.x) / L]; }, [ax, ay] = n(a, b), [bx, by] = n(b, q), k = Math.max(0.35, 1 + ax * bx + ay * by); c.push([b.x, b.y, (ax + bx) / k, (ay + by) / k]); }); }
  const P = g.attributes.position, dir = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { let best = 1e9, m = c[0]; for (const q of c) { const e = (q[0] - P.getX(i)) ** 2 + (q[1] - P.getY(i)) ** 2; if (e < best) { best = e; m = q; } } dir[i * 2] = m[2]; dir[i * 2 + 1] = m[3]; }
  g.userData = { base: P.array.slice(), dir }; return g;
}
function heavy(/** @type {any} */ g, /** @type {number} */ w) { const p = g.attributes.position, { base, dir } = g.userData; for (let i = 0; i < p.count; i++) p.setXY(i, base[i * 3] + dir[i * 2] * w, base[i * 3 + 1] + dir[i * 2 + 1] * w); p.needsUpdate = true; }
const kShape = () => poly([[-0.56, -1], [-0.44, -1], [-0.44, -0.2], [-0.2, 0.06], [0.46, -1], [0.6, -1], [-0.12, 0.15], [0.58, 1], [0.44, 1], [-0.44, -0.04], [-0.44, 1], [-0.56, 1]]);

// ---------------------------------------------------------------- one skeleton, five styles
const STYLES = ['Sans', 'Round', 'Text', 'Serif', 'Mono'];
/** The bones of R, a and g in a 100 unit square each. */
const BONES = [[[[20, 0], [20, 100]], [[20, 4], [50, 4], [66, 10], [70, 26], [64, 42], [48, 50], [20, 50]], [[44, 50], [72, 100]]], [[[20, 44], [32, 34], [50, 34], [62, 44], [62, 100]], [[62, 62], [36, 62], [20, 70], [18, 84], [28, 97], [44, 97], [62, 84]]], [[[64, 36], [64, 112], [54, 126], [36, 128], [22, 120]], [[64, 48], [48, 34], [28, 38], [18, 56], [20, 82], [34, 96], [52, 94], [64, 80]]]];
const FEET = [[[8, 98, 34, 98], [8, 2, 22, 2], [60, 98, 86, 98]], [[56, 98, 78, 98]], [[60, 36, 80, 36]]];
function bones(/** @type {any} */ g, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s, /** @type {number} */ i, /** @type {string} */ color, /** @type {number} */ k) {
  const lw = [17, 19, 12, 11, 13][i], step = [84, 86, 80, 84, 92][i]; g.save(); g.globalAlpha *= k; g.strokeStyle = color; g.lineWidth = lw * s; g.lineCap = i === 1 ? 'round' : 'butt'; g.lineJoin = i === 1 ? 'round' : 'miter';
  BONES.forEach((L, j) => { const X = x + j * step * s; for (const b of L) { g.beginPath(); b.forEach(([a, c], n) => { const [pa, pc] = b[Math.max(0, n - 1)]; if (!n) g.moveTo(X + a * s, y + c * s); else if (n === b.length - 1 || b.length < 3) g.lineTo(X + a * s, y + c * s); else { const [na, nc] = b[n + 1]; g.quadraticCurveTo(X + a * s, y + c * s, X + ((a + na) / 2) * s, y + ((c + nc) / 2) * s); } void pa; void pc; }); g.stroke(); } if (i > 2) for (const [a, b, c, d] of FEET[j]) { g.beginPath(); g.lineWidth = lw * s * (i === 3 ? 0.62 : 0.9); g.moveTo(X + a * s, y + b * s); g.lineTo(X + c * s, y + d * s); g.stroke(); g.lineWidth = lw * s; } }); g.restore();
}

// ---------------------------------------------------------------- 0 O 1 l I
const GLYPHS = { I: [[-0.3, -0.5], [0.3, -0.5], [0.3, -0.33], [0.1, -0.33], [0.1, 0.33], [0.3, 0.33], [0.3, 0.5], [-0.3, 0.5], [-0.3, 0.33], [-0.1, 0.33], [-0.1, -0.33], [-0.3, -0.33]], 1: [[-0.32, -0.5], [0.32, -0.5], [0.32, -0.33], [0.1, -0.33], [0.1, 0.5], [-0.08, 0.5], [-0.32, 0.3], [-0.22, 0.17], [-0.1, 0.26], [-0.1, -0.33], [-0.32, -0.33]], l: [[-0.26, 0.5], [0.1, 0.5], [0.1, -0.2, 0.08], [0.18, -0.33, 0.05], [0.34, -0.33], [0.34, -0.5], [0.08, -0.5, 0.16], [-0.1, -0.36, 0.1], [-0.1, 0.33], [-0.26, 0.33]] };

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // the drawn letter stands on the court; a pointer takes one of its points, stretches the curve, and lets it fly at the foe
  async 'bezier-points'(x) {
    const { THREE: T, V } = x, g = new T.Group(), shape = aShape(T), body = x.geo('a', () => slab(shape, 0.36, 0.03, 2, 22)), red = x.geo('aw', () => wire(T, shape));
    g.position.copy(x.mid(0.4, 0.3)); turn(g); g.updateMatrixWorld(true); const side = g.worldToLocal(g.position.clone().add(x.dir)).x > 0 ? 1 : -1, tag = side > 0 ? 'r' : 'l', at = side > 0 ? [0.98, 1.5] : [-0.96, 1.68], S = 1.12;
    pull(body, tag, at, V()); pull(red, tag, at, V()); g.add(x.mesh(body, x.mat(PAPER, { rough: 0.6 })), x.mesh(red, x.mat(RED, { rough: 0.35, glow: 0.4 })));
    const sq = x.geo('pt', () => rbox(0.15, 0.15, 0.12, 0.02)), end = x.geo('end', () => ball(0.055, 12)), blue = x.mat(BLUE, { rough: 0.25, glow: 0.35 }), ink = x.mat('#18223c'), kn = PTS.filter(([a, b]) => a !== at[0] || b !== at[1]);
    for (const [px, py, hx, hy] of kn) { const p = x.mesh(sq, blue); p.position.set(px, py, 0.22); g.add(p); if (hx || hy) for (const q of [1, -1]) { const h = x.mesh(end, ink); h.position.set(px + hx * q, py + hy * q, 0.26); g.add(h); } }
    g.add(x.mesh(x.geo('arms', () => fuse(kn.filter(([, , a, b]) => a || b).map(([px, py, hx, hy]) => rod([px - hx, py - hy, 0.26], [px + hx, py + hy, 0.26], 0.013, 5)))), blue));
    // the point in hand, its handle, and the pointer on it
    const tip = new T.Group(), arm = x.mesh(x.geo('arm', () => fuse(rod([0, -0.75, 0], [0, 0.75, 0], 0.022, 6), ball(0.09, 12).translate(0, 0.75, 0), ball(0.09, 12).translate(0, -0.75, 0))), blue), cur = x.mesh(x.geo('cur', () => slab(poly([[0, 0, 0.02], [0.52, -0.3, 0.04], [0.25, -0.35, 0.02], [0.12, -0.62, 0.04]]), 0.12, 0.02)), x.mat('#18223c', { rough: 0.25 }));
    cur.position.set(0.06, -0.04, 0.2); tip.add(x.mesh(x.geo('tip', () => rbox(0.3, 0.3, 0.26, 0.04)), x.mat(BLUE, { rough: 0.2, glow: 0.7 })), arm, cur); g.add(tip);
    const v = V(), set = (/** @type {any} */ q) => { v.copy(q); pull(body, tag, at, v); pull(red, tag, at, v); tip.position.set(at[0] + v.x, at[1] + v.y, 0.24 + v.z); arm.scale.setScalar(1); arm.rotation.z = Math.atan2(v.y, v.x) * 0.4; };
    set(V()); x.see('show', 300);
    await x.prop(g, async () => {
      const show = tw(x, 240, (/** @type {number} */ k) => g.scale.setScalar(Math.max(0.01, S * k)), x.ease.back); await x.wait(210); await show;
      const up = V(side * 0.85, 0.75, 0.1), back = V(-side * 1.9, 0.95, 0.5), q = V();
      await tw(x, 230, (/** @type {number} */ k) => set(q.copy(up).multiplyScalar(k)), x.ease.inOut); await tw(x, 210, (/** @type {number} */ k) => set(q.lerpVectors(up, back, k)), x.ease.inOut); x.see([V(x.dir.x * 0.5 - 0.3, 2.0, x.to === 'rival' ? 7.0 : 8.8), x.mid(0.66, 1.4)], 340);
      await tw(x, 170, (/** @type {number} */ k) => set(q.copy(back).multiplyScalar(1 + k * 0.12).add(V(Math.sin(k * 50) * 0.03, Math.cos(k * 44) * 0.03, 0)))); x.release(0.3); cur.visible = false;
      g.updateMatrixWorld(true); const a = v.clone(), b = g.worldToLocal(x.at(0.55, 0.25)).sub(V(at[0], at[1], 0.24)), p = V();
      await tw(x, 130, (/** @type {number} */ k) => { set(q.lerpVectors(a, b, k)); tip.getWorldPosition(p); x.spr({ p, tile: 'glow', c: '#8fb2ff', k: 1.3, s: [0.8, 0], life: 0.16, add: 0.4 }); tip.scale.setScalar(1 + k * 0.5); arm.scale.setScalar(Math.max(0.01, 1 - k * 1.6)); }, x.ease.in);
      const h = x.at(0.55, 0.3); x.hit(0, 1); x.spr({ p: h, tile: 'ring', c: BLUE, k: 1.3, s: [0.4, 2.8], life: 0.26, add: 0.1 }); for (let i = 0; i < x.some(12); i++) x.block({ p: h, v: x.sph(5).setY(x.rnd(2, 6)), c: x.pick([BLUE, RED, PAPER]), s: V(0.16, 0.16, 0.16), life: x.rnd(0.6, 1.1) });
      await x.wait(110); await tw(x, 190, (/** @type {number} */ k) => { set(q.copy(b).multiplyScalar((1 - k) * Math.cos(k * 9))); g.scale.setScalar(Math.max(0.01, S * (k > 0.6 ? (1 - k) / 0.4 : 1))); }, x.ease.linear);
    });
  },
  // the slider runs from 100 to 900; the letter over the foe thickens with it until it is too heavy to stay up
  async 'weight-axis'(x) {
    const { THREE: T, V } = x, at = (/** @type {number} */ t) => ramp(t, 0.16, 0.62) * 0.5 + ramp(t, 0.72, 1.12) * 0.5;
    const s = x.screen({ at: x.mid(0.5, 2.35), w: 4.1, px: [960, 520], body: '#dfe6f2', draw(/** @type {any} */ g, W, H, t) {
      const k = at(t), w = 100 + k * 800; sheet(g, W, H, [80, 318]); g.font = `${Math.round(w / 50) * 50} 300px ${SANS}`; g.fillStyle = '#e8ebf4'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('Rag', 48, 318); text(g, String(Math.round(w / 10) * 10), W - 48, 250, { size: 118, weight: 700, mono: true, color: RED, align: 'right' }); text(g, 'weight', W - 50, 130, { size: 42, color: '#8fa3c4', align: 'right', mono: true });
      line(g, [[60, 436], [W - 60, 436]], '#5a6a86', 8); for (let i = 0; i < 9; i++) g.fillRect(58 + (i * (W - 120)) / 8, 416, 5, 40); line(g, [[60, 436], [60 + k * (W - 120), 436]], RED, 12); dot(g, 60 + k * (W - 120), 436, 34, RED); dot(g, 60 + k * (W - 120), 436, 13, '#e8ebf4');
    } });
    x.see('show', 300); s.open(200); x.release(0.2); await x.wait(600);
    const geo = x.geo('k', () => variable(T, kShape(), 0.46)), m = new T.Group(), face = x.mesh(geo, x.mat('#ffcd2e', { rough: 0.32, glow: 0.1 })); heavy(geo, 0); m.add(face); m.position.copy(x.ground).setY(3.9); turn(m);
    x.see(x.to === 'rival' ? [V(-0.8, 1.9, 6.6), V(2.1, 2.05, -1.8)] : [V(0.9, 1.9, 10.4), V(-2.1, 2.0, 1.9)], 330); s.aside(); let kg = 0; x.add(m);
    await tw(x, 480, (/** @type {number} */ k) => { kg = at(s.t); heavy(geo, Math.max(0, kg - 0.45) * 0.42); m.scale.set(1.12, 1.12, 0.4 + kg * 1.5); m.position.y = 3.85 - k * 0.3 + Math.sin(k * 60) * 0.03 * kg; m.rotation.z = Math.sin(k * 9) * 0.05; if (kg > 0.55 && x.touch === false) x.dust(x.ground, 1, 0.5); }, x.ease.linear);
    heavy(geo, 0.23); const y0 = m.position.y, y1 = 1.12 + x.foeSize.y * 0.34; await tw(x, 60, (/** @type {number} */ k) => { m.position.y = y0 + k * 0.28; }); await tw(x, 130, (/** @type {number} */ k) => { m.position.y = y0 + 0.28 - (y0 + 0.28 - y1) * k; m.scale.set(1.12 - k * 0.06, 1.12 + k * 0.14, 1.9); }, x.ease.in);
    x.hit(0, 1); x.shake(0.8); x.dust(x.ground, 22, 2); x.ring(x.ground, x.d.hue, { r: 4.6, ms: 520 }); for (let i = 0; i < x.some(12); i++) x.block({ p: x.ground.clone().add(V(x.rnd(-1, 1), 0.3, x.rnd(-1, 1))), v: x.sph(5).setY(x.rnd(3, 7)), c: x.pick(['#ffcd2e', '#1b2030', '#fff0a8']), s: V(x.rnd(0.12, 0.32), x.rnd(0.12, 0.3), 0.2), life: x.rnd(0.7, 1.2) });
    await tw(x, 110, (/** @type {number} */ k) => { m.scale.set(1.12 + Math.sin(k * 3.14) * 0.16, 1.26 - Math.sin(k * 3.14) * 0.26 - k * 0.14, 1.9); }); toss(x, m, x.right.clone().multiplyScalar(-1.8).add(V(0, 4.4, 0)).addScaledVector(x.dir, 2.2)); away(s); await x.wait(60);
  },
  // one word slides through five styles over the same bones, and the five letters lock on to whoever is learning them
  async 'shared-skeleton'(x) {
    const { V } = x, at = beside(x, 1.5, 1.9), pos = (/** @type {number} */ t) => Math.min(4, Math.max(0, (t - 0.18) / 0.19));
    const s = x.screen({ at, w: 2.15, px: [860, 560], body: '#dfe6f2', draw(/** @type {any} */ g, W, H, t) {
      const q = pos(t), i = Math.floor(q + 0.5), f = Math.max(0, 1 - Math.abs(q - i) * 1.1); sheet(g, W, H, [72, 330]); bones(g, 70, 76, 2.52, i, '#e8ebf4', 0.35 + f * 0.65); const st = [84, 86, 80, 84, 92][i]; BONES.forEach((L, j) => { for (const b of L) line(g, b.map(([a, c]) => [70 + (j * st + a) * 2.52, 76 + c * 2.52]), RED, 7); });
      line(g, [[70, 496], [W - 70, 496]], '#5a6a86', 7); STYLES.forEach((_, j) => dot(g, 70 + (j * (W - 140)) / 4, 496, 10, '#8fa3c4')); dot(g, 70 + (q * (W - 140)) / 4, 496, 27, RED); text(g, STYLES[i], W - 40, 48, { size: 52, weight: 800, color: '#e8ebf4', align: 'right' });
    } });
    s.open(200); await x.wait(240);
    // R five times: the widths, the ends and the feet differ; the bones are one
    const R = (/** @type {number} */ i) => x.geo(`R${i}`, () => { const w = [0.1, 0.12, 0.07, 0.065, 0.08][i], P = (/** @type {number[][]} */ q) => q.slice(1).map((b, j) => rod([q[j][0], q[j][1], 0], [b[0], b[1], 0], w, i === 1 ? 14 : 4)), at2 = (/** @type {number[][]} */ q) => q.map(([a, b]) => [(a - 45) / 100, (50 - b) / 100]), all = BONES[0].flatMap((b) => P(at2(b))); if (i === 1) BONES[0].forEach((b) => at2(b).forEach(([a, c]) => all.push(ball(w, 12).translate(a, c, 0)))); if (i > 2) for (const [a, b, c, d] of FEET[0]) all.push(rbox((c - a) / 100, i === 3 ? 0.07 : 0.11, 0.18, 0.02).translate(((a + c) / 2 - 45) / 100, (50 - (b + d) / 2) / 100, 0)); return fuse(all); });
    const tone = ['#ffffff', '#ffcd2e', '#ff7a59', '#a8f2fa', '#22d3e6'];
    x.release(0); const n = 5; await Promise.all(Array.from({ length: n }, async (_, i) => {
      await x.wait(i * 130); const m = x.mesh(R(i), x.mat(tone[i], { rough: 0.3, glow: 0.2 })), a = s.point(300, 230), q0 = (i / n) * 6.283, c = x.home.clone().setY(x.size.y * 0.52), r = Math.max(x.size.x, x.size.z) * 0.5 + 0.25;
      await x.prop(m, async () => { await tw(x, 560, (/** @type {number} */ k) => { const q = q0 + k * 4.2, e = V(c.x + Math.cos(q) * r, c.y + Math.sin(q * 1.0 + i) * 0.45, c.z + Math.sin(q) * r), j = Math.min(1, k * 2.4); m.position.lerpVectors(a, e, j * j * (3 - 2 * j)); if (k > 0.8) m.position.lerp(c, (k - 0.8) / 0.2); m.rotation.y = Math.sin(q) * 0.7; m.scale.setScalar(k > 0.8 ? 1 - (k - 0.8) * 4 : 0.5 + j * 0.5); x.spr({ p: m.position, tile: 'glow', c: x.d.hue, k: 1.1, s: [0.34, 0], life: 0.26, add: 0.35 }); }, x.ease.linear); });
      if (!x.calm || i === 4) x.A.flash(x.side, tone[i], 0.55, 160); x.spr({ p: c, tile: 'ring', c: tone[i], k: 1.3, s: [0.6, 2.8], life: 0.3, add: 0.15 }); if (i === n - 1) x.ring(x.home, x.d.hue, { r: 2.6 });
    })); away(s); x.A.bob(x.side); await x.wait(60);
  },
  // look-alikes are pulled apart in a line of code; then O and 0 hoop the foe, 1, l and I pin it, and all five snap apart
  async 'confusables-apart'(x) {
    const { V } = x, G = [['O', '#ff7a59'], ['0', '#ffcd2e'], ['1', '#22d3e6'], ['l', '#e8ebf4'], ['I', '#9a8bff']];
    const s = x.screen({ at: x.mid(0.5, 2.4), w: 4.2, px: [980, 460], body: '#dfe6f2', draw(/** @type {any} */ g, W, H, t) {
      sheet(g, W, H, [112, 352]); const k = ramp(t, 0.22, 0.46), gap = 60 + k * 128; g.font = `700 330px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      G.forEach(([c, h], i) => { const X = W / 2 + (i - 2) * gap; if (k > 0) box(g, X - 86, 84, 172, 296, 4, '', `rgba(90,140,255,${k})`, 5); g.globalAlpha = 0.5 + k * 0.5; g.fillStyle = k > 0.6 ? h : '#e8ebf4'; g.fillText(c, X, 352); g.globalAlpha = 1; }); if (k > 0 && k < 1) pointer(g, W / 2 + 2 * gap + 60, 390, { color: BLUE, s: 1.8 });
    } });
    x.see('show', 300); s.open(190); x.release(0.25); await x.wait(610); x.see('foe', 320); s.aside(); await x.wait(120);
    const r = Math.max(x.foeSize.x, x.foeSize.z) * 0.5 + 0.42, c = x.ground.clone(), face = Math.atan2(camera.position.x - c.x, camera.position.z - c.z), top = x.foeSize.y, made = /** @type {any[]} */ ([]);
    const hoop = (/** @type {number} */ i) => x.mesh(x.geo(`h${i}`, () => { const o = tor(1, 0.13, 44).rotateX(Math.PI / 2).scale(1, 1.3, i ? 0.8 : 1); return i ? fuse(o, rbox(0.2, 0.34, 2 * 0.8, 0.06).rotateY(0.6)) : o; }), x.mat(G[i][1], { rough: 0.3, glow: 0.18 })), post = (/** @type {number} */ i) => x.mesh(x.geo(`p${i}`, () => slab(poly(/** @type {any} */ (GLYPHS)[G[i][0]]), 0.3, 0.03, 2, 8).translate(0, 0.5, 0)), x.mat(G[i][1], { rough: 0.3, glow: 0.18 }));
    const drop = async (/** @type {number} */ i) => {
      const m = i < 2 ? hoop(i) : post(i), q = face + (i - 3) * 1.35 + (i === 3 ? Math.PI : 0), y = i < 2 ? top * (i ? 0.99 : 0.34) : 0; made.push(m); x.add(m); const S = i < 2 ? r + (i ? -0.12 : 0.12) : top * (i === 3 ? 1.75 : 0.92);
      m.position.set(c.x + (i < 2 ? 0 : Math.sin(q) * (r + 0.3)), 6, c.z + (i < 2 ? 0 : Math.cos(q) * (r + 0.3))); m.rotation.y = face; m.scale.setScalar(S); const p0 = m.position.y; await tw(x, 170, (/** @type {number} */ k) => { m.position.y = p0 + (y - p0) * k; if (i < 2) m.rotation.z = (1 - k) * 0.6; }, x.ease.in);
      if (i > 1) { x.dust(m.position, 4, 0.6); x.shake(0.25); } x.ring(c, G[i][1], { r: r + 0.8, ms: 260, w: 0.1 }); tw(x, 120, (/** @type {number} */ k) => { m.scale.set(S * (1 + Math.sin(k * 3.14) * 0.1), S * (1 - Math.sin(k * 3.14) * 0.14), S * (1 + Math.sin(k * 3.14) * 0.1)); });
    };
    await Promise.all([0, 1, 2, 3, 4].map(async (i) => { await x.wait(i * 75); await drop(i); })); away(s);
    // they close, then every one goes its own way
    const p0 = made.map((m) => m.position.clone()), s0 = made.map((m) => m.scale.x); await tw(x, 130, (/** @type {number} */ k) => made.forEach((m, i) => { if (i < 2) m.scale.set(s0[i] * (1 - k * 0.26), s0[i], s0[i] * (1 - k * 0.26)); else m.position.lerpVectors(p0[i], c, k * 0.24); }), x.ease.in);
    x.hit(0, 1); x.shock(x.at(0.5), x.d.glow, { r: 2.4, ms: 320 });
    made.forEach((m, i) => { const q = face + [0.9, -0.9, -1.5, 3.1, 1.5][i], v = V(Math.sin(q) * 4.6, i < 2 ? 6 : 4.6, Math.cos(q) * 3.4); for (let j = 0; j < x.some(3); j++) x.spr({ p: m.position.clone().setY(1), v: v.clone().multiplyScalar(1.4), tile: 'spark', c: G[i][1], k: 1.5, s: [0.4, 0], life: 0.35, add: 0.3, long: 0.3 }); toss(x, m, v, 620); });
    await x.wait(150);
  },
};
