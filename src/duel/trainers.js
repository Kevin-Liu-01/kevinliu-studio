// The two trainers: the site's own eight characters (public/battle/media/trainers, a 4 by 4 sheet of poses each), standing
// behind their fighters as flat figures that turn to the camera, pixel for pixel. Yours is seen from behind and turns round only when the
// battle is over; the rival faces you. They throw the cards in, call the moves, wince, and speak.
import * as THREE from 'three';
import { scene, camera, onFrame, V, calm, toScreen, compile } from './gfx.js';
import { tween, ease, wait } from './clock.js';
import { ROSTER } from './cast.js';

/** @type {any[]} */
export { ROSTER };
const KEY = 'kevin-liu-studio:duel-trainer', URL_OF = (/** @type {string} */ id) => `/battle/media/trainers/${id}.png`;
const PX = 1 / 47, CELL = [96, 128];
// the sheet, by row: what each pose is called, from the front and from behind
const FRONT = { idle: 0, breath: 1, talk: 2, talk2: 3, command: 4, windup: 5, release: 6, hit: 7, victory: 8, defeat: 9, special: 10, special2: 11, greet: 10 }, REAR = { greet: 10, idle: 12, breath: 12, talk: 12, talk2: 12, command: 13, windup: 14, release: 15, hit: 12, victory: 8, defeat: 9, special: 13, special2: 13 };
// where the thrown card is in the hand, from the foot, in the sheet's pixels
const HAND = { player: [34, 92], rival: [-36, 74] };
/** @type {Record<string, any>} */
// on the line through both fighters, outside the ring and well clear of the fight
export const STAND = { player: V(-6.4, 0, 3.2), rival: V(6.9, 0, -4.6) };

const texs = new Map();
async function sheet(/** @type {string} */ id) {
  if (!texs.has(id)) { const t = await new THREE.TextureLoader().loadAsync(URL_OF(id)); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.repeat.set(1 / 4, 1 / 4); texs.set(id, t); }
  return texs.get(id);
}
const plane = new THREE.PlaneGeometry(CELL[0] * PX, CELL[1] * PX).translate(0, (CELL[1] / 2) * PX, 0);
const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = /** @type {any} */ (c.getContext('2d')), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

/** A figure's surface: lit by the place, never so dark that its face is lost; as a standee it gets a white cut edge. */
function skin() {
  const u = { uCut: { value: 0 }, uFlash: { value: 0 } }, m = new THREE.MeshStandardMaterial({ alphaTest: 0.5, roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCut, uFlash;')
      .replace('#include <map_fragment>', `
        vec4 px = texture2D(map, vMapUv); float edge = 0.;
        if (uCut > .5) { vec2 cell = floor(vMapUv*4.)/4., one = vec2(1./384., 1./512.); for (int i = 0; i < 12; i++) { float a = float(i)*.5236; vec2 q = clamp(vMapUv + vec2(cos(a), sin(a))*one*2.6, cell + one, cell + .25 - one); edge = max(edge, texture2D(map, q).a); } }
        diffuseColor = px.a > .5 ? vec4(px.rgb, 1.) : vec4(vec3(.97), step(.5, edge)); vec3 own = diffuseColor.rgb;`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, own*.95, .62) + uFlash; \n#include <opaque_fragment>');
  };
  return { m, u };
}

/** @type {Record<string, any>} */
export const two = {};
for (const side of ['player', 'rival']) {
  const root = new THREE.Group(), { m, u } = skin(), body = new THREE.Mesh(plane, m), dark = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false }));
  body.castShadow = true; dark.position.y = 0.014; dark.renderOrder = 1;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.13, 48), new THREE.MeshPhysicalMaterial({ color: '#f4f6fa', roughness: 0.12, clearcoat: 1 })); base.position.y = 0.065; base.castShadow = base.receiveShadow = true; base.visible = false;
  root.add(body, dark, base); root.visible = false; scene.add(root);
  two[side] = { side, root, body, dark, base, u, who: null, pose: 'idle', job: 0, talk: 0, phase: side === 'rival' ? 1.3 : 0, off: V() };
}
/** Show a pose's cell, foot on the spot. */
function show(/** @type {any} */ s, /** @type {string} */ name) {
  s.pose = name; if (!s.who) return;
  const i = (s.side === 'player' ? REAR : FRONT)[/** @type {keyof typeof FRONT} */ (name)] ?? 0, t = s.body.material.map, x = i % 4, y = Math.floor(i / 4), a = s.who.anchors[i] ?? [x * 96 + 48, y * 128 + 116];
  t.offset.set(x / 4, 1 - (y + 1) / 4); s.off.set((x * 96 + 48 - a[0]) * PX, ((a[1] - (y + 1) * 128)) * PX, 0);
}

/** Who stands on each side. Yours is the one you chose, or the seed's; the rival is always somebody else. */
export function pair(/** @type {number} */ seed, want = /** @type {string | null} */ (null)) {
  let mine = want; try { mine ??= localStorage.getItem(KEY); } catch { /* private mode */ }
  const p = ROSTER.find((r) => r.id === mine) ?? ROSTER[seed % ROSTER.length], rest = ROSTER.filter((r) => r.id !== p.id); return { player: p, rival: rest[(seed >>> 3) % rest.length] };
}
/** Stand them in their places. */
export const meet = (/** @type {{ player: any, rival: any }} */ { player, rival }) => Promise.all([put('player', player), put('rival', rival)]);
async function put(/** @type {string} */ side, /** @type {any} */ who) {
  const s = two[side], t = (await sheet(who.id)).clone(); t.needsUpdate = true; s.who = who; const m = s.body.material, first = !m.map; m.map?.dispose(); m.map = t; if (first) m.needsUpdate = true;
  s.base.material.color.set(who.accent).lerp(new THREE.Color('#ffffff'), 0.35); show(s, 'idle');
}
/** Change yours, now and from now on. A rival who was the same trainer steps aside for another. */
export async function choose(/** @type {string} */ id) { const w = ROSTER.find((r) => r.id === id); if (!w) return; try { localStorage.setItem(KEY, id); } catch { /* private mode */ } if (two.rival.who?.id === id) await put('rival', two.player.who?.id !== id ? two.player.who : ROSTER.find((r) => r.id !== id)); await put('player', w); }
export const prime = () => compile(two.player.root);

/** Where they stand in this place; `cut` makes them standees for the card table. */
export function stand(/** @type {{ player?: any, rival?: any, cut?: boolean, scale?: number }} */ { player = STAND.player, rival = STAND.rival, cut = false, scale = 1 } = {}) {
  two.player.root.position.copy(player); two.rival.root.position.copy(rival);
  for (const s of [two.player, two.rival]) { s.root.visible = Boolean(s.who); s.u.uCut.value = cut ? 1 : 0; s.base.visible = cut; s.root.scale.setScalar(scale); }
}
export const head = (/** @type {string} */ side) => toScreen(two[side].root.localToWorld(V(0, 2.32, 0)));
/** The hand a card is thrown from. */
export function hand(/** @type {string} */ side) { const s = two[side], [x = 0, y = 0] = HAND[/** @type {'player' | 'rival'} */ (side)], r = V(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize(); return s.root.position.clone().addScaledVector(r, x * PX * s.root.scale.x).add(V(0, y * PX * s.root.scale.x, 0)); }

/** Hold a pose for a while (`ms` 0: until the next one). */
export async function act(/** @type {string} */ side, /** @type {string} */ name, ms = 700) { const s = two[side], me = ++s.job; show(s, name); if (!ms) return; await wait(ms); if (me === s.job) show(s, 'idle'); }
/** Wind up and throw. Resolves when the card leaves the hand. */
export async function toss(/** @type {string} */ side) {
  const s = two[side], me = ++s.job; show(s, 'windup'); if (!calm.matches) tween(170, (t) => { s.body.scale.set(1 + t * 0.03, 1 - t * 0.045, 1); }, ease.out);
  await wait(170); if (me !== s.job) return; show(s, 'release'); if (!calm.matches) tween(220, (t) => { s.body.scale.set(1.03 - t * 0.03, 0.955 + 0.045 * ease.back(t), 1); }, ease.linear); wait(520).then(() => { if (me === s.job) show(s, 'idle'); });
}
/** Two quick hops to somewhere else. */
export function hop(/** @type {string} */ side, /** @type {any} */ to) { const p = two[side].root.position, a = p.clone(); return tween(calm.matches ? 0 : 620, (t) => { p.lerpVectors(a, to, t); p.y = Math.abs(Math.sin(t * Math.PI * 2)) * 0.5; }, ease.linear); }
/** Its fighter is hit hard: it flinches. */
export function wince(/** @type {string} */ side) { act(side, 'hit', 620); const s = two[side]; s.jolt = 1; }
/** Mouth moving while it speaks. */
export function talk(/** @type {string} */ side, ms = 1200) { two[side].talk = ms / 1000; }

onFrame((dt, t) => {
  for (const s of [two.player, two.rival]) {
    if (!s.root.visible) continue;
    const { body } = s; s.root.rotation.y = 0; const p = s.root.position; body.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    s.jolt = (s.jolt ?? 0) * Math.pow(0.004, dt); body.position.copy(s.off).applyAxisAngle(V(0, 1, 0), body.rotation.y); if (!calm.matches) body.position.x += Math.sin(t * 70) * 0.07 * s.jolt;
    if (s.base.visible) body.position.y += 0.1;
    const breath = Math.floor(((t + s.phase) / (s.who.breath ?? 3)) * 2) % 2;
    if (s.talk > 0) { s.talk -= dt; if (s.pose === 'idle' || s.pose === 'breath' || s.pose.startsWith('talk')) show(s, s.talk > 0 ? (Math.floor(t * 7) % 2 ? 'talk' : 'talk2') : 'idle'); }
    else if ((s.pose === 'idle' || s.pose === 'breath') && !calm.matches) { const want = breath ? 'breath' : 'idle'; if (s.pose !== want) show(s, want); if (s.side === 'player') body.scale.y = breath ? 0.99 : 1; }
    else if (s.pose === 'victory' && !calm.matches) body.position.y += Math.abs(Math.sin(t * 5.2)) * 0.16;
  }
});
