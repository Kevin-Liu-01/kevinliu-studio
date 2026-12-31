// Solid pieces several moves are made of: a slab with a picture on its face, a point in the close shot of a fighter, a
// thing thrown from one place to another.
import { rbox } from '../models/kit.js';

/** A slab `[w, h, d]` with a picture on its front (and its back, when asked), `px` pixels wide. Held by its middle. */
export function plate(/** @type {any} */ x, /** @type {string} */ key, /** @type {[number, number, number]} */ [w, h, d], /** @type {string} */ edge, /** @type {number} */ px, /** @type {(g: any, W: number, H: number) => void} */ draw, { glow = 0.3, r = Math.min(h * 0.2, 0.12), both = false } = {}) {
  const g = new x.THREE.Group(), py = Math.round((px * h) / w), pic = x.pic(key, px, py, draw), id = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)}`;
  g.add(x.mesh(x.geo(`slab${id}`, () => rbox(w, h, d, r)), x.mat(edge, { rough: 0.35, glow: glow * 0.5 })));
  const face = x.mat('#d6dce6', { map: pic, emissiveMap: pic, rough: 0.55, emissive: '#ffffff', emissiveIntensity: glow * 0.6 + 0.06 }), q = x.geo(`face${id}`, () => new x.THREE.PlaneGeometry(w - r * 0.7, h - r * 0.7));
  const f = x.mesh(q, face); f.position.z = d / 2 + 0.004; g.add(f); if (both) { const b = x.mesh(q, face); b.position.z = -d / 2 - 0.004; b.rotation.y = Math.PI; g.add(b); }
  return g;
}
/** A flat cut-out: only what `draw` paints is seen. */
export function cut(/** @type {any} */ x, /** @type {string} */ key, w = 1, h = 1, px = 256, /** @type {(g: any, W: number, H: number) => void} */ draw = () => {}, k = 1) {
  const m = x.mesh(x.geo('unit', () => new x.THREE.PlaneGeometry(1, 1)), x.lit('#ffffff', k, { map: x.pic(key, px, Math.round((px * h) / w), draw), transparent: true, depthWrite: false, side: 2 })); m.scale.set(w, h, 1); m.renderOrder = 6; return m;
}
/** The plane the close shot of a fighter looks at: `P(u, v, d)` is `u` to its right, `v` up, `d` toward the camera. */
export function plane(/** @type {any} */ x, /** @type {string | undefined} */ who = undefined) { const { r, n, yaw } = x.sight(who), o = who === x.side ? x.home : x.ground; return { r, n, yaw, P: (u = 0, v = 0, d = 0) => o.clone().addScaledVector(r, u).addScaledVector(n, d).setY(v) }; }
/** Throw `o` from `a` to `b`, `arc` metres high, turning `spin` about its own three ways, from one size to another. */
export const fly = (/** @type {any} */ x, /** @type {any} */ o, /** @type {any} */ a, /** @type {any} */ b, /** @type {any} */ { ms = 300, arc = 0.5, spin = [0, 0, 0], s0 = 0.5, s1 = 1, e = x.ease.in, trail = '' } = {}) => { const q = o.rotation.clone(); return x.tween(ms, (/** @type {number} */ k) => { o.position.lerpVectors(a, b, k); o.position.y += Math.sin(k * Math.PI) * arc; o.rotation.set(q.x + spin[0] * (1 - k), q.y + spin[1] * (1 - k), q.z + spin[2] * (1 - k)); o.scale.setScalar(Math.max(0.001, s0 + (s1 - s0) * k)); if (trail) x.spr({ p: o.position, tile: 'glow', c: trail, k: 1.2, s: [0.42 * s1, 0], life: 0.22, add: 0.4 }); }, e); };
/** Where a prop stands beside whoever acts, in the shot a support move is seen in: its middle, `y` metres up. */
export const beside = (/** @type {any} */ x, y = 1.7, u = 1.8, d = 0.45) => { const { P, yaw } = plane(x, x.side); return { at: P(x.side === 'player' ? u : -u, y, d), yaw }; };
/** Where a big prop steps to when the shot closes on the foe, so it stands next to it and not before it. */
export const aside = (/** @type {any} */ x, y = 1.6, u = 2.35, d = -0.5) => { const { P, yaw } = plane(x), s = x.to === 'rival' ? -1 : 1; const tall = innerHeight > innerWidth; return { at: P((tall ? u * 0.66 : u) * s, y, tall ? d - 1.1 : d), yaw: yaw - s * (tall ? 0.15 : 0.35), s }; };
