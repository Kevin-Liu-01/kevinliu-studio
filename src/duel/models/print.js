// A fighter dyed and printed: every solid of one finish joins one mesh, each keeps its own colour at its corners, and
// whatever is written on it comes off a single sheet, `S` pixels square. The sheet's bottom left corner is blank paper.
import { THREE } from './kit.js';

export const S = 1024;
export const MONO = '"Katagami Mono", ui-monospace, Menlo, monospace', SANS = '"Katagami Round", "Helvetica Neue", Arial, sans-serif';
/** Turn a solid, then move it. */
export const at = (/** @type {any} */ geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); return geo.translate(x, y, z); };
const flat = (/** @type {any} */ geo) => (geo.index ? geo.toNonIndexed() : geo);
/** Dye a solid one colour, darker towards its foot; `vein` lets the colour wander, as in stone. */
export function dye(/** @type {any} */ g0, /** @type {string} */ hex, foot = 0.8, vein = 0) {
  const geo = flat(g0), p = geo.attributes.position.array, n = p.length / 3, q = new THREE.Color(hex), c = new Float32Array(p.length); let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < p.length; i += 3) { if (p[i] < lo) lo = p[i]; if (p[i] > hi) hi = p[i]; }
  const d = (1 - foot) / (hi - lo || 1), e = foot - lo * d;
  for (let i = 0; i < p.length; i += 3) { const v = vein ? 1 + vein * Math.sin(p[i] * 5.1 + Math.sin(p[i + 1] * 7.3) * 1.7 + p[i + 2] * 3.7) * Math.sin(p[i + 2] * 6.1 - p[i + 1] * 4.3) : 1, s = (e + p[i + 1] * d) * v; c[i] = q.r * s; c[i + 1] = q.g * s; c[i + 2] = q.b * s; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(4 / S), 2));
  return geo;
}
const white = (/** @type {any} */ geo, k = 1) => geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(k), 3));
/** Print the sheet's rectangle [x, y, w, h] over a solid, `gw` by `gh`, read from its front; 'top' reads it from above and behind. */
export function print(/** @type {any} */ g0, /** @type {number[]} */ [x = 0, y = 0, w = 0, h = 0], gw = 1, gh = 1, from = 'front') {
  const geo = flat(g0), p = geo.attributes.position, n = p.count, u = new Float32Array(n * 2), top = from === 'top';
  for (let i = 0; i < n; i++) { const a = top ? -p.getX(i) : p.getX(i), b = top ? p.getZ(i) : p.getY(i); u[i * 2] = (x + Math.min(1, Math.max(0, a / gw + 0.5)) * w) / S; u[i * 2 + 1] = 1 - (y + Math.min(1, Math.max(0, 0.5 - b / gh)) * h) / S; }
  geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return white(geo);
}
/** Wrap the sheet's rectangle round a solid by the way it was unrolled when it was made: a ball, a can, a tube. */
export function wrap(/** @type {any} */ g0, /** @type {number[]} */ [x = 0, y = 0, w = 0, h = 0], shade = 1) {
  const geo = flat(g0), u = geo.attributes.uv, n = u.count, q = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { q[i * 2] = (x + u.getX(i) * w) / S; q[i * 2 + 1] = 1 - (y + (1 - u.getY(i)) * h) / S; }
  geo.setAttribute('uv', new THREE.BufferAttribute(q, 2)); return white(geo, shade);
}
/** A flat piece of the sheet, `w` by `h`. */
export const decal = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number[]} */ r) => print(new THREE.PlaneGeometry(w, h), r, w, h);
/** One line of type. */
export function word(/** @type {any} */ c, /** @type {string} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ px, /** @type {string} */ fill, weight = 700, align = 'left', face = SANS) { c.font = `${weight} ${px}px ${face}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = fill; c.fillText(s, x, y); }
/** A rounded box of ink. */
export function pad(/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ r, /** @type {string} */ fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
/** The sheet, with its blank corner, for a kit's materials. */
export const sheet = (/** @type {any} */ k, /** @type {(c: any) => void} */ paint) => k.tex(S, S, (/** @type {any} */ c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S); paint(c); c.fillStyle = '#ffffff'; c.fillRect(0, S - 12, 12, 12); });
