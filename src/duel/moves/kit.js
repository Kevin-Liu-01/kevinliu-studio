// What a move is given to work with (`x`): both fighters' places, the blow, the pools of `fx.js`, solids that are kept
// and freed for it, the camera, and screens: live interfaces standing in the world that show the feature a move is
// named for. Screens are pooled, so a battle holds the same few textures from its first move to its last.
import { once } from '../once.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scene, camera, onFrame, touch, calm, time, V, OUT, NOISE, compile, drawn, tear } from '../gfx.js';
import { gust, crowd } from '../world.js';
import * as FX from '../fx.js';
import * as A from '../actors.js';
import { tween, ease, wait } from '../clock.js';
import { disc, mix, rgba } from '../palette.js';

// ---------------------------------------------------------------- screens
const N = touch ? 3 : 4, RES = touch ? 0.6 : 1, MW = 1024, MH = 768;
/** White paper is held under 1, or the bloom takes the whole screen with it. */
const PAPER = new THREE.Color(0.81, 0.81, 0.81);
/** @type {any[]} */ const pool = [];
let turn = 0;
function makeScreen() {
  const c = document.createElement('canvas'); c.width = MW * RES; c.height = MH * RES;
  const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 4;
  const root = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, color: PAPER, transparent: true, fog: false })), body = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.5), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, transparent: true })), back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateY(Math.PI), new THREE.MeshStandardMaterial({ color: '#2a3550', roughness: 0.4, transparent: true }));
  face.renderOrder = 7; body.castShadow = true; root.add(body, face, back); root.visible = false; scene.add(root);
  return { root, face, body, back, g, t, live: null };
}
onFrame((dt) => {
  for (const p of pool) {
    const s = p.live; if (!s) continue;
    s.t += dt; s.due -= dt;
    if (s.face) { p.root.quaternion.copy(camera.quaternion); if (s.tilt) p.root.rotateY(s.tilt); }
    if (s.due <= 0) { s.due = touch ? 1 / 20 : 1 / 30; const { g } = p; g.setTransform(RES * s.k, 0, 0, RES * s.k, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, s.W, s.H); g.save(); g.beginPath(); g.roundRect(0, 0, s.W, s.H, s.round); g.clip(); try { s.draw(g, s.W, s.H, s.t); } catch (e) { console.error(e); s.draw = () => {}; } g.restore(); p.t.needsUpdate = true; }
  }
});
/**
 * Stand a live interface in the world. Seen from `see('show')` with its middle at `mid(0.5, 2.3)`, 3.6 metres is a good half of the view.
 * `draw(g, W, H, t)` paints it, about 30 times a second, `t` seconds after it opened. `px` its pixels (over 1024x768 it is drawn smaller), `w` its
 * width in metres, `at` its middle. It faces the camera (`tilt` turns it), or stands at `yaw`. `body` is its edge colour, '' for none.
 */
function screen(/** @type {string} */ to, /** @type {any} */ { draw, at, w = 3.6, px = [960, 600], yaw = /** @type {number | null} */ (null), tilt = 0, body = '#ffffff', round = 26 }) {
  if (pool.length < N) pool.push(makeScreen());
  const p = pool.find((q) => !q.live) ?? pool[turn++ % pool.length], [W, H] = px, h = (w * H) / W, k = Math.min(1, MW / W, MH / H);
  const s = { t: 0, due: 0, draw, W, H, k, face: yaw === null, tilt, round }; p.live = s;
  p.t.repeat.set((W * k) / MW, (H * k) / MH); p.t.offset.set(0, 1 - (H * k) / MH); p.face.scale.set(w, h, 1); p.face.position.z = 0.041; p.back.scale.set(w * 0.98, h * 0.98, 1); p.back.position.z = -0.041;
  p.body.visible = p.back.visible = Boolean(body); if (body) { p.body.material.color.set(body); p.body.scale.set(w + 0.09, h + 0.09, 0.08); }
  const mats = [p.face.material, p.body.material, p.back.material], fade = (/** @type {number} */ k) => { for (const m of mats) m.opacity = k; };
  p.root.position.copy(at); p.root.rotation.set(0, yaw ?? 0, 0); p.root.scale.setScalar(0.001); p.root.visible = true; fade(1);
  const mine = () => p.live === s;
  return {
    root: p.root, w, h,
    /** Seconds since it opened, as `draw` sees them. */
    get t() { return s.t; },
    open: (ms = 220) => tween(calm.matches ? 1 : ms, (k) => { if (mine()) p.root.scale.set(Math.max(0.001, k), Math.max(0.001, k), Math.max(0.001, k)); }, ease.back),
    /** Send it somewhere: `{ at, scale, yaw, spin }`. */
    move(to, ms = 260, e = ease.inOut) { const a = p.root.position.clone(), s0 = p.root.scale.x, y0 = p.root.rotation.y; if (to.yaw !== undefined || to.spin) s.face = false; return tween(calm.matches ? 1 : ms, (k) => { if (!mine()) return; if (to.at) p.root.position.lerpVectors(a, to.at, k); if (to.arc) p.root.position.y += Math.sin(k * Math.PI) * to.arc; if (to.scale !== undefined) p.root.scale.setScalar(Math.max(0.001, s0 + (to.scale - s0) * k)); if (to.yaw !== undefined) p.root.rotation.y = y0 + (to.yaw - y0) * k; if (to.spin) p.root.rotation.z = to.spin * k; }, e); },
    /** Slide beside the one who takes it, small, so the 'foe' shot shows both. Call it with `see('foe')`. */
    aside(ms = 320) { return this.move({ at: to === 'rival' ? V(0.62, 2.35, -2.9) : V(-0.35, 1.72, 0.7), scale: Math.min(1, (to === 'rival' ? 2.2 : 2) / w) }, ms); },
    /** Where a pixel of it is in the world, so what it shows can leave it. */
    point(x, y, out = 0.08) { p.root.updateMatrixWorld(true); return p.root.localToWorld(V((x / W - 0.5) * w, (0.5 - y / H) * h, out)); },
    async close(ms = 200) { const s0 = p.root.scale.x; await tween(calm.matches ? 1 : ms, (k) => { if (!mine()) return; fade(1 - k); p.root.scale.setScalar(Math.max(0.001, s0 * (1 - k * 0.25))); }, ease.in); if (mine()) { p.root.visible = false; p.live = null; } },
    /** Break it into pieces in its place. */
    shatter(colors = ['#ffffff', '#dfe7f0']) { if (!mine()) return; for (let i = 0; i < FX.some(18); i++) { const v = FX.sph(FX.rnd(2, 6)); v.y = Math.abs(v.y) + 1; FX.block({ p: this.point(Math.random() * W, Math.random() * H), v, c: FX.pick(colors), s: V(FX.rnd(0.12, 0.42), FX.rnd(0.1, 0.32), 0.04), life: FX.rnd(0.6, 1.2) }); } p.root.visible = false; p.live = null; },
  };
}

// ---------------------------------------------------------------- solids: made once, kept while the battle lasts
const geos = new Map(), mats = new Map(), shaders = /** @type {Record<string, any>} */ ({});
/** @type {Set<any>} */ const placed = new Set();
/** A shape, made the first time its name is asked for. */
const geo = (/** @type {string} */ key, /** @type {() => any} */ make) => { let q = geos.get(key); if (!q) geos.set(key, (q = make())); return q; };
/** A lit surface: `rough`, `metal`, `glow` (its own light), and any MeshStandardMaterial word. */
function mat(/** @type {string} */ color, /** @type {any} */ o = {}) { const key = color + JSON.stringify(o, (_, v) => (v?.isTexture ? v.uuid : v)); let m = mats.get(key); if (!m) { const { rough = 0.38, metal = 0, glow = 0, ...rest } = o; mats.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...(glow ? { emissive: color, emissiveIntensity: glow } : {}), ...rest }))); } return m; }
/** Pure light in a colour; `k` over 1 blooms. */
function lit(/** @type {string} */ color, k = 1.5, /** @type {any} */ o = {}) { const key = `lit${color}${k}${JSON.stringify(o)}`; let m = mats.get(key); if (!m) mats.set(key, (m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), ...o }))); return m; }
/** A still picture on a canvas, made once: words on a block, a page. */
function pic(/** @type {string} */ key, /** @type {number} */ w, /** @type {number} */ h, /** @type {(g: CanvasRenderingContext2D, w: number, h: number) => void} */ draw) { return geo(`pic:${key}`, () => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(/** @type {any} */ (c.getContext('2d')), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; /** @type {any} */ (t).toJSON = () => t.uuid; return once(t); }); }
/** A shader registered by the move's file (`export const shaders`), compiled before the battle starts. */
const shader = (/** @type {string} */ key) => shaders[key];
export function register(/** @type {string} */ id, /** @type {Record<string, any>} */ defs) { for (const [k, d] of Object.entries(defs ?? {})) shaders[`${id}.${k}`] ??= new THREE.ShaderMaterial(d); }
const add = (/** @type {any} */ o) => { o.traverse((/** @type {any} */ m) => { if (m.isMesh && !m.material.transparent) m.castShadow = true; }); scene.add(o); placed.add(o); return o; };
const drop = (/** @type {any} */ o) => { scene.remove(o); placed.delete(o); if (o.isInstancedMesh) o.dispose(); };
/** A move gives some uniforms their value only when it starts. Lend those one of the right kind, to be drawn with. */
function lend() {
  const out = [], KIND = /** @type {Record<string, () => any>} */ ({ vec2: () => new THREE.Vector2(), vec3: () => V(), vec4: () => new THREE.Vector4(), mat3: () => new THREE.Matrix3(), mat4: () => new THREE.Matrix4(), float: () => 0, int: () => 0 });
  for (const m of Object.values(shaders)) for (const [k, u] of Object.entries(/** @type {Record<string, any>} */ (m.uniforms ?? {}))) { if (u.value !== null && u.value !== undefined) continue; const t = `${m.vertexShader}\n${m.fragmentShader}`.match(new RegExp(`uniform\\s+(\\w+)[^;]*\\b${k}\\b`))?.[1] ?? ''; if (KIND[t]) { u.value = KIND[t](); out.push(u); } }
  return out;
}
/** Compile what moves register, and the surfaces they share, before the first turn, and draw them for a frame or two under the ground: a driver may finish a program only when it is drawn. */
export async function prime() { const g = new THREE.Group(), q = geo('prime', () => new THREE.PlaneGeometry(1, 1)); while (pool.length < N) pool.push(makeScreen()); for (const m of [...Object.values(shaders), mat('#ffffff'), mat('#ffffff', { transparent: true }), lit('#ffffff'), lit('#ffffff', 1.5, { transparent: true }), mat('#ffffff', { map: pic('prime', 4, 4, () => {}) })]) g.add(new THREE.Mesh(q, m)); g.add(new THREE.InstancedMesh(q, mat('#ffffff'), 1)); g.position.y = -60; scene.add(g); for (const p of pool) { p.root.visible = true; p.root.position.set(0, -60, 0); } const lent = lend(); await compile(scene); g.traverse((m) => { m.frustumCulled = false; }); await drawn(); for (const u of lent) u.value = null; scene.remove(g); for (const p of pool) if (!p.live) p.root.visible = false; }
/** Nothing of a move stays. */
/** Take what a move left standing off the field, and keep what the moves are made of. */
export function sweep() { for (const p of pool) { p.live = null; p.root.visible = false; } for (const o of placed) scene.remove(o); placed.clear(); }
/** The battle is over: let go of everything its moves were made of. */
export function clear() { sweep(); for (const q of geos.values()) q.dispose?.(); geos.clear(); for (const m of mats.values()) m.dispose(); mats.clear(); for (const k of Object.keys(shaders)) { shaders[k].dispose(); delete shaders[k]; } }

// ---------------------------------------------------------------- one move's hands
/** @param {{ id: string, side: string, name: string, power: number, hits: number, miss: boolean, onHit: (i: number, n: number) => void }} o */
export function context({ id, side, name, power, hits, miss, onHit }) {
  const to = A.foe(side), d = disc(name), dir = A.AT[to].clone().sub(A.AT[side]).setY(0).normalize(), right = V(-dir.z, 0, dir.x), off = miss ? right.clone().multiplyScalar(to === 'rival' ? 1.7 : -1.7) : V();
  let done = false;
  const x = {
    THREE, V, OUT, NOISE, id, side, to, d, power, hits: Math.max(1, hits), miss, touch, calm: calm.matches, time, mix, rgba,
    /** Unit vectors: toward the foe, and to its right hand. */ dir, right,
    /** A point on who acts (`k` 0 foot to 1 top, `fwd` metres toward the foe) and on who takes it (moved aside when it misses). */
    from: (k = 0.6, fwd = 0.6) => A.anchor(side, k, fwd), at: (k = 0.5, fwd = 0.3) => A.anchor(to, k, fwd).add(off),
    /** The ground under each. */ home: A.AT[side].clone(), ground: A.AT[to].clone().add(off),
    /** Between them: `k` 0 who acts to 1 who takes it, `h` metres up, `s` metres to the right. */
    mid: (k = 0.5, h = 1.6, s = 0) => A.AT[side].clone().lerp(A.AT[to], k).addScaledVector(right, s).setY(h),
    size: A.sizeOf(side), foeSize: A.sizeOf(to),
    /** Blow `i` of `n` lands now. Call it at the instant it is seen; the last one carries the number. */
    hit(i = 0, n = x.hits) { if (miss || done) return; if (i >= n - 1) done = true; onHit(Math.min(i, n - 1), n); }, landed: () => done,
    wait, tween, ease, rnd: FX.rnd, pick: FX.pick, some: FX.some, sph: FX.sph,
    /** Sprites, tumbling boxes, floor ring, air shell, light column, dust, sparks (all pooled). */
    spr: FX.spr, block: FX.block, ring: FX.ring, shock: FX.shock, pillar: FX.pillar, dust: FX.dust, sparks: (/** @type {any} */ p, n = 14, k = 1) => FX.sparks(p, d, n, k), aura: FX.aura, rise: FX.rise,
    light: A.light, shake: A.shake, kick: A.kick, gust, crowd, tear,
    /** Who acts lets go, or charges over (resolves at contact); who takes it can be moved with the rest of `A`. */
    release: (reach = 0.45) => A.release(side, reach), dash: (/** @type {any} */ o = {}) => A.dash(side, { miss, ...o }), A,
    /** Look at 'show' (close, for a screen at `mid()`), 'both', the one who acts ('me'), the one who takes it ('foe'), or anywhere: `see([pos, at], ms)`. */
    see(/** @type {any} */ where, ms = 380) { return A.shot(where === 'me' ? `see${side}` : where === 'foe' ? `hit${to}` : where === 'both' ? 'wide' : where, ms, { idle: 0 }); },
    screen: (/** @type {any} */ o) => screen(to, o), geo: (/** @type {string} */ k, /** @type {any} */ f) => geo(`${id}:${k}`, f), mat, lit, pic: (/** @type {string} */ k, /** @type {number} */ w, /** @type {number} */ h, /** @type {any} */ f) => pic(`${id}:${k}`, w, h, f), shader: (/** @type {string} */ k) => shader(`${id}.${k}`),
    mesh: (/** @type {any} */ q, /** @type {any} */ m) => new THREE.Mesh(q, typeof m === 'string' ? mat(m) : m),
    inst: (/** @type {any} */ q, /** @type {any} */ m, /** @type {number} */ n) => { const o = new THREE.InstancedMesh(q, typeof m === 'string' ? mat(m) : m, n); o.frustumCulled = false; return o; },
    add, drop,
    /** How the close shot of `who` is held: `r` to its right, `n` out of the picture, and the turn that faces it. */
    sight: (who = to) => (who === 'rival' ? { r: V(0.917, 0, 0.398), n: V(-0.398, 0, 0.917), yaw: -0.41 } : { r: V(0.9, 0, -0.43), n: V(0.43, 0, 0.9), yaw: 0.445 }),
    /** Put a thing in the world for as long as `f(thing)` runs. */
    async prop(/** @type {any} */ o, /** @type {(o: any) => Promise<any>} */ f) { add(o); try { await f(o); } finally { drop(o); } },
  };
  return x;
}
