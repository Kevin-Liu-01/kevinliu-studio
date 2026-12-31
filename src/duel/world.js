// Where the duel happens: one place for each discipline (`places/`) and the card table (`places/Mat.js`), built with no picture
// files from the kit in `land.js`. The rival's lead picks the place. One stands at a time.
import * as THREE from 'three';
import { scene, renderer, camera, hemi, sun, glow, onFrame, calm } from './gfx.js';
import { skyU, sky, gU, floorMat, slab, windU, grass, land, groundGeo, mood, air, strike, show, cheerU } from './land.js';

import { dressed } from './crowd.js';
export { AT, ringColor, gust, crowd } from './land.js';
/** A blow, a landing or a footfall on the ground at a point: the place answers in its own way (ripples, sand, keys, light). `k` is how hard, 0 to 1. */
export function hit(/** @type {any} */ at, k = 0.5) { strike(at, k); here_?.hit?.(at, k); }
/** Start the place's own slow event now; by itself it comes every 25 to 45 seconds. */
export function event() { if (!calm.matches && show.u.value < 0) here_?.event?.(); }
const PLACES = /** @type {Record<string, () => Promise<any>>} */ (import.meta.glob('./places/*.js'));

// ---------------------------------------------------------------- go somewhere
let here_ = /** @type {any} */ (null), group = /** @type {any} */ (null), ticks = /** @type {any[]} */ ([]);
const pmrem = new THREE.PMREMGenerator(renderer);
/** @type {any} */ let envRT = null;
function drop(o) { o.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { x.map?.dispose(); x.emissiveMap?.dispose(); x.dispose(); } m.dispose?.(); }); }

const load = (/** @type {string} */ d) => PLACES[`./places/${d}.js`]?.();
/** Ask for a place's file ahead of going there. */
export const ahead = (/** @type {string} */ d) => { load(d)?.catch(() => {}); };
/** Build the place a discipline stands for. Returns its name. */
export async function travel(discipline) {
  await dressed.catch(() => {}); // a stand without its people is still a stand
  const p = (await (load(discipline) ?? load('Game'))?.catch((e) => { console.error(`place ${discipline}`, e); return load(discipline === 'Game' ? 'Interface' : 'Game'); }))?.default;
  if (here_ === p) return p.name;
  here_ = p;
  if (group) { scene.remove(group); drop(group); }
  group = new THREE.Group(); ticks = []; scene.add(group);
  Object.assign(land, { hills: 1, rough: 1, near: 9, sink: 0, ...p.land });
  // light
  const S = p.sky;
  skyU.uTop.value.set(S.top); skyU.uMid.value.set(S.mid); skyU.uLow.value.set(S.low); skyU.uCloud.value = S.cloud; skyU.uCloudC.value.set(S.cloudC ?? '#fff'); skyU.uCloudS.value.set(S.cloudS ?? '#aaa'); skyU.uStars.value = S.stars ?? 0; skyU.uAurora.value = S.aurora ?? 0; skyU.uMoon.value = S.moon ?? 0;
  // the sun in the sky is where the camera can see it; the light comes from the front, so faces are lit
  skyU.uSun.value.set(...(p.sun.sky ?? [-0.45, 0.34, -0.82])).normalize(); skyU.uSunC.value.set(p.sun.c);
  sun.color.set(p.sun.c); sun.intensity = p.sun.k; sun.position.set(...p.sun.at).multiplyScalar(1.6);
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2];
  scene.fog = new THREE.Fog(p.fog[0], p.fog[1], p.fog[2]); renderer.toneMappingExposure = p.exp; glow(p.glow[0], p.glow[1]);
  // the ground: the land round about where a place has some, the floor with its own outline, what is in the air
  const G = p.ground, reach = p.reach ?? 9; Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach }); sun.shadow.camera.updateProjectionMatrix();
  if (p.terrain) { const m = new THREE.Mesh(groundGeo(), floorMat({ court: 0, ...G, ...p.terrain }, p.key)); m.position.y = p.terrain.y ?? 0; m.receiveShadow = true; group.add(m); }
  if (p.court) { const m = new THREE.Mesh(slab(p.court.pts), floorMat({ ...G, ...p.court }, p.key)); m.receiveShadow = true; group.add(m); }
  if (p.grass) group.add(grass({ ...p.grass }));
  if (p.air) group.add(air(p.air));
  show.u.value = -1; next = t + 14 + Math.random() * 14;
  p.build((...o) => group.add(...o.flat()), (f) => ticks.push(f));
  // the sky lights the fighters too
  const s2 = new THREE.Scene(), dome = sky.clone(); s2.add(dome);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(200, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: G.b })); gd.position.y = -4; s2.add(gd);
  envRT?.dispose(); envRT = pmrem.fromScene(s2, 0.02, 0.1, 400); scene.environment = envRT.texture; scene.environmentIntensity = p.env; gd.geometry.dispose(); gd.material.dispose();
  for (const f of ticks) f(t, 0);
  return p.name;
}
/** The place that stands now: its own `shots`, `stand` and `sync`, where it has them. */
export const here = () => here_;
// a place keeps its own time: it stops in a hit-stop with everything else, but a battle played at three times the speed, or
// hurried, does not send its trains and boats racing; when motion is reduced its air stands still
let was = 0, t = 0, next = 20;
onFrame((dt) => {
  const now = performance.now(), d = Math.min(dt, Math.min(64, now - was) / 1000), still = calm.matches; was = now; if (!still) t += d;
  gU.uNow.value += dt; gU.uTime.value = t; gU.uH.value = renderer.domElement.height; skyU.uTime.value = t; windU.uTime.value = t; sky.position.copy(camera.position);
  const w = windU.uPush.value; if (w.w > 0.01) { w.z += dt; w.w *= Math.pow(0.12, dt); } else w.w = 0;
  mood.cheer *= Math.pow(0.35, dt); mood.swell += (Math.min(1, mood.cheer) - mood.swell) * Math.min(1, dt * (mood.cheer > mood.swell ? 2.2 : 0.7)); cheerU.value = Math.min(1, mood.cheer) * (still ? 0.2 : 1);
  if (show.u.value >= 0) { show.u.value = (t - show.at) / show.secs; if (show.u.value >= 1) { show.u.value = -1; next = t + 25 + Math.random() * 20; } } else if (t > next) { next = t + 30; event(); }
  for (const f of ticks) f(t, still ? 0 : d);
});
