// The two fighters on the court: who stands where, how they come in, act, take a blow and go down, and the camera that
// watches them. A model moves its own parts (`models/`); this file moves the whole of it. Everything runs on the scene
// clock (`clock.js`), so speed, hurry and hit-stop reach it.
import * as THREE from 'three';
import { scene, camera, onFrame, V, calm, touch, spark, toScreen, renderer, view, UPRIGHT, compile, drawn, hold } from './gfx.js';
import { AT, ringColor } from './world.js';
import { model, loadModel } from './models/index.js';
import { breaking } from './burst.js';
import { tween, ease, wait } from './clock.js';

export { AT };
export const foe = (side) => (side === 'player' ? 'rival' : 'player');
const dirTo = (side) => AT[foe(side)].clone().sub(AT[side]).setY(0).normalize();
// each looks straight at the other, whatever it is doing
const toward = (side) => { const d = dirTo(side); return Math.atan2(d.x, d.z); };
const YAW = { player: toward('player'), rival: toward('rival') };

// a soft dark patch where a fighter meets the ground
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); if (g) { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.6)'); r.addColorStop(0.55, 'rgba(0,0,0,.26)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); })();
function shell() {
  return new THREE.Mesh(new THREE.IcosahedronGeometry(1, 5), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color('#8fd0ff') }, uOn: { value: 0 }, uT: { value: 0 }, uHit: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); vP = position; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec3 uC; uniform float uOn, uT, uHit; varying vec3 vN, vV, vP;
      float hx(vec2 p){ p = abs(p); return max(dot(p, vec2(.5, .8660254)), p.x); }
      void main(){ float f = pow(clamp(1. - abs(dot(normalize(vN), normalize(vV))), 0., 1.), 2.2); vec2 q = vec2(atan(vP.x, vP.z)*3.2, vP.y*3.6); const vec2 s = vec2(1., 1.7320508); vec2 a = mod(q, s) - s*.5, b = mod(q + s*.5, s) - s*.5; vec2 g = dot(a,a) < dot(b,b) ? a : b; float e = smoothstep(.42, .5, hx(g));
        float sw = smoothstep(.12, 0., abs(vP.y - (fract(uT*.35)*2.6 - 1.3))); float al = (f*.75 + e*(.2 + sw*.6) + sw*.08 + uHit*.5)*uOn; gl_FragColor = vec4(uC*(1.05 + e*.6 + uHit*2.), clamp(al, 0., .9));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}

/** @type {Record<string, any>} */
export const sides = {};
for (const side of ['player', 'rival']) {
  const root = new THREE.Group(); root.position.copy(AT[side]);
  const turn = new THREE.Group(), pose = new THREE.Group(); turn.add(pose); turn.rotation.y = YAW[side];
  // where a fighter stands is said in the field's directions (toward the foe is `dirTo`), its lean and stretch in its own. The
  // group sits inside the turn, so the turn is taken off the place: left on, a dash went off to one side of the foe
  const at = V(); pose.updateMatrix = () => { pose.matrix.compose(at.copy(pose.position).applyAxisAngle(pose.up, -turn.rotation.y), pose.quaternion, pose.scale); pose.matrixWorldNeedsUpdate = true; };
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0 })); blob.position.y = 0.012; blob.renderOrder = 1;
  const shield = shell(); shield.visible = false; shield.renderOrder = 4;
  const card = breaking();
  root.add(turn, blob, shield); scene.add(root, card);
  sides[side] = { side, root, turn, pose, blob, shield, card, m: null, who: null, a: { charge: 0, strike: 0, hurt: 0, go: 0 }, out: false, down: false, guard: false, tint: null, phase: side === 'rival' ? 2.1 : 0, job: 0 };
}

// ---------------------------------------------------------------- the cast, built once and kept while its team plays
const built = new Map();
const keyOf = (side, who) => `${side}:${who.id}${who.form ? `:${who.form}-${who.level}` : ''}`;
export async function build(side, who) {
  const key = keyOf(side, who); await loadModel(who.id);
  if (!built.has(key)) { const m = model(who.id, who.energy, who); m.root.visible = false; built.set(key, m); }
  return built.get(key);
}
/** Build a team, a fighter at a time so the page is never held for all of them, then hand every picture and program to the GPU at
 * once: no turn waits for either. They are compiled first without blocking, then drawn for a frame or two under the ground, which
 * sends every buffer and the shadow's programs too. */
export async function warm(list, each = (/** @type {string} */ _side, /** @type {any} */ _who) => {}) {
  const me = ++warming, up = /** @type {any[]} */ ([]);
  for (const [side, who] of list) {
    const m = await build(side, who), face = await faceOf(who); if (me !== warming) return;
    if (face) renderer.initTexture(face);
    if (!m.root.visible) up.push({ side, m, spare: sides[side].m !== m, seen: [] });
    each(side, who); await new Promise((r) => setTimeout(r));
  }
  for (const { m, spare } of up) { if (spare) scene.add(m.root); m.root.position.y = -40; }
  await Promise.all(up.map(({ m }) => compile(m.root))); if (me !== warming) return;
  hold(false);
  for (const { m, seen } of up) { m.root.traverse((o) => { if (o.frustumCulled) { seen.push(o); o.frustumCulled = false; } }); m.root.visible = true; }
  await drawn();
  for (const { seen } of up) for (const o of seen) o.frustumCulled = true;
  if (me !== warming) return;
  for (const { side, m } of up) { const cast = sides[side].m === m; if (!cast) scene.remove(m.root); if (!cast || !sides[side].out) { m.root.visible = false; m.root.position.set(0, 0, 0); } }
}
let warming = 0;
/** Let go of everyone from the last battle. */
export function clearCast() {
  for (const s of Object.values(sides)) { if (s.m) s.pose.remove(s.m.root); s.m = null; s.out = false; s.card.visible = false; s.blob.material.opacity = 0; s.guard = false; s.shield.visible = false; s.tint = null; }
  warming++;
  for (const m of built.values()) { scene.remove(m.root); m.dispose(); }
  built.clear();
}

const load = (/** @type {string} */ src) => new Promise((ok) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const faces = new Map();
/** A card's whole face (face.webp.ts). */
export async function faceOf(who) {
  if (!faces.has(who.id)) { const i = /** @type {any} */ (await load(who.card)); if (!i) return null; const t = new THREE.Texture(i); t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faces.set(who.id, t); if (faces.size > 8) { const [k, old] = faces.entries().next().value ?? []; if (k !== who.id) { old?.dispose(); faces.delete(k); } } }
  return faces.get(who.id);
}
/** The page has changed language: put its prints on the faces already in hand, so whatever shows one shows the new print. */
export async function reface(/** @type {(id: string) => any} */ who) {
  for (const [id, t] of faces) { const src = who(id).card, i = /** @type {any} */ (await load(src)); if (i && who(id).card === src && faces.get(id) === t) { t.dispose(); t.image = i; t.needsUpdate = true; } }
}

/** Put a fighter on a side, unseen until it enters. */
export async function cast(side, who) {
  const s = sides[side], m = await build(side, who);
  if (s.m && s.m !== m) { s.pose.remove(s.m.root); s.m.root.visible = false; }
  s.m = m; s.who = who; s.out = false; s.down = false; s.tint = null;
  Object.assign(s.a, { charge: 0, strike: 0, hurt: 0, go: 0 });
  m.root.position.set(0, 0, 0); m.root.visible = false; s.pose.add(m.root);
  m.u.uGone.value = 0; m.u.uFlash.value.setRGB(0, 0, 0); m.u.uTint.value.setRGB(0, 0, 0);
  s.pose.position.set(0, 0, 0); s.pose.rotation.set(0, 0, 0); s.pose.scale.setScalar(1); s.turn.rotation.y = YAW[side];
  const wide = 1.25 + Math.min(1, m.hover) * 0.3; s.blob.scale.set(m.size.x * wide, 1, Math.max(m.size.z, m.size.x * 0.6) * wide);
  s.shield.scale.set(m.size.x * 0.72, m.size.y * 0.68, Math.max(m.size.z, m.size.x * 0.8) * 0.72); s.shield.position.y = m.size.y * 0.5;
  s.card.material.map = await faceOf(who); s.card.material.needsUpdate = true;
}

/** The same fighter in another form (Princeton TD raises a tower): it gathers into light, changes inside it, and stands up new. */
export async function morph(side, who, { onChange } = {}) {
  const s = sides[side], m = await build(side, who); if (s.m === m || !s.out) { s.who = who; if (s.m !== m) await cast(side, who); return; }
  await compile(m.root); signal(side, 'charge', 1, 300); flash(side, who.accent ?? who.energy, 1.2, 420);
  await tween(ms(340), (t) => { s.pose.scale.set(1 - t * 0.5, 1 - t * 0.72, 1 - t * 0.5); s.pose.position.y = t * 0.5; s.turn.rotation.y = YAW[side] + t * t * Math.PI; }, ease.in);
  await cast(side, who); s.out = true; m.root.visible = true; onChange?.(); light(anchor(side, 0.5), who.accent ?? who.energy, 60); flash(side, '#ffffff', 1.5, 460);
  await tween(ms(520), (t) => { const k = ease.back(t); s.pose.scale.set(0.5 + 0.5 * k, 0.28 + 0.72 * k, 0.5 + 0.5 * k); s.pose.position.y = 0.5 * (1 - t); s.turn.rotation.y = YAW[side] - (1 - t) ** 2 * Math.PI; }, ease.out);
  s.pose.scale.setScalar(1); s.pose.position.set(0, 0, 0); s.turn.rotation.y = YAW[side];
}

// ---------------------------------------------------------------- where things are
/** A point on a side's fighter: `k` 0 its foot, 1 its top; `fwd` toward its foe. */
export function anchor(side, k = 0.5, fwd = 0) {
  const s = sides[side], p = V(0, (s.m?.size.y ?? 2) * k, 0).add(s.pose.position).add(s.root.position);
  return fwd ? p.addScaledVector(dirTo(side), fwd) : p;
}
export const sizeOf = (side) => sides[side].m?.size ?? V(2, 2, 1);
/** Where its number, name and light go on the stage, in pixels. */
export function spot(side) { const a = toScreen(anchor(side, 0.62)), t = toScreen(anchor(side, 1.0)); return { x: a.x, y: a.y, top: t.y }; }

// ---------------------------------------------------------------- the camera
/** @type {Record<string, () => [any, any]>} */
const SHOT = {
  // both of them, yours nearer: where a command is given
  wide: () => [V(-2.6, 2.7, 12.6), V(-0.95, 1.3, -0.7)],
  // the same on an upright screen: from behind your side, so the two stand one above the other
  upright: () => [V(-7.5, 4.3, 10.4), V(-1.8, 1.0, 0.9)],
  // over your shoulder at theirs, and past theirs at yours
  player: () => [V(-5.0, 2.75, 8.7), V(0.7, 1.3, -0.9)],
  rival: () => [V(5.2, 2.2, 6.3), V(-0.55, 1.2, -0.1)],
  hitrival: () => [V(-0.5, 1.75, 4.9), V(2.45, 1.3, -1.9)],
  hitplayer: () => [V(0.7, 1.75, 8.6), V(-2.45, 1.2, 2.0)],
  seerival: () => [V(1.1, 1.35, 3.4), V(2.75, 1.35, -2.0)],
  seeplayer: () => [V(-1.4, 1.35, 7.2), V(-2.8, 1.3, 2.0)],
  // close on the middle of the court, where a move's screen stands, with both at the sides
  show: () => [V(-0.75, 2.25, 8.3), V(-0.1, 1.95, -0.3)],
  sky: () => [V(13, 9.5, 12), V(0, 1.4, -3)],
  // low and close, from the side of its face: how a fighter is met. The second is where the camera ends
  herorival: () => [V(-0.7, 0.55, 0.9), V(2.75, 1.5, -2.0)], herorival2: () => [V(0.9, 1.0, 1.9), V(2.75, 1.35, -2.0)],
  heroplayer: () => [V(1.2, 0.55, 0.9), V(-2.8, 1.5, 2.0)], heroplayer2: () => [V(1.3, 1.0, 2.9), V(-2.8, 1.35, 2.0)],
  // a turn round the edge of the ground, low, then down onto the court from the air
  tour: () => [V(-10.5, 1.5, 9.5), V(4, 2.6, -8)], tour2: () => [V(-6.5, 2.4, 12.2), V(2, 2.4, -7)],
  won: () => [V(sides.player.root.position.x + 2.6, 1.1, 6.6), V(-2.9, 1.45, 2)],
};
/** A place may frame its own shots. */
export function frames(/** @type {Record<string, () => [any, any]> | undefined} */ own) { over = own ?? {}; }
/** @type {Record<string, () => [any, any]>} */ let over = {};
const cam = { pos: V(-2.6, 2.7, 12.6), at: V(-0.95, 1.3, -0.7), idle: 0, idleTo: 1, shake: 0, kick: V() };
let job = 0;
/** Move the camera to a named shot; 0 ms cuts. */
export function shot(/** @type {any} */ name, ms = 500, { idle = name === 'wide' ? (view.aspect < UPRIGHT ? 0.4 : 1) : 0.25, curve = ease.inOut } = {}) {
  const up = view.aspect < UPRIGHT; if (up && name === 'wide') name = 'upright';
  const [p1, a1] = Array.isArray(name) ? [name[0].clone(), name[1].clone()] : (over[name] ?? SHOT[name] ?? SHOT.wide ?? (() => [V(), V()]))(), me = ++job, p0 = cam.pos.clone(), a0 = cam.at.clone();
  // a narrow view stands further back, so both stay whole in it: all the way where both are in the picture, a little where one is
  const near = /^(hit|see|hero)/.test(String(name)), back = up ? (name === 'upright' ? 1 : /^tour/.test(String(name)) ? 0.8 : near ? 1.2 : name === 'won' ? 1.15 : 1.5) : view.aspect < 1.25 ? (near ? 1.07 : 1.14) : 1;
  p1.sub(a1).multiplyScalar(back).add(a1);
  cam.idleTo = idle;
  if (calm.matches) ms = 0;
  return tween(ms, (t) => { if (me !== job) return; cam.pos.lerpVectors(p0, p1, t); cam.at.lerpVectors(a0, a1, t); }, curve);
}
export function shake(k = 0.5) { if (!calm.matches) cam.shake = Math.min(1.2, Math.max(cam.shake, k)); }
/** A push along a blow's line that springs back. */
export function kick(side, k = 0.3) { if (!calm.matches) cam.kick.copy(dirTo(foe(side))).multiplyScalar(k); }

onFrame((dt, t) => {
  cam.idle += (cam.idleTo - cam.idle) * Math.min(1, dt * 2);
  const k = calm.matches ? 0 : cam.idle, off = cam.pos.clone().sub(cam.at), q = Math.sin(t * 0.16) * 0.17 * k;
  off.applyAxisAngle(V(0, 1, 0), q); off.y += Math.sin(t * 0.23 + 1) * 0.22 * k;
  camera.position.copy(cam.at).add(off).add(cam.kick);
  if (cam.shake > 0.004) { const s = cam.shake * cam.shake * 0.34; camera.position.x += Math.sin(t * 91) * s; camera.position.y += Math.sin(t * 77 + 2) * s; cam.shake *= Math.pow(0.012, dt); } else cam.shake = 0;
  cam.kick.multiplyScalar(Math.pow(0.0008, dt));
  camera.lookAt(cam.at); camera.updateMatrixWorld();
  for (const s of Object.values(sides)) {
    if (!s.m) continue;
    if (s.out && !s.down) s.m.tick(t + s.phase, s.a);
    const c = s.m.u.uTint.value; if (s.tint) c.set(s.tint).multiplyScalar(0.34 + Math.sin(t * 4.6) * 0.14); else c.setRGB(0, 0, 0);
    if (s.shield.visible && s.down) { s.shield.visible = false; s.guard = false; }
    if (s.shield.visible) { const u = s.shield.material.uniforms; u.uT.value = t; u.uHit.value *= Math.pow(0.01, dt); s.shield.rotation.y = t * 0.25; }
    s.blob.position.set(s.pose.position.x, 0.012, s.pose.position.z); s.blob.material.opacity = s.out ? 0.85 * Math.max(0, 1 - s.pose.position.y * 0.55) * (1 - Math.min(1, s.m.hover) * 0.4) * (1 - s.m.u.uGone.value) : 0;
  }
});

// ---------------------------------------------------------------- what fighters do
const ms = (/** @type {number} */ n) => (calm.matches ? 1 : n);
export const tint = (side, color) => { sides[side].tint = color; };
export function flash(side, color = '#ffffff', k = 1, n = 220) { const u = sides[side].m?.u.uFlash.value, c = new THREE.Color(color); if (!u) return Promise.resolve(); return tween(n, (t) => u.copy(c).multiplyScalar(k * (1 - t)), ease.out); }
/** Light thrown from a point in a colour. */
export function light(at, color, power = 40) { spark.position.copy(at); spark.color.set(color); spark.intensity = power * (touch ? 0.6 : 1); }
/** Move one of a model's own signals (`charge`, `strike`, `hurt`) to a value. */
export function signal(side, name, to, n, e = ease.out) { const a = sides[side].a, from = a[name]; return tween(ms(n), (t) => { a[name] = from + (to - from) * t; }, e); }

/** The printed card is thrown in and stands up over its place. Light opens cracks in it, it breaks, and its fighter comes out of the
 * pieces: a shape of pure colour for a tenth of a second, larger than life, then itself. */
export async function enter(side, { onOpen, from: hand = null } = {}) {
  const s = sides[side], c = s.card, k = c.u, home = AT[side].clone().add(V(0, 1.45, 0)), from = hand ?? (side === 'player' ? V(-7.5, 3.4, 9) : V(9, 4.2, 1)), u = s.m.u, hue = new THREE.Color(s.who.energy), pale = hue.clone().lerp(new THREE.Color('#ffffff'), 0.75), still = calm.matches;
  ringColor(side, s.who.energy); k.uCrack.value = k.uApart.value = 0; k.uHue.value.copy(hue);
  c.visible = c.castShadow = true; c.material.opacity = 1; c.material.color.setScalar(1); c.scale.setScalar(0.2);
  await tween(ms(400), (t) => { c.position.lerpVectors(from, home, t); c.position.y += Math.sin(t * Math.PI) * 1.5; c.rotation.set((1 - t) * 1.2, YAW[side] * 0.5 + (1 - t) * Math.PI * 5, (1 - t) * 0.8); c.scale.setScalar(0.2 + t * 1.15); }, ease.out);
  // held a beat: it shakes harder as the cracks run out to its corners, and draws in before it goes
  if (!still) {
    light(home, s.who.energy, 14);
    await tween(ms(420), (t) => { const q = Math.floor(t * 14); k.uCrack.value = t; c.position.x = home.x + Math.sin(q * 2.4) * 0.05 * t; c.position.y = home.y + Math.cos(q * 3.1) * 0.03 * t; c.rotation.y = YAW[side] * 0.5 + Math.sin(q * 1.9) * 0.07 * t; c.scale.setScalar(1.35 + t * 0.1); }, ease.linear);
    await tween(ms(70), (t) => c.scale.setScalar(1.45 - t * 0.2), ease.out);
  }
  s.out = true; u.uGone.value = 0; s.m.root.visible = true; c.castShadow = false; onOpen?.(); light(home, s.who.energy, 34); signal(side, 'charge', 0.5, 200);
  if (still) tween(ms(200), (t) => { c.material.opacity = 1 - t; }).then(() => { c.visible = false; });
  else { c.scale.setScalar(1.35); tween(ms(720), (t) => { k.uApart.value = Math.max(0.001, t); }, ease.linear).then(() => { c.visible = false; k.uApart.value = k.uCrack.value = 0; }); }
  await tween(ms(420), (t) => {
    const b = ease.back(Math.min(1, t * 1.5)); if (still) return;
    // white, then its own colour, then itself
    if (t < 0.14) u.uFlash.value.copy(pale); else u.uFlash.value.copy(pale).lerp(hue, Math.min(1, (t - 0.14) * 6)).multiplyScalar(Math.max(0, 1 - Math.max(0, t - 0.3) / 0.42));
    s.pose.scale.set(0.5 + b * 0.57 - t * 0.07, 0.42 + b * 0.67 - t * 0.09, 0.5 + b * 0.57 - t * 0.07); s.pose.position.y = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.75;
  }, ease.linear);
  u.uFlash.value.setRGB(0, 0, 0); s.pose.scale.setScalar(1); s.pose.position.set(0, 0, 0); signal(side, 'charge', 0, 420, ease.inOut);
}
/** On its place already, with no entrance: a battle taken up again, or shown again. */
export function place(side) { const s = sides[side]; s.out = true; s.m.root.visible = true; ringColor(side, s.who.energy); }
/** Back into its card, and away. */
export async function recall(side, { to: hand = null } = {}) {
  const s = sides[side], c = s.card; if (!s.out) return;
  flash(side, '#ffffff', 1.6, 260);
  await tween(ms(200), (t) => { s.pose.scale.set(1 - t * 0.95, 1 + t * 0.25, 1 - t * 0.95); s.pose.position.y = t * 0.4; }, ease.in);
  s.out = false; s.m.root.visible = false; s.pose.scale.setScalar(1); s.pose.position.set(0, 0, 0);
  const home = AT[side].clone().add(V(0, 1.4, 0)), to = hand ?? (side === 'player' ? V(-8, 4.5, 9.5) : V(10, 5, -1));
  c.u.uCrack.value = c.u.uApart.value = 0; c.material.opacity = 1; c.visible = true; c.material.color.setScalar(1); c.scale.setScalar(0.8);
  tween(ms(300), (t) => { c.position.lerpVectors(home, to, t); c.rotation.set(0, YAW[side] + t * Math.PI * 3, t); c.scale.setScalar(0.8 - t * 0.6); }, ease.in).then(() => { c.visible = false; });
}
/** Gather: crouch back from the foe while the parts wind up. */
export function windup(side, n = 320) {
  const s = sides[side], d = dirTo(side); signal(side, 'charge', 1, n);
  return tween(ms(n), (t) => { s.pose.position.copy(d).multiplyScalar(-0.34 * t); s.pose.scale.set(1 + t * 0.06, 1 - t * 0.09, 1 + t * 0.06); s.pose.position.x += Math.sin(t * 60) * 0.012 * t; }, ease.out);
}
/** Let go: snap forward, then settle home. */
export function release(side, reach = 0.55) {
  const s = sides[side], d = dirTo(side); s.a.charge = 0;
  tween(ms(90), (t) => { s.a.strike = t; s.pose.position.copy(d).multiplyScalar(-0.34 + (0.34 + reach) * t); s.pose.scale.set(1 - t * 0.05, 1 + t * 0.07, 1 - t * 0.05); }, ease.out)
    .then(() => tween(ms(380), (t) => { s.a.strike = 1 - t; s.pose.position.copy(d).multiplyScalar(reach * (1 - t)); s.pose.scale.set(1 - (1 - t) * 0.05, 1 + (1 - t) * 0.07, 1 - (1 - t) * 0.05); }, ease.inOut));
}
/** Charge across the court. Resolves at contact and goes home by itself. `trail(p)` is called along the way. */
export async function dash(side, { miss = false, trail } = {}) {
  const s = sides[side], d = dirTo(side), far = AT[side].distanceTo(AT[foe(side)]) - (miss ? -0.6 : 1.7); s.a.charge = 0; s.a.go = 1.6;
  await tween(ms(210), (t) => { s.a.strike = t; s.pose.position.copy(d).multiplyScalar(-0.34 + (far + 0.34) * t); s.pose.position.y = Math.sin(t * Math.PI) * 0.42; s.pose.scale.set(1 - 0.05 * t, 1 + 0.06 * t, 1 + 0.1 * t); trail?.(anchor(side, 0.5)); }, ease.in);
  wait(90).then(() => { s.a.go = -0.6; tween(ms(420), (t) => { s.a.strike = 1 - t; s.pose.position.copy(d).multiplyScalar(far * (1 - t)); s.pose.position.y = Math.sin(t * Math.PI) * 1.1; s.pose.scale.setScalar(1); }, ease.inOut).then(() => { s.a.go = 0; }); });
}
/** Take a blow: white, thrown back, rattled, and home again. */
export function struck(side, hard = 0.4) {
  const s = sides[side], d = dirTo(side), k = 0.45 + hard * 1.1; flash(side, '#ffffff', 0.95, 110 + hard * 120); if (s.guard) s.shield.material.uniforms.uHit.value = 1;
  s.a.hurt = 1; signal(side, 'hurt', 0, 420, ease.inOut);
  return tween(ms(400 + hard * 260), (t) => { const b = Math.sin(Math.min(1, t * 3.2) * Math.PI / 2) * (1 - t) ** 1.4; s.pose.position.copy(d).multiplyScalar(-0.95 * k * b); s.pose.position.y = Math.sin(Math.min(1, t * 2.4) * Math.PI) * 0.28 * k; s.pose.position.x += Math.sin(t * 52) * 0.06 * k * (1 - t); s.pose.rotation.set(-0.42 * k * b, 0, Math.sin(t * 34) * 0.05 * (1 - t)); s.pose.scale.set(1 + b * 0.12 * k, 1 - b * 0.16 * k, 1 + b * 0.05); }, ease.linear).then(() => { s.pose.rotation.set(0, 0, 0); s.pose.scale.setScalar(1); });
}
/** Out of the way and back. */
export function dodge(side) { const s = sides[side], d = dirTo(side), l = V(-d.z, 0, d.x).multiplyScalar(side === 'player' ? -1 : 1); return tween(ms(520), (t) => { const k = Math.sin(t * Math.PI); s.pose.position.copy(l).multiplyScalar(1.35 * k); s.pose.position.y = k * 0.5; s.pose.rotation.z = (side === 'player' ? 1 : -1) * 0.25 * k; }, ease.linear); }
/** Down: it staggers, tips, and burns away in its own colour. */
export async function faint(side) {
  const s = sides[side], d = dirTo(side); s.tint = null; flash(side, '#ffffff', 1, 240);
  await tween(ms(380), (t) => { s.a.hurt = t; s.pose.rotation.set(-0.55 * t, 0, Math.sin(t * 26) * 0.05); s.pose.position.copy(d).multiplyScalar(-0.35 * t); }, ease.in);
  s.down = true; const u = s.m.u.uGone;
  await tween(ms(620), (t) => { u.value = t; s.pose.position.y = -t * 0.12; }, ease.linear);
  s.out = false; s.m.root.visible = false; u.value = 0; s.pose.rotation.set(0, 0, 0); s.pose.position.set(0, 0, 0); s.a.hurt = 0;
}
export function guard(side, on, color = '#8fd0ff') { const s = sides[side]; if (s.guard === on) return; s.guard = on; s.shield.visible = true; const u = s.shield.material.uniforms; u.uC.value.set(color); tween(ms(240), (t) => { u.uOn.value = on ? t : 1 - t; }, ease.out).then(() => { if (!s.guard) s.shield.visible = false; }); }
/** A leap (up) or a slump (down). */
export function bob(side, up = true) { const s = sides[side]; return tween(ms(up ? 420 : 480), (t) => { const k = Math.sin(t * Math.PI); if (up) { s.pose.position.y = k * 0.62; s.pose.scale.set(1 - k * 0.05, 1 + k * 0.09, 1 - k * 0.05); } else { s.pose.scale.set(1 + k * 0.09, 1 - k * 0.17, 1 + k * 0.09); s.pose.rotation.x = k * 0.12; } }, ease.linear).then(() => { s.pose.rotation.set(0, 0, 0); s.pose.scale.setScalar(1); s.pose.position.y = 0; }); }
/** Won, with nobody left to face: it turns to the camera and leaps, over and over, until the next battle. */
export async function dance(side, going) { const s = sides[side], o = s.turn.rotation, from = o.y; tween(ms(520), (t) => { if (going()) o.y = from + ((side === 'player' ? 0.51 : -0.4) - from) * t; }, ease.inOut); while (going() && s.out && !calm.matches) { signal(side, 'charge', 0.6, 160).then(() => signal(side, 'charge', 0, 200)); await bob(side, true); await wait(180); } }
