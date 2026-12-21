// The duel's one WebGL context: renderer, scene, camera, lights and the picture's finish. Everything else (`world.js`,
// `actors.js`, `fx.js`) adds to this scene and asks `onFrame` for its time. On a mouse the picture is drawn at half
// float with 4x multisampling, a glow on what is hotter than white, and a grade; on a touch screen it goes straight to
// the page with the browser's own multisampling, because those buffers cost a phone more memory than they are worth.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { rate } from './clock.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** @param {string} s @returns {any} */
const $ = (s) => document.querySelector(s);
export const stage = $('.stage');
export const touch = matchMedia('(pointer: coarse)').matches;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** The end every shader of ours needs, so it is graded the same with and without the composer. */
export const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }`;

export const renderer = new THREE.WebGLRenderer({ canvas: $('.gl'), antialias: touch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.6 : 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;

export const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#bcd6ea', 26, 90);
export const camera = new THREE.PerspectiveCamera(34, 1.6, 0.1, 400);

// ---------------------------------------------------------------- lights
export const hemi = new THREE.HemisphereLight('#dfeaff', '#6b6250', 1);
export const sun = new THREE.DirectionalLight('#fff1dc', 3);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 5;
/** The light a blow throws on the ground and on whoever takes it. */
export const spark = new THREE.PointLight('#ffffff', 0, 12, 1.5);
scene.add(hemi, sun, sun.target, spark);

// ---------------------------------------------------------------- the finish
/** @type {any} */ let composer = null;
/** @type {any} */ let bloom = null;
/** @type {any} */ let finish = null;
if (!touch) {
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.55, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  // after the tone map: the picture torn outward from a blow, darker corners, a little contrast
  finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uAt: { value: new THREE.Vector2(0.5, 0.5) }, uAmt: { value: 0 }, uVig: { value: 0.22 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uAt; uniform float uAmt, uVig; varying vec2 vUv;
      void main(){
        vec3 c;
        if (uAmt > .01) {
          vec2 d = vUv - uAt; float L = smoothstep(.06, .9, length(d)); c = vec3(0.);
          for (int i = 0; i < 8; i++) { float k = 1. - uAmt*L*.15*float(i)/7., s = uAmt*L*.016;
            c += vec3(texture2D(tDiffuse, uAt + d*(k + s)).r, texture2D(tDiffuse, uAt + d*k).g, texture2D(tDiffuse, uAt + d*(k - s)).b); }
          c /= 8.;
        } else c = texture2D(tDiffuse, vUv).rgb;
        c = mix(c, c*c*(3. - 2.*c), .18);
        vec2 q = vUv - .5; c *= 1. - uVig*smoothstep(.25, .95, dot(q, q)*2.2);
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  composer.addPass(finish);
}
/** How bright something must be to glow, and how much it does: a night glows, a noon barely. */
export function glow(strength, threshold) { if (bloom) { bloom.strength = strength; bloom.threshold = threshold; } }
/** Tear the picture outward from a point in the world for a moment. */
export function tear(at, amount) {
  if (!finish || calm.matches) return;
  const p = at.clone().project(camera);
  finish.uniforms.uAt.value.set((p.x + 1) / 2, (p.y + 1) / 2);
  finish.uniforms.uAmt.value = Math.max(finish.uniforms.uAmt.value, amount);
}

// ---------------------------------------------------------------- frames
const hooks = new Set();
/** Run on every drawn frame with the scene time passed (0 in a hit-stop) and the scene clock, both in seconds. */
export function onFrame(/** @type {(dt: number, t: number) => void} */ fn) { hooks.add(fn); }
let now = 0, wall = 0, visible = true;
export const time = () => now;
function frame(/** @type {number} */ ts) {
  const real = wall ? Math.min(64, ts - wall) / 1000 : 0.016;
  wall = ts;
  const dt = real * rate();
  now += dt;
  for (const fn of hooks) fn(dt, now);
  spark.intensity *= Math.pow(0.002, dt);
  if (finish?.uniforms.uAmt.value) { const u = finish.uniforms.uAmt; u.value *= Math.pow(0.0012, real); if (u.value < 0.01) u.value = 0; }
  draw();
}
export function draw() { if (composer) composer.render(); else renderer.render(scene, camera); }

/** Build the programs something needs without holding a frame. They are built for the buffer the picture is really drawn into: a
 * program for the page itself is another program, and the right one would still be built at the first blow. */
export function compile(/** @type {any} */ o) {
  const was = renderer.getRenderTarget(); if (composer) renderer.setRenderTarget(composer.renderTarget1);
  const p = renderer.compileAsync(o, camera, o === scene ? undefined : scene); renderer.setRenderTarget(was);
  return p.catch(() => {});
}

/** The part of the stage the HUD leaves free, in pixels from each edge; the view is centred in it. */
export const free = { top: 0, right: 0, bottom: 0, left: 0 };
export const view = { w: 1, h: 1, aspect: 1.6 };
/** Point the camera's view at the free part. Cheap: it touches no buffer, so the insets can move while a turn starts. */
export function aimView() {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
  const fw = Math.max(1, w - free.left - free.right), fh = Math.max(1, h - free.top - free.bottom);
  Object.assign(view, { w, h, aspect: fw / fh });
  // the shots are framed for the free part; the picture goes on under the HUD around it
  const tan = Math.tan(THREE.MathUtils.degToRad(17)) * Math.max(1, 1.62 / (fw / fh));
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tan * (h / fh)));
  camera.aspect = w / h;
  const dx = (free.right - free.left) / 2, dy = (free.bottom - free.top) / 2;
  camera.setViewOffset(w, h, dx, dy, w, h);
  camera.updateProjectionMatrix();
}
export function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  composer?.setSize(w, h);
  aimView();
}
new ResizeObserver(resize).observe(stage);
// drawn only while it is on screen and the tab is in front
const run = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
export function begin() {
  resize();
  new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); wall = 0; run(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { wall = 0; run(); });
  run();
}
/** Where a point in the world is on the stage, in pixels. */
export function toScreen(p) {
  const q = p.clone().project(camera);
  return { x: ((q.x + 1) / 2) * view.w, y: ((1 - q.y) / 2) * view.h };
}
