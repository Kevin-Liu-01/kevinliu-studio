// The duel's one WebGL context: renderer, scene, camera, lights and the picture's finish. Everything else (`world.js`,
// `actors.js`, `fx.js`) adds to this scene and asks `onFrame` for its time. On a mouse the picture is drawn in
// float with 4x multisampling, a glow on what is hotter than white, and a grade; on a touch screen it goes straight to
// the page with the browser's own multisampling, because those buffers cost a phone more memory than they are worth.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { rate } from './clock.js';
import { pacer } from './pace.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** @param {string} s @returns {any} */
const $ = (s) => document.querySelector(s);
export const stage = $('.stage');
export const touch = matchMedia('(pointer: coarse)').matches;
const still = matchMedia('(prefers-reduced-motion: reduce)');
/** Motion is held back when the system asks for less of it, and while the header's Pause is pressed. */
export const calm = { get matches() { return still.matches || document.documentElement.hasAttribute('data-paused'); } };
/** The end every shader of ours needs, so it is graded the same with and without the finish. */
export const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }`;

/** The same noise read out of a small picture: one look instead of four hashes and three mixes, for what fills the screen and asks for it
 * twenty times a pixel. A program that uses it takes `uNz: noiseU`. It repeats after 256, further than any floor goes. */
export const NOISE_READ = `uniform sampler2D uNz;\n${NOISE.replace(/float vn\(vec2 p\)\{[^}]*\}/, 'float vn(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3. - 2.*f); return textureLod(uNz, (i + f + .5)*.00390625, 0.).r; }')}`;
export const noiseU = { value: /** @type {any} */ (null) };
{
  const n = 256, d = new Uint16Array(n * n), fr = (/** @type {number} */ x) => x - Math.floor(x);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = fr(x * 123.34), b = fr(y * 456.21); const k = a * (a + 45.32) + b * (b + 45.32); a += k; b += k; d[y * n + x] = THREE.DataUtils.toHalfFloat(fr(a * b)); }
  const t = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; noiseU.value = t;
}

// asking each program whether it built waits until it has: only the dev server does
export const renderer = new THREE.WebGLRenderer({ canvas: $('.gl'), antialias: touch, powerPreference: 'high-performance' });
// pictures are let go of once they are on the chip (once.js), so a context that comes back finds the battle in the address
renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());
renderer.debug.checkShaderErrors = Boolean(import.meta.env.DEV);
// how sharp the picture is drawn: the screen's own up to a cap, and less when this machine can't keep up (pace.js)
const pace = pacer({ cap: Math.min(devicePixelRatio || 1, touch ? 1.6 : 1.75) });
renderer.setPixelRatio(pace.sharp);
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
// The scene is drawn once, multisampled, into a float buffer; its glow is made from that at a fraction of the size; and one last
// shader puts both on the page, toned and graded. (three's own chain writes the whole picture four times over, each time
// multisampled: at a Retina size that alone was more than the scene.)
/** @type {any} */ let finish = null;
if (!touch) {
  const buf = new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, samples: 4 }), pass = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.5, 0.55, 1.0), quad = new FullScreenQuad(), black = new THREE.Color(0), wasC = new THREE.Color();
  const flat = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  // what is hotter than the threshold, from four places in every texel, so a small light does not flicker as the camera moves
  const bright = new THREE.ShaderMaterial({ uniforms: { t: { value: buf.texture }, uPx: { value: new THREE.Vector2() }, uOver: { value: 1 } }, vertexShader: flat, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 uPx; uniform float uOver; varying vec2 vUv;
      void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec3 c = texture2D(t, vUv + (vec2(float(i & 1), float(i >> 1)) - .5)*uPx).rgb; s += c*smoothstep(uOver, uOver + .01, dot(c, vec3(.299, .587, .114))); } gl_FragColor = vec4(s*.25, 1.); }` });
  // the picture torn outward from a blow, the glow added, then the tone map, darker corners, a little contrast
  const last = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: flat,
    uniforms: { t: { value: buf.texture }, uGlow: { value: pass.renderTargetsHorizontal[0]?.texture }, uAt: { value: new THREE.Vector2(0.5, 0.5) }, uAmt: { value: 0 }, uVig: { value: 0.22 } },
    fragmentShader: `uniform sampler2D t, uGlow; uniform vec2 uAt; uniform float uAmt, uVig; varying vec2 vUv;
      void main(){
        vec3 c;
        if (uAmt > .01) {
          vec2 d = vUv - uAt; float L = smoothstep(.06, .9, length(d)); c = vec3(0.);
          for (int i = 0; i < 8; i++) { float k = 1. - uAmt*L*.15*float(i)/7., s = uAmt*L*.016;
            c += vec3(texture2D(t, uAt + d*(k + s)).r, texture2D(t, uAt + d*k).g, texture2D(t, uAt + d*(k - s)).b); }
          c /= 8.;
        } else c = texture2D(t, vUv).rgb;
        gl_FragColor = vec4(c + texture2D(uGlow, vUv).rgb, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        c = gl_FragColor.rgb; c = mix(c, c*c*(3. - 2.*c), .18);
        vec2 q = vUv - .5; gl_FragColor.rgb = c*(1. - uVig*smoothstep(.25, .95, dot(q, q)*2.2));
      }` });
  const put = (/** @type {any} */ to, /** @type {any} */ m) => { renderer.setRenderTarget(to); quad.material = m; quad.render(renderer); };
  finish = { buf, pass, uniforms: last.uniforms,
    // the glow is as wide on a sharp screen as on a plain one, and costs the same
    size(/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ r) { buf.setSize(Math.round(w * r), Math.round(h * r)); pass.setSize(w, h); bright.uniforms.uPx.value.set(1 / w, 1 / h); },
    draw() {
      renderer.setRenderTarget(buf); renderer.render(scene, camera);
      renderer.getClearColor(wasC); const a = renderer.getClearAlpha(), auto = renderer.autoClear; renderer.autoClear = false; renderer.setClearColor(black, 0);
      bright.uniforms.uOver.value = pass.threshold; put(pass.renderTargetBright, bright); let from = pass.renderTargetBright;
      for (let i = 0; i < pass.nMips; i++) { const m = pass.separableBlurMaterials[i], u = m?.uniforms, h = pass.renderTargetsHorizontal[i], v = pass.renderTargetsVertical[i]; if (!m || !u || !h || !v) break; /** @type {any} */ (u.colorTexture).value = from.texture; /** @type {any} */ (u.direction).value = UnrealBloomPass.BlurDirectionX; put(h, m); /** @type {any} */ (u.colorTexture).value = h.texture; /** @type {any} */ (u.direction).value = UnrealBloomPass.BlurDirectionY; put(v, m); from = v; }
      const c = /** @type {any} */ (pass.compositeMaterial.uniforms); c.bloomStrength.value = pass.strength; c.bloomRadius.value = pass.radius; put(pass.renderTargetsHorizontal[0], pass.compositeMaterial);
      put(null, last); renderer.setClearColor(wasC, a); renderer.autoClear = auto;
    } };
}
/** How bright something must be to glow, and how much it does: a night glows, a noon barely. */
export function glow(strength, threshold) { if (finish) { finish.pass.strength = strength; finish.pass.threshold = threshold; } }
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
  if (!held && !pace.due(ts)) return;
  const gap = wall ? ts - wall : 0, real = wall ? Math.min(64, ts - wall) / 1000 : 0.016;
  wall = ts;
  const dt = real * rate();
  now += dt;
  for (const fn of hooks) fn(dt, now);
  spark.intensity *= Math.pow(0.002, dt);
  if (finish?.uniforms.uAmt.value) { const u = finish.uniforms.uAmt; u.value *= Math.pow(0.0012, real); if (u.value < 0.01) u.value = 0; }
  if (held) { pace.hear(gap); return; }
  draw(); if (gap && pace.took(gap)) resize(); for (const f of onDraw) f();
}
// while a field is built nothing is drawn: the first picture of a new thing builds its programs then and there, one after another,
// where compile() has them built side by side and holds nobody up
let held = true; const onDraw = /** @type {Set<() => void>} */ (new Set());
export function hold(/** @type {boolean} */ on) { held = on; if (!on) pace.settle(); }
/** After `n` more pictures, or a second: a hidden page draws none. */
export const drawn = (n = 2) => /** @type {Promise<void>} */ (new Promise((ok) => { let k = 0; const end = () => { onDraw.delete(f); clearTimeout(t); ok(); }, f = () => { if (++k >= n) end(); }, t = setTimeout(end, 1000 + (held ? 4000 : 0)); onDraw.add(f); }));
/** For the bench: how sharp it is drawn now. */
export const sharpness = () => pace.sharp; export const pacing = () => ({ every: pace.every, beat: pace.beat });
export function draw() { if (finish) finish.draw(); else renderer.render(scene, camera); }

/** Build the programs something needs without holding a frame. They are built for the buffer the picture is really drawn into: a
 * program for the page itself is another program, and the right one would still be built at the first blow. */
export function compile(/** @type {any} */ o) {
  const was = renderer.getRenderTarget(); if (finish) renderer.setRenderTarget(finish.buf);
  const p = renderer.compileAsync(o, camera, o === scene ? undefined : scene); renderer.setRenderTarget(was);
  return p.catch(() => {});
}

/** The part of the stage the HUD leaves free, in pixels from each edge; the view is centred in it. */
export const free = { top: 0, right: 0, bottom: 0, left: 0 };
export const view = { w: 1, h: 1, aspect: 1.6 };
/** Narrower than this, the free part is an upright phone's: the shots there look along the line between the two sides, which takes
 * less width, so the lens stays long and the fighters large (actors.js). */
export const UPRIGHT = 1.1;
/** Point the camera's view at the free part. Cheap: it touches no buffer, so the insets can move while a turn starts. */
export function aimView() {
  const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
  const fw = Math.max(1, w - free.left - free.right), fh = Math.max(1, h - free.top - free.bottom);
  Object.assign(view, { w, h, aspect: fw / fh });
  // the shots are framed for the free part; the picture goes on under the HUD around it
  const tan = Math.tan(THREE.MathUtils.degToRad(17)) * Math.max(1, (view.aspect < UPRIGHT ? 1.07 : 1.62) / view.aspect);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tan * (h / fh)));
  camera.aspect = w / h;
  const dx = (free.right - free.left) / 2, dy = (free.bottom - free.top) / 2;
  camera.setViewOffset(w, h, dx, dy, w, h);
  camera.updateProjectionMatrix();
}
export function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setPixelRatio(pace.sharp); renderer.setSize(w, h, false);
  finish?.size(w, h, pace.sharp);
  aimView();
}
new ResizeObserver(resize).observe(stage);
// drawn only while it is on screen and the tab is in front
const run = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
export function begin() {
  resize();
  new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); wall = 0; pace.settle(); run(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { wall = 0; pace.settle(); run(); });
  run();
}
/** Where a point in the world is on the stage, in pixels. */
export function toScreen(p) {
  const q = p.clone().project(camera);
  return { x: ((q.x + 1) / 2) * view.w, y: ((1 - q.y) / 2) * view.h };
}
