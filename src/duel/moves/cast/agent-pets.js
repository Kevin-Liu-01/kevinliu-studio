// Agent Pets: sixteen drawn looks that find a pointer, a run of eight frames, a badge that waits to be read, and the
// clear border round every frame. Its special: one big pixel cat that goes through every state an agent can be in, and fails on somebody.
import { text, box, dot, check, ramp } from '../ui.js';
import { rbox, cyl, slab, poly } from '../../models/kit.js';

/** A slab with a picture on its face. */
function plate(/** @type {any} */ x, /** @type {string} */ key, /** @type {[number, number, number]} */ [w, h, d], /** @type {string} */ color, /** @type {number} */ px, /** @type {any} */ draw, glow = 0.3) {
  const g = new x.THREE.Group(), r = Math.min(h * 0.24, 0.14), py = Math.round((px * h) / w), pic = x.pic(key, px, py, (/** @type {any} */ c) => { c.fillStyle = color; c.fillRect(0, 0, px, py); draw(c, px, py); });
  g.add(x.mesh(x.geo(`slab${w},${h},${d}`, () => rbox(w, h, d, r)), x.mat(color, { rough: 0.4, glow })));
  const f = x.mesh(x.geo(`face${w},${h}`, () => new x.THREE.PlaneGeometry(w - r * 0.7, h - r * 0.7)), x.mat('#d6dce6', { map: pic, emissiveMap: pic, rough: 0.55, emissive: '#ffffff', emissiveIntensity: glow * 0.5 + 0.06 })); f.position.z = d / 2 + 0.003; g.add(f);
  return g;
}
const SIX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/** Solid pixels as one shape: `at(x, y, z)` gives a colour or null. The colours are a strip one pixel high; `dye` changes them for a `coat`. */
function pixels(/** @type {any} */ x, /** @type {string} */ key, /** @type {number[]} */ [w, h, d], /** @type {number} */ s, /** @type {(a: number, b: number, c: number) => string | null} */ at, /** @type {(q: string) => string} */ dye = (q) => q, coat = '') {
  const { THREE } = x, pal = /** @type {string[]} */ ([]);
  const g = x.geo(key, () => {
    const P = [], N = [], U = [], all = Array.from({ length: w * h * d }, (_, i) => at(i % w, Math.floor(i / w) % h, Math.floor(i / (w * h)))), get = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c) => (a < 0 || b < 0 || c < 0 || a >= w || b >= h || c >= d ? null : all[a + b * w + c * w * h]);
    for (let c = 0; c < d; c++) for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
      const q = get(a, b, c); if (!q) continue; let i = pal.indexOf(q); if (i < 0) i = pal.push(q) - 1;
      for (const [nx, ny, nz] of SIX) {
        if (get(a + nx, b + ny, c + nz)) continue; const f = nx + ny + nz, t = [nz * f, nx * f, ny * f], u = [ny, nz, nx];
        for (const [j, k] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push((a + 0.5 - w / 2 + (nx + t[0] * j + u[0] * k) / 2) * s, (b + 0.5 + (ny + t[1] * j + u[1] * k) / 2) * s, (c + 0.5 - d / 2 + (nz + t[2] * j + u[2] * k) / 2) * s); N.push(nx, ny, nz); U.push((i + 0.5) / 32, 0.5); }
      }
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.userData.pal = pal; return o;
  });
  const m = x.pic(`${key}:strip${coat}`, 32, 1, (/** @type {any} */ c) => g.userData.pal.forEach((/** @type {string} */ q, /** @type {number} */ i) => { c.fillStyle = dye(q); c.fillRect(i, 0, 1, 1); })); m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false;
  return x.mesh(g, x.mat('#ffffff', { map: m, rough: 0.35 }));
}
const FUR = ['#d6cbbb', '#cbbfae', '#b8ab99'], DARK = '#6f675f', CREAM = '#fff1c4', WOOD = '#3a2d22', BLUSH = '#d98274';
/** A tabby's face in pixels, looking along +z. */
const face = (/** @type {any} */ x) => pixels(x, 'face', [15, 15, 9], 0.055, (a, b, c) => {
  const X = Math.abs(a - 7), ear = b > 8 && Math.abs(X - 4.6) < (14.4 - b) * 0.5 && c > 2 && c < 6; if (ear) return c === 5 && Math.abs(X - 4.6) < (12.6 - b) * 0.4 ? '#e8b5a8' : b % 3 ? FUR[1] : DARK;
  if ((X / 7.4) ** 2 + ((b - 5) / 5.6) ** 2 + ((c - 4) / 4.6) ** 2 >= 1) return null;
  if (c > 5 && X > 1.5 && X < 5 && b > 3.5 && b < 8) return X > 1.5 && a < 7 === (X > 3.5) && b === 7 ? '#ffffff' : '#15110e'; if (c > 5 && X < 1 && b === 3) return BLUSH; if (c > 5 && X < 3.5 && b < 4) return '#f6f0e6';
  return (b > 7 && X % 3 < 1) || (X > 5 && b % 3 === 0) ? DARK : b > 7 ? FUR[0] : FUR[1];
});
/** The four states a hook can send, each as a face: at work, waiting, finished, failed. */
const STATES = [['working', '#4ab8ff'], ['waiting', '#ffb03a'], ['finished', '#4fe08a'], ['failed', '#ff4b3e']];
const EYES = [['.....', 'KKKK.', 'BWBK.', 'BBKK.', '.....'], ['.....', 'KKKKK', 'KKWKK', '.KKK.', '.....'], ['.....', '.KKK.', 'K...K', '.....', '.....'], ['K...K', '.K.K.', '..K..', '.K.K.', 'K...K']];
const moodFace = (/** @type {any} */ x, /** @type {number} */ m) => pixels(x, `mood${m}`, [21, 20, 12], 0.115, (a, b, c) => {
  const X = Math.abs(a - 10), side = a < 10 ? -1 : 1, coat = m === 3 ? ['#e8695a', '#d9574a', '#c4463b'] : FUR, dark = m === 3 ? '#7d2620' : DARK, low = m === 3 ? 2.5 : 0; if (b > 12 && Math.abs(X - 6.4 - low * 0.4) < (19.2 - low - b) * 0.52 && c > 3 && c < 8) return c === 7 && Math.abs(X - 6.4 - low * 0.4) < (17 - low - b) * 0.42 ? '#e8b5a8' : b % 4 < 3 ? coat[1] ?? dark : dark;
  if ((X / 10.4) ** 2.3 + (Math.abs(b - 7) / 7.6) ** 2.3 + (Math.abs(c - 5.5) / 6.3) ** 2.3 >= 1) return null;
  if (c > 6) { const ex = side * (a - 10) - 3, ey = 12 - b, q = ex >= 0 && ex < 5 && ey >= 1 && ey < 6 ? EYES[m]?.[ey - 1]?.[ex] : '.'; if (q === 'K') return m === 3 ? '#ffe27a' : '#15110e'; if (q === 'W') return '#ffffff'; if (q === 'B') return '#4ab8ff'; if (X < 1.5 && b === 6) return BLUSH; if (m === 2 && X > 6 && X < 9 && b === 6) return '#f0a59a'; if (m === 3 && b < 5 && b > 1 && X < 4) return b === 4 && X % 2 === 1 ? '#ffffff' : '#3a0f0d'; if (m === 2 && ((b === 4 && X > 0 && X < 4) || (b === 5 && X === 4))) return '#5a463a'; if (m < 2 && b === 4 && X < (m ? 2 : 3)) return '#5a463a'; if (b < 7 && X < 6) return m === 3 ? '#f4b7ac' : '#f6f0e6'; }
  return (b > 11 && X % 4 < 1) || (X > 7 && b % 4 === 0) ? dark : coat[(a * 3 + b * 5 + c) % 3] ?? dark;
});
/** Frame `f` of the run, seen from the side and running along +x: eight poses of legs, back and tail. */
const COATS = [{ '#d6cbbb': '#f2a65a', '#cbbfae': '#e98f3e', '#b8ab99': '#d97c2c', '#6f675f': '#a8521a' }, {}, { '#d6cbbb': '#55607a', '#cbbfae': '#495370', '#b8ab99': '#3d4660', '#6f675f': '#272d42' }];
const run = (/** @type {any} */ x, /** @type {number} */ f, /** @type {number} */ coat) => pixels(x, `run${f}`, [30, 19, 5], 0.05, (a, b, c) => {
  const p = (f / 8) * 6.283, air = Math.max(0, Math.sin(p)) * 2.2, Y = b - air, reach = Math.cos(p), hx = 22.5, hy = 11.5 + Math.sin(p + 0.6) * 0.7;
  if (((a - hx) / 4.6) ** 2 + ((Y - hy) / 4.1) ** 2 < 1) { if (a > hx + 0.5 && a < hx + 2.8 && Y > hy - 0.6 && Y < hy + 1.9 && (c === 0 || c === 4)) return a > hx + 1.6 && Y > hy + 0.8 ? '#ffffff' : '#15110e'; if (a > hx + 3.5 && Y > hy - 1.6 && Y < hy - 0.2) return BLUSH; return a > hx + 1 && Y < hy - 1 ? '#f6f0e6' : Math.floor(Y) % 3 === 0 && a < hx ? DARK : FUR[(a + b * 2) % 3]; }
  if (Y > hy + 2 && Y < hy + 6.6 && (Math.abs(a - hx + 2.4) < (hy + 6.4 - Y) * 0.5 || (c > 0 && c < 4 && Math.abs(a - hx - 1.2) < (hy + 6 - Y) * 0.45))) return FUR[2];
  const back = 8.4 + Math.sin((a / 22) * 3.1) * (1.4 - reach * 0.9); if (a > 6 && a < 21 && Math.abs(Y - back) < 2.9 - Math.abs(a - 13.5) * 0.08) return Y < back - 1.6 ? '#f0e8da' : Math.floor(a + Y * 0.5) % 4 === 0 ? DARK : FUR[(a + b) % 3];
  const tail = 10 + (7 - a) * 0.75 + Math.sin(p + a * 0.5) * 0.9; if (a < 8 && c > 0 && c < 4 && Math.abs(Y - tail) < 1.15) return a % 4 < 1 ? DARK : FUR[1];
  for (const [ox, lead, near] of [[18.5, 1, 1], [17.5, 0.55, 0], [9, -1, 1], [8, -0.5, 0]]) { if (near ? c > 1 : c < 3) continue; const top = back - 2, s = lead * reach * 0.95 + (near ? 0 : 0.25), foot = Math.max(0, Math.sin(p) * 1.2), k = top - Y; if (k >= -0.5 && Y >= foot && Math.abs(a - ox - s * k) < 1.25) return Y < foot + 1.4 ? '#f6f0e6' : FUR[near ? 1 : 2]; }
  return null;
}, (q) => /** @type {any} */ (COATS[coat])[q] ?? q, String(coat));
/** The site's label: cream with a dark pixel edge. */
const label = (/** @type {any} */ x, /** @type {string} */ s, w = 1.4, h = 0.5, fill = CREAM, ink = WOOD) => plate(x, `l:${s}${fill}`, [w, h, 0.18], fill, 384, (/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H) => text(g, s, W / 2, H * 0.53, { size: H * 0.64, weight: 800, align: 'center', color: ink, max: W * 0.88 }), 0.06);
const claws = (/** @type {any} */ x, /** @type {any} */ p, /** @type {any} */ r, s = 1) => { for (let i = -1; i < 2; i++) x.spr({ p: p.clone().addScaledVector(r, i * 0.34 + 0.4 * s).add(x.V(0, 0.7, 0)), v: r.clone().multiplyScalar(-3.4 * s).add(x.V(0, -6.4, 0)), tile: 'spark', c: i ? '#ffffff' : '#ffb35c', k: 1.6, s: [0.9, 1.1, 0.2], life: 0.24, add: 0.15, long: 0.12 }); };

/** @type {Record<string, (x: any) => Promise<void>>} */
export default {
  // a pointer goes round the foe; at each of sixteen directions a face turns to it, and then all of them look at one thing
  async 'sixteen-looks'(x) {
    const { THREE, V } = x, { r, n, yaw } = x.sight(), g = new THREE.Group(), N = 16, c = x.at(0.5, 0).setY(1.56).addScaledVector(n, 0.45), R = 1.48, mark = x.at(0.5, 0).addScaledVector(n, 0.4), pts = [[0, 0], [0, -0.92], [0.24, -0.72], [0.42, -1.1], [0.6, -1.02], [0.42, -0.66], [0.72, -0.66]];
    const spot = (/** @type {number} */ q, /** @type {number} */ k) => c.clone().addScaledVector(r, Math.sin(q) * k).add(V(0, Math.cos(q) * k, 0)), eye = V(), beamG = x.geo('beam', () => cyl(0.5, 1, 10, 0.5).rotateX(Math.PI / 2).translate(0, 0, 0.5)), beamM = x.mat('#ffb03a', { glow: 1.1 });
    const cats = Array.from({ length: N }, (_, i) => { const q = (i / N) * 6.283, o = new THREE.Group(), h = face(x), tile = x.mesh(x.geo('tile', () => rbox(0.6, 0.6, 0.12, 0.05, 2)), x.mat(i % 2 ? '#7bb04c' : '#f3dc9a', { rough: 0.5, glow: 0.1 })), edge = x.mesh(x.geo('edge', () => rbox(0.7, 0.7, 0.1, 0.06, 2)), x.mat(WOOD)), b = x.mesh(beamG, beamM), p = spot(q, R); h.position.set(0, -0.2, 0.2); h.scale.setScalar(0.74); edge.position.z = -0.04; o.add(h, tile, edge); o.position.copy(p); o.rotation.y = yaw; o.scale.setScalar(0.001); b.visible = false; g.add(o, b); return { o, h, b, p, q, on: false }; });
    const arrow = new THREE.Group(); arrow.add(x.mesh(x.geo('ptr', () => slab(poly(pts), 0.16, 0.02, 2)), x.mat('#ffffff', { glow: 0.15 })), x.mesh(x.geo('ptrb', () => slab(poly(pts), 0.12, 0.03, 2, 4, 0.05)), x.mat(WOOD))); arrow.rotation.y = yaw; arrow.position.copy(spot(0, R * 0.62)).addScaledVector(n, 0.5); arrow.scale.setScalar(0.001); g.add(arrow);
    await x.prop(g, async () => {
      x.see('foe', 320); x.release(0.2); x.tween(160, (/** @type {number} */ k) => arrow.scale.setScalar(Math.max(0.001, k)), x.ease.back);
      const aim = (/** @type {any} */ to) => { for (const k of cats) k.h.lookAt(eye.copy(to).addScaledVector(n, 1.2)); };
      await x.tween(720, (/** @type {number} */ k) => { const q = k * 6.283; arrow.position.copy(spot(q, R * 0.6)).addScaledVector(n, 0.55); aim(arrow.position); for (const a of cats) if (!a.on && q >= a.q - 0.02) { a.on = true; x.tween(190, (/** @type {number} */ e) => a.o.scale.setScalar(Math.max(0.001, e * 0.84)), x.ease.back); x.spr({ p: a.p.clone().addScaledVector(n, 0.4), tile: 'pixel', c: CREAM, k: 1.1, s: [0.35, 0], life: 0.2, add: 0.1, rot: 0 }); } }, x.ease.inOut);
      const a0 = arrow.position.clone(), a1 = mark.clone().addScaledVector(n, 0.9); await x.tween(130, (/** @type {number} */ k) => { arrow.position.lerpVectors(a0, a1, k); aim(arrow.position); }, x.ease.in); x.spr({ p: a1, tile: 'ring', c: '#ffffff', k: 1.4, s: [0.3, 1.9], life: 0.25, add: 0.15 }); await x.wait(120);
      for (const k of cats) { k.b.visible = true; k.b.position.copy(k.p).addScaledVector(n, 0.34); k.b.lookAt(mark); } const reach = cats.map((k) => k.b.position.distanceTo(mark)); arrow.visible = false; x.light(mark, '#ffb03a', 34);
      const beat = 4; for (let i = 0; i < beat; i++) { x.spr({ p: mark, tile: 'glow', c: '#ffc766', k: 1.5, s: [0.8 + i * 0.4, 1.6 + i * 0.5], life: 0.16, add: 0.4 }); await x.tween(85, (/** @type {number} */ e) => cats.forEach((k, j) => { const w = (0.05 + i * 0.022) * (1 + Math.sin(e * 9 + j) * 0.25); k.b.scale.set(w, w, reach[j] * (i ? 1 : e)); k.o.position.copy(k.p).addScaledVector(k.p.clone().sub(c).normalize(), 0.1 * (1 - e)); }), x.ease.linear); x.shake(0.2 + i * 0.1); if (i < beat - 1) { x.sparks(mark, 7); x.hit(i, beat); } }
      x.pillar(x.ground, '#ffb03a', { r: 1.6 }); x.shock(mark, '#ffc766', { r: 3.4, ms: 380 }); x.ring(x.ground, x.d.hue, { r: 5 }); x.ring(x.ground, '#ffffff', { r: 3.4 }); for (const k of cats) k.b.visible = false; x.hit(beat - 1, beat);
      for (let j = 0; j < x.some(26); j++) x.block({ p: mark, v: x.sph(x.rnd(3, 7)).setY(x.rnd(1, 7)), c: x.pick([CREAM, '#ffb03a', '#a7d86d', '#ffffff']), s: V(0.16, 0.16, 0.16), life: 1 });
      await x.tween(300, (/** @type {number} */ e) => { for (const k of cats) { k.o.position.copy(k.p).addScaledVector(k.p.clone().sub(c).normalize(), e * 0.8); k.o.rotation.z += 0.12; k.o.scale.setScalar(Math.max(0.001, 0.84 * (1 - e))); } }, x.ease.in);
    });
  },
  // eight tiles on the ground, eight frames of a run: 120 ms each, and the last one hangs for 220
  async 'run-cycle'(x) {
    const { THREE, V } = x, g = new THREE.Group(), near = x.side === 'player' ? 1 : -1, n = 3, yaw = Math.atan2(-x.dir.z, x.dir.x), k0 = 0.13, k1 = 0.8;
    const tiles = Array.from({ length: 8 }, (_, i) => { const o = plate(x, `tile${i}`, [0.62, 2.7, 0.12], '#8fbf5a', 96, (/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) => { box(c, 8, 8, W - 16, H - 16, 10, CREAM); text(c, String(i + 1), W / 2, H * 0.55, { size: 104, weight: 800, align: 'center', color: WOOD }); }, 0.05), h = new THREE.Group(); o.rotation.x = -Math.PI / 2; o.rotation.z = near > 0 ? 0 : Math.PI; h.add(o); h.rotation.y = yaw; h.position.copy(x.mid(k0 + ((k1 - k0) * (i + 0.5)) / 8, -0.1)); g.add(h); return h; });
    const cats = Array.from({ length: n }, (_, i) => { const o = new THREE.Group(), fr = Array.from({ length: 8 }, (_v, f) => { const m = run(x, f, i); m.visible = false; o.add(m); return m; }); o.rotation.y = yaw; o.visible = false; g.add(o); return { o, fr, s: (i - 1) * 0.9 * near, was: -1, t: -i * 150 }; });
    await x.prop(g, async () => {
      x.see('both', 240); x.release(0.3); x.tween(300, (/** @type {number} */ k) => tiles.forEach((t, i) => { t.position.y = -0.1 + Math.min(1, Math.max(0, k * 2 - i / 8)) * 0.17; }), x.ease.linear);
      // time runs in the sheet's own frames: `ms` since this cat set off
      const last = 7 * 120, end = last + 220, all = end + (n - 1) * 150, hop = x.foeSize.y * 0.55, off = x.miss ? x.ground.clone().sub(x.mid(1, 0)) : V(); let hits = 0, cut = false;
      await x.tween(all * 0.92, (/** @type {number} */ k) => {
        const T = k * all; if (!cut && T > 560) { cut = true; x.see('foe', 380); }
        cats.forEach((c, i) => {
          const t = T + c.t; if (t < 0 || c.was === 99) return; const f = Math.min(7, Math.floor(t / 120)), u = Math.min(1, t / last), hang = Math.max(0, (t - last) / 220), at = k0 + (k1 - k0) * u; c.o.visible = true;
          if (f !== c.was) { if (c.was >= 0) c.fr[c.was].visible = false; c.fr[f].visible = true; c.was = f; const h = tiles[f]; h.position.y = 0.2; x.tween(150, (/** @type {number} */ e) => { h.position.y = 0.2 - e * 0.13; }); x.spr({ p: x.mid(at - 0.04, 0.2, c.s), tile: 'puff', c: '#f4ead2', s: [0.2, 0.6], life: 0.3, add: 0, a: 0.8 }); }
          c.o.position.copy(x.mid(at, 0.1, c.s)).addScaledVector(off, u); if (f === 7) { const up = Math.min(1, (t - last + 120) / 150); c.o.position.y = 0.1 + up * hop; c.o.rotation.z = 0.28 * near * (1 - hang); } c.o.scale.setScalar(1.35);
          if (hang >= 1) { c.was = 99; const p = x.at(0.5, 0.35); x.tween(90, (/** @type {number} */ e) => { c.o.position.addScaledVector(x.dir, 0.12 * e); c.o.scale.setScalar(1.35 * (1 - e * 0.9)); }).then(() => { c.o.visible = false; }); claws(x, p, x.sight().r, i % 2 ? -1 : 1); x.shock(p, '#ffb35c', { r: 1.6, ms: 220 }); x.ring(x.ground, x.d.hue, { r: 2.4 + i * 0.6 }); for (let j = 0; j < x.some(8); j++) x.block({ p: c.o.position.clone().add(V(0, 0.5, 0)), v: x.sph(4).setY(x.rnd(2, 5)), c: x.pick(FUR.concat(DARK, CREAM)), s: V(0.1, 0.1, 0.1), life: 0.8 }); x.shake(0.35); x.hit(hits++, n); }
        });
      }, x.ease.linear);
      if (hits < n) x.hit(n - 1, n); await x.tween(200, (/** @type {number} */ k) => tiles.forEach((t) => { t.position.y = 0.07 - k * 0.2; }), x.ease.in);
    });
  },
  // the script asks, nobody answers: its badge leaves the window, counts up with every bounce and will not go away
  async 'needs-attention'(x) {
    const { THREE } = x, s = x.screen({ at: x.mid(0.5, 2.3), w: 3.7, px: [940, 520], body: WOOD, round: 10, draw(/** @type {any} */ g, /** @type {number} */ W, /** @type {number} */ H, /** @type {number} */ t) {
      g.fillStyle = '#8fc3b4'; g.fillRect(0, 0, W, H); g.fillStyle = '#6fa06a'; g.fillRect(0, 330, W, H); for (let i = 0; i < 8; i++) { box(g, 20 + i * 120, 262, 54, 150, 6, '#e9dcae'); } box(g, 0, 300, W, 26, 0, '#e9dcae');
      const k = ramp(t, 0.06, 0.2), y = 40 + (1 - k) * 40; g.globalAlpha = k; box(g, 60, y, W - 120, 300, 8, CREAM, WOOD, 10); text(g, 'Your agent needs you', W / 2, y + 66, { size: 58, weight: 800, align: 'center', color: WOOD }); text(g, 'Edit these files?', W / 2, y + 138, { size: 46, align: 'center', color: '#6a5a48' }); const w = Math.sin(t * 16) * (t > 0.35 ? 5 : 0); box(g, 170 + w, y + 184, 270, 88, 8, '#7bb04c', WOOD, 7); text(g, 'Allow', 305 + w, y + 230, { size: 48, weight: 800, align: 'center', color: '#fff' }); box(g, 500, y + 184, 270, 88, 8, '#e9dcae', WOOD, 7); text(g, 'Wait', 635, y + 230, { size: 48, weight: 800, align: 'center', color: WOOD }); g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) box(g, W / 2 - 60 + i * 48, 440 - Math.max(0, Math.sin(t * 9 - i * 0.8)) * 18, 28, 28, 4, CREAM);
    } });
    const g = new THREE.Group(), { n, yaw } = x.sight(), body = x.mesh(x.geo('badge', () => cyl(0.8, 0.44, 48).rotateX(Math.PI / 2)), x.mat('#e5342b', { rough: 0.22, glow: 0.18 })), rim = x.mesh(x.geo('brim', () => new THREE.TorusGeometry(0.8, 0.13, 16, 56)), x.mat('#fff6e6', { rough: 0.3 })), nums = [1, 2, 3].map((q) => { const p = x.pic(`n${q}`, 160, 160, (/** @type {any} */ c) => { c.fillStyle = '#e5342b'; c.fillRect(0, 0, 160, 160); text(c, String(q), 80, 88, { size: 138, weight: 800, align: 'center', color: '#ffffff' }); }), m = x.mesh(x.geo('nf', () => new THREE.CircleGeometry(0.68, 40)), x.mat('#ffffff', { map: p, emissiveMap: p, emissive: '#ffffff', emissiveIntensity: 0.3, rough: 0.4 })); m.position.z = 0.226; m.visible = q === 1; return m; }); g.add(body, rim, ...nums); g.scale.setScalar(0.001);
    x.see('show', 280); s.open(180); x.release(0.25); await x.wait(330); const a = s.point(886, 40, 0.2);
    await x.prop(g, async () => {
      g.position.copy(a); await x.tween(220, (/** @type {number} */ k) => g.scale.setScalar(Math.max(0.001, k * 0.62)), x.ease.back); x.spr({ p: a, tile: 'ring', c: '#ff6a5e', k: 1.3, s: [0.5, 2], life: 0.3, add: 0.1 }); await x.wait(130); x.see('foe', 340); s.aside(320);
      let from = a; const top = () => x.at(1, 0).addScaledVector(n, 0.35); for (let i = 0; i < 3; i++) {
        const b = x.at(0.62, 0).addScaledVector(n, 0.55), hi = 1.5 + i * 0.35, s0 = i ? 0.62 + i * 0.22 : 0.62, s1 = 0.84 + i * 0.22, y0 = g.rotation.y; await x.tween(i ? 250 + i * 20 : 320, (/** @type {number} */ k) => { const e = k; g.position.lerpVectors(from, b, k); g.position.y += Math.sin(Math.min(1, e) * Math.PI) * hi * 0.55; g.scale.setScalar(s0 + (s1 - s0) * k); g.rotation.set(0, y0 + (yaw - y0) * k, Math.sin(k * 6.283) * 0.3); }, x.ease.linear);
        g.scale.set(s1 * 1.25, s1 * 0.72, s1); nums.forEach((m, j) => { m.visible = j === i; }); x.spr({ p: b, tile: 'burst', c: i < 2 ? '#ff6a5e' : '#ffffff', k: 1.2, s: [0.5, 1.8 + i * 0.7, 1.3], life: 0.17, add: 0 }); x.ring(x.ground, '#ff6a5e', { r: 2.4 + i }); x.dust(x.ground, 5 + i * 3, 1); x.shake(0.25 + i * 0.15); x.hit(i, 3); from = b;
        if (i < 2) await x.wait(35);
      }
      s.close(160); const p0 = g.position.clone(), p1 = top(); await x.tween(230, (/** @type {number} */ k) => { g.position.lerpVectors(p0, p1, k); const q = 1.28 - k * 0.38; g.scale.set(q * (1 + (1 - k) * 0.2), q * (1 - (1 - k) * 0.25), q); }, x.ease.back); await x.tween(170, (/** @type {number} */ k) => g.scale.setScalar(Math.max(0.001, 0.9 * (1 - k))), x.ease.in);
    });
  },
  // sixteen clear pixels on every side: the frame is laid round the pet, and a pixel that touches the edge is thrown out
  async 'safety-border'(x) {
    const { THREE, V } = x, { r, n, yaw } = x.sight(x.side), g = new THREE.Group(), out = x.side === 'player' ? 1 : -1, K = 12, S = 0.27, cells = /** @type {number[][]} */ ([]); for (let i = 0; i <= K; i++) cells.push([i, K]); for (let i = K - 1; i >= 0; i--) cells.push([K, i]); for (let i = K - 1; i >= 0; i--) cells.push([i, 0]); for (let i = 1; i < K; i++) cells.push([0, i]);
    const frame = x.inst(x.geo('cell', () => rbox(S * 0.94, S * 0.94, S * 0.94, 0.03, 1)), x.mat('#ffffff', { rough: 0.55 }), cells.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), P = V(), Z = V(), base = x.home.clone().addScaledVector(n, 0.5), cell = (/** @type {number} */ a, /** @type {number} */ b, /** @type {any} */ to) => to.copy(base).addScaledVector(r, (a - K / 2) * S).setY(0.14 + b * S);
    const t1 = label(x, '16 px', 0.98, 0.36), t2 = label(x, '16 px', 0.98, 0.36), bad = x.mesh(x.geo('bad', () => rbox(0.34, 0.34, 0.34, 0.03, 1)), x.mat('#e5342b', { glow: 0.35 })), pass = x.mesh(x.geo('pass', () => new THREE.CircleGeometry(0.44, 40)), x.mat('#ffffff', { map: x.pic('pass', 128, 128, (/** @type {any} */ c) => { c.fillStyle = '#5a9a34'; c.fillRect(0, 0, 128, 128); check(c, 64, 64, 58, { color: '#5a9a34' }); }) })), seal = new THREE.Group(); seal.add(x.mesh(x.geo('seal', () => cyl(0.52, 0.16, 40).rotateX(Math.PI / 2)), x.mat(CREAM)), pass); pass.position.z = 0.084;
    for (const m of [t1, t2, seal]) { m.rotation.y = yaw; m.scale.setScalar(0.001); } bad.visible = false; t1.position.copy(cell(K / 2, K - 1.55, V())).addScaledVector(n, 0.12); t2.position.copy(cell(K / 2 - (K / 2 - 1.7) * out, K / 2, V())).addScaledVector(n, 0.12); seal.position.copy(cell(K / 2, 0.9, V())).addScaledVector(n, 0.55); g.add(frame, t1, t2, bad, seal);
    cells.forEach((_, i) => frame.setColorAt(i, new THREE.Color(i % 2 ? '#f6e3a6' : '#6fa544'))); x.see([x.home.clone().addScaledVector(n, 7.5).setY(1.75), x.home.clone().addScaledVector(r, 0.25 * out).setY(1.6)], 300);
    await x.prop(g, async () => {
      const lay = (/** @type {number} */ k, /** @type {number} */ grow) => { cells.forEach(([a, b], i) => { const e = Math.min(1, Math.max(0, (k * 1.5 - (i / cells.length)) * 2.4)), h = x.ease.back(e); cell(a, b, P); P.addScaledVector(n, (1 - h) * 1.2).add(V(0, (1 - h) * 0.8, 0)); if (grow) P.sub(base).multiplyScalar(1 + grow * 0.14).add(base); frame.setMatrixAt(i, M.compose(P, Q, Z.setScalar(Math.max(0.0001, e * (1 - grow * grow))))); }); frame.instanceMatrix.needsUpdate = true; };
      lay(0, 0); await x.tween(470, (/** @type {number} */ k) => lay(k, 0), x.ease.linear); x.release(0); x.spr({ p: cell(K / 2, K / 2, V()), tile: 'glow', c: '#e6f7b8', k: 1.1, s: [2, 4], life: 0.3, add: 0.6, a: 0.5 });
      x.tween(170, (/** @type {number} */ k) => { t1.scale.setScalar(Math.max(0.001, k)); t2.scale.setScalar(Math.max(0.001, k)); }, x.ease.back); await x.wait(130);
      const edge = cell(K / 2 + (K / 2 - 1) * out, 2.4, V()).addScaledVector(n, 0.1), far = edge.clone().addScaledVector(r, 1.7 * out).setY(2.1); bad.position.copy(far); bad.visible = true; await x.tween(200, (/** @type {number} */ k) => { bad.position.lerpVectors(far, edge, k); bad.rotation.z = -k * 4 * out; }, x.ease.in);
      x.spr({ p: edge, tile: 'burst', c: '#ff6a5e', k: 1.2, s: [0.3, 1.3, 0.8], life: 0.16, add: 0 }); x.shake(0.15); const back = edge.clone().addScaledVector(r, 1.9 * out).addScaledVector(n, 1.2); x.tween(330, (/** @type {number} */ k) => { bad.position.lerpVectors(edge, back, k); bad.position.y = edge.y + Math.sin(k * 2.6) * 1.1; bad.rotation.z += 0.3 * out; bad.scale.setScalar(Math.max(0.001, 1 - k ** 3)); }, x.ease.linear);
      await x.wait(90); await x.tween(190, (/** @type {number} */ k) => seal.scale.setScalar(Math.max(0.001, k)), x.ease.back); x.A.bob(x.side); x.ring(x.home, '#a7d86d', { r: 3 }); x.shock(x.from(0.5, 0), '#d8f2a0', { r: 2.2 }); x.light(x.from(0.6, 0.6), '#d8f2a0', 30); await x.wait(210);
      await x.tween(220, (/** @type {number} */ k) => { lay(1, k); for (const m of [t1, t2, seal]) m.scale.setScalar(Math.max(0.001, 1 - k)); }, x.ease.in);
    });
  },
  // a hook fires, the pet changes: it types, it waits with its head on one side, it jumps for joy, and it fails, over the foe
  async 'mood-swing'(x) {
    const { THREE, V } = x, { r, n, yaw } = x.sight(), out = x.side === 'player' ? 1 : -1, g = new THREE.Group(), faces = STATES.map((_, i) => { const m = moodFace(x, i); m.visible = false; m.position.y = -1.0; g.add(m); return m; }), me = x.A.sides[x.side].a, st = { m: -1, t: 0 }, hover = x.at(1, 0).addScaledVector(n, 0.25); hover.y = Math.max(2.6, hover.y + 0.85); g.position.copy(hover); g.rotation.y = yaw; g.scale.setScalar(0.001);
    // keys it types on, dots it waits with
    const keys = Array.from({ length: 5 }, (_, i) => { const k = x.mesh(x.geo('mkey', () => rbox(0.34, 0.2, 0.34, 0.05, 2)), x.mat(i === 2 ? '#4ab8ff' : '#f4ecdc', { rough: 0.4, glow: 0.1 })); k.position.set((i - 2) * 0.42, -1.45, 0.65); k.visible = false; g.add(k); return k; }), dots = [0, 1, 2].map((i) => { const d = x.mesh(x.geo('mdot', () => rbox(0.26, 0.26, 0.26, 0.03, 1)), x.mat('#ffb03a', { glow: 0.5 })); d.position.set((i - 1) * 0.42, 1.55, 0.3); d.visible = false; g.add(d); return d; });
    const s = x.screen({ at: x.mid(0.4, 2.75).addScaledVector(n, 0.2), w: 2.5, px: [640, 560], body: WOOD, round: 10, draw(/** @type {any} */ c, /** @type {number} */ W, /** @type {number} */ H) { c.fillStyle = '#171219'; c.fillRect(0, 0, W, H); text(c, 'agent hooks', 34, 52, { size: 44, weight: 700, mono: true, color: '#a8988a' }); STATES.forEach(([q, col], i) => { const y = 142 + i * 108, on = st.m === i, past = st.m > i; box(c, 24, y - 46, W - 48, 92, 10, on ? String(col) : past ? '#2f2630' : '#211a23'); dot(c, 74, y, 17, on ? '#ffffff' : past ? String(col) : '#4a3d4a'); text(c, String(q), 122, y + 3, { size: 58, weight: 800, color: on ? '#17111a' : past ? '#d9cbb9' : '#6d5e6c' }); }); } });
    const set = (/** @type {number} */ m) => { st.m = m; me.mood = m; faces.forEach((f, i) => { f.visible = i === m; }); const col = String(STATES[m]?.[1]); keys.forEach((k) => { k.visible = m === 0; }); dots.forEach((d) => { d.visible = m === 1; }); x.spr({ p: g.position.clone().addScaledVector(n, -0.9), tile: 'ring', c: col, k: 1.3, s: [1.6, 4.4], life: 0.34, add: 0.15 }); x.light(g.position, col, 20); for (let i = 0; i < x.some(8); i++) x.block({ p: g.position.clone(), v: x.sph(4), c: col, s: V(0.13, 0.13, 0.13), life: 0.6 }); };
    await x.prop(g, async () => {
      try {
        x.see([x.mid(0.6, 2.7).add(n.clone().multiplyScalar(10.4)), x.mid(0.6, 2.05)], 340); x.release(0.15); s.open(180); await x.wait(130);
        // working: it types, one key after another
        set(0); x.tween(170, (/** @type {number} */ k) => g.scale.setScalar(Math.max(0.001, k * 0.9)), x.ease.back); await x.tween(430, (/** @type {number} */ k) => { keys.forEach((q, i) => { q.position.y = -1.45 - Math.max(0, Math.sin(k * 26 - i * 2.1)) * 0.13; }); g.rotation.x = 0.12 + Math.abs(Math.sin(k * 13)) * 0.07; }, x.ease.linear);
        // waiting: its head goes over to one side, and three dots count
        set(1); await x.tween(430, (/** @type {number} */ k) => { g.rotation.set(0, yaw, -out * x.ease.inOut(Math.min(1, k * 1.8)) * 0.42); dots.forEach((d, i) => { d.scale.setScalar(k * 3.4 > i ? 1 : 0.35); }); }, x.ease.linear);
        // finished: up, once round, down
        set(2); const y0 = g.position.y; for (let i = 0; i < x.some(18); i++) x.block({ p: g.position.clone().add(V(0, 0.6, 0)), v: x.sph(3.4).setY(x.rnd(3, 6)), c: x.pick(['#4fe08a', CREAM, '#ffb03a', '#4ab8ff']), s: V(0.12, 0.12, 0.05), life: 1 }); await x.tween(520, (/** @type {number} */ k) => { g.position.y = y0 + Math.abs(Math.sin(k * Math.PI * 2)) * (k < 0.5 ? 0.3 : 0.5); g.rotation.set(0, yaw + x.ease.inOut(Math.max(0, k * 2 - 1)) * 6.283, -out * 0.42 * (1 - Math.min(1, k * 3))); }, x.ease.linear);
        // failed: it goes red, shakes, and comes down with its whole weight
        set(3); x.see([x.mid(0.72, 2.5).add(n.clone().multiplyScalar(9.6)), x.mid(0.7, 2.1)], 340); await x.tween(260, (/** @type {number} */ k) => { g.position.copy(hover).addScaledVector(r, Math.sin(k * 44) * 0.09); g.position.y = y0 + k * 0.15; g.rotation.set(-0.12 * k, yaw, Math.sin(k * 38) * 0.05); g.scale.setScalar(0.9 + k * 0.2); }, x.ease.linear); const a = g.position.clone(), b = x.at(0.5, 0.1); b.y += 0.35; await x.tween(135, (/** @type {number} */ k) => { g.position.lerpVectors(a, b, k); g.rotation.x = 0.35 * k; }, x.ease.in);
        x.hit(0, 1); x.shake(0.7); x.shock(b, '#ff8d80', { r: 2.8 }); x.ring(x.ground, '#ff4b3e', { r: 4.4 }); x.dust(x.ground, 16, 1.6); x.spr({ p: b, tile: 'burst', c: '#ffffff', k: 1.2, s: [0.8, 3, 2], life: 0.17, add: 0.1 }); x.light(b, '#ff4b3e', 30); g.scale.set(1.45, 0.8, 1.2); await x.tween(120, (/** @type {number} */ k) => { g.scale.set(1.45 - k * 0.27, 0.8 + k * 0.38, 1.18); }, x.ease.out);
        // it falls apart into its pixels
        const p = g.position.clone(); g.visible = false; for (let i = 0; i < x.some(44); i++) x.block({ p: p.clone().add(V(x.rnd(-0.9, 0.9), x.rnd(-0.7, 0.9), x.rnd(-0.4, 0.4))), v: x.sph(x.rnd(2, 5)).setY(x.rnd(1, 5)), c: x.pick(['#e8695a', '#c4463b', '#7d2620', '#f4b7ac', '#15110e']), s: V(0.2, 0.2, 0.2), life: x.rnd(0.7, 1.1) }); s.close(200); await x.wait(330);
      } finally { delete me.mood; }
    });
  },
};
