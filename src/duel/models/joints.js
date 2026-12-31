// The joints of the fighters that have them: one surface for a whole body, limbs that reach, hands that hold.
import { THREE, rbox as round, mergeGeometries } from './kit.js';

const rbox = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ d, r = 0.05, s = 2) => round(w, h, d, r, s);
const S = 1024, C = new THREE.Color(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
/** What a surface is made of, each a patch at the foot of the sheet: [roughness, metal, its own light]. */
const FINISH = /** @type {Record<string, any[]>} */ ({ paint: [0.4, 0], matte: [0.8, 0], gloss: [0.14, 0.05], steel: [0.24, 0.95], satin: [0.42, 0.8] });
/**
 * One surface for a whole jointed fighter, so every moving part is one draw: paint, steel and light side by side, and whatever is
 * printed. `paint(c)` draws the 1024 sheet (its last 64 rows are kept), `glows` names lights by colour. `part()` gathers solids:
 * `add(solid, colour, finish, x, y, z, rx, ry, rz)`, `print([x, y, w, h] of the sheet, w, h, place...)`, `seal(parent)`.
 */
export function suit(/** @type {any} */ k, /** @type {(c: any) => void} */ paint, /** @type {Record<string, string>} */ glows = {}, /** @type {any} */ { lights = null, look = '', coat = 0.45, ...rest } = {}) {
  const names = [...Object.keys(FINISH), ...Object.keys(glows)], slot = (/** @type {string} */ f) => Math.max(0, names.indexOf(f)), strip = (/** @type {any} */ c, /** @type {(i: number) => string} */ ink, /** @type {string} */ back, n = 64, wipe = true) => { const u = n / 16; c.fillStyle = back; if (wipe) c.fillRect(0, 0, n, n); names.forEach((_, i) => { c.fillStyle = ink(i); c.fillRect(i * u, n - u, u, u); }); };
  const map = k.tex(S, S, (/** @type {any} */ c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S); paint(c); c.fillStyle = '#ffffff'; c.fillRect(0, S - 64, S, 64); }), made = k.tex(64, 64, (/** @type {any} */ c) => strip(c, (i) => { const [r = 0.5, m = 0] = FINISH[names[i] ?? ''] ?? []; return `rgb(0,${Math.round(r * 255)},${Math.round(m * 255)})`; }, 'rgb(0,120,0)')); made.colorSpace = THREE.NoColorSpace;
  const n = lights ? S : 64, light = k.tex(n, n, (/** @type {any} */ c) => { c.fillStyle = '#000'; c.fillRect(0, 0, n, n); lights?.(c); strip(c, (i) => glows[names[i] ?? ''] ?? '#000000', '#000000', n, false); });
  const m = k.mat('#ffffff', { map, roughnessMap: made, metalnessMap: made, emissiveMap: light, emissive: '#ffffff', emissiveIntensity: 1, rough: 1, metal: 1, coat, vertexColors: true, ...rest }); if (look) k.alive(m, look);
  const place = (/** @type {any} */ g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => (x || y || z || rx || ry || rz ? g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE)) : g);
  return { m, map, part() {
    const gs = /** @type {any[]} */ ([]), o = {
      /** A solid in a colour ('' keeps its own): its worn edges paler, its underside darker. */
      add(/** @type {any} */ g0, /** @type {string} */ hex, f = 'paint', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
        const box = g0.type === 'RoundedBoxGeometry', g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes.normal, own = hex ? null : g.attributes.color, c = new Float32Array(a.count * 3), q = new Float32Array(a.count * 2), u = (slot(f) * 64 + 32) / S, v = 32 / S; if (hex) C.set(hex);
        for (let i = 0; i < a.count; i++) { if (own) C.fromBufferAttribute(own, i); const e = box ? 0.16 * Math.min(1, Math.max(0, (0.985 - Math.max(Math.abs(a.getX(i)), Math.abs(a.getY(i)), Math.abs(a.getZ(i)))) * 5)) : 0; c[i * 3] = C.r + (1 - C.r) * e; c[i * 3 + 1] = C.g + (1 - C.g) * e; c[i * 3 + 2] = C.b + (1 - C.b) * e; q[i * 2] = u; q[i * 2 + 1] = v; }
        place(g, x, y, z, rx, ry, rz); if (!glows[f]) for (let i = 0; i < a.count; i++) { const d = 1 - 0.38 * Math.max(0, -a.getY(i)); c[i * 3] *= d; c[i * 3 + 1] *= d; c[i * 3 + 2] *= d; }
        g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(q, 2)); gs.push(g); return o;
      },
      /** A piece of the sheet, flat, or bent round a post of radius `bend`. */
      print(/** @type {number[]} */ [x = 0, y = 0, w = 0, h = 0], gw = 1, gh = 1, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, bend = 0) {
        const g = new THREE.PlaneGeometry(gw, gh, bend ? 12 : 1, 1).toNonIndexed(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + u.getX(i) * w) / S, 1 - (y + (1 - u.getY(i)) * h) / S);
        if (bend) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / bend; p.setXYZ(i, Math.sin(a) * bend, p.getY(i), Math.cos(a) * bend - bend); } g.computeVertexNormals(); }
        g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(u.count * 3).fill(1), 3)); gs.push(place(g, px, py, pz, rx, ry, rz)); return o;
      },
      /** Solids already coloured and printed. */ raw(/** @type {any[]} */ ...q) { gs.push(...q); return o; },
      geo: () => mergeGeometries(gs), seal: (/** @type {any} */ parent) => k.mesh(mergeGeometries(gs), m, 0, 0, 0, parent),
    }; return o;
  } };
}
const T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
/** Bend a limb of two bones (`a` and `b` long, each hanging down its own -y, `low` a child of `up`) so its end is at `t` in the parent of `up`, elbow or knee toward `pole`. `end`, a child of `low`, keeps the turn [rx, ry, rz] whatever the limb does. */
export function reach(/** @type {any} */ up, /** @type {any} */ low, a = 0.5, b = 0.5, /** @type {number[]} */ [tx = 0, ty = 0, tz = 0], /** @type {number[]} */ [px = 0, py = 0, pz = 1], /** @type {any} */ end = null, /** @type {number[]} */ [rx = 0, ry = 0, rz = 0] = []) {
  T.set(tx, ty, tz).sub(up.position); const L = Math.min(Math.max(T.length(), Math.abs(a - b) + 0.02), a + b - 0.002); Y.copy(T).normalize().negate(); Z.set(px, py, pz); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z);
  up.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)).multiply(Q.setFromAxisAngle(P.set(1, 0, 0), -Math.acos(Math.min(1, Math.max(-1, (a * a + L * L - b * b) / (2 * a * L)))))); low.rotation.set(Math.PI - Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - L * L) / (2 * a * b)))), 0, 0);
  if (end) end.quaternion.copy(Q.copy(up.quaternion).multiply(low.quaternion).invert()).multiply(Q2.setFromEuler(E.set(rx, ry, rz)));
}
/** Turn a hand after `reach`: the bar in its fist runs along `dir`, the back of the hand faces `out`, both in the parent of `up`. */
export function grasp(/** @type {any} */ up, /** @type {any} */ low, /** @type {any} */ hand, /** @type {number[]} */ [dx = 0, dy = 1, dz = 0], /** @type {number[]} */ [ox = 1, oy = 0, oz = 0]) { X.set(dx, dy, dz).normalize(); Z.set(ox, oy, oz); Z.addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X); Q2.setFromRotationMatrix(M.makeBasis(X, Y, Z)); hand.quaternion.copy(Q.copy(up.quaternion).multiply(low.quaternion).invert()).multiply(Q2); }
/** A pose between poses: `rest`, and where each signal takes it. Writes into `out`. */
export function blend(/** @type {number[]} */ out, /** @type {any} */ a, /** @type {number[]} */ rest, /** @type {number[]} */ charge = rest, /** @type {number[]} */ strike = rest, /** @type {number[]} */ hurt = rest) { for (let i = 0; i < rest.length; i++) { const r = rest[i] ?? 0; out[i] = r + ((charge[i] ?? r) - r) * a.charge + ((strike[i] ?? r) - r) * a.strike + ((hurt[i] ?? r) - r) * a.hurt; } return out; }
/**
 * A hand shut round a bar that runs along its x: the wrist at the origin, the palm on the +z side, fingers down -y and back under the bar.
 * `r` the bar's radius, `w` the palm across, `t` a finger's thickness, `s` which side the thumb is on. The bar's middle is at
 * `[0, -0.55 * w, -r]`. `put(solid, 'palm' | 'finger')` takes each piece.
 */
export function fist(/** @type {(g: any, part: string) => void} */ put, { r = 0.05, w = 0.34, t = 0.09, n = 4, s = 1, round: q = 0.03 } = {}) {
  const gy = -0.55 * w, R = r + t * 0.5; put(rbox(w, w * 1.02, t * 1.5, q).translate(0, gy + w * 0.06, t * 0.75), 'palm');
  const wrap = (/** @type {number} */ x, /** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ wide, m = 3) => { for (let i = 0; i < m; i++) { const f = from + ((to - from) * (i + 0.5)) / m, L = (Math.abs(to - from) / m) * (R + t * 0.42), d = Math.sign(to - from); put(rbox(wide, L * 1.06, t, q, 1).rotateX(Math.atan2(-d * Math.sin(f), d * Math.cos(f))).translate(x, gy + R * Math.sin(f), -r + R * Math.cos(f)), 'finger'); } };
  for (let i = 0; i < n; i++) wrap(((i + 0.5) / n - 0.5) * w, -0.35, -3.7, (w / n) * 0.9, r > 0.03 ? 4 : 3); wrap(s * w * 0.62, 0.5, 2.9, t * 1.05);
}
