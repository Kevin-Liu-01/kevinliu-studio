// The duel's one clock. Every wait, every Web Animation the stage starts and every effect frame run on scene time, so a
// change of speed (the Speed key, or holding the stage to hurry) reaches what is already playing, and a hit-stop
// freezes all of it at once.

export const T = { speed: 1, hurry: 1, slow: 1, frozen: false };
const anims = new Set();
const waits = new Set();
let last = 0, raf = 0;

/** How fast scene time runs against the wall clock now. */
export const rate = () => (T.frozen ? 0 : T.speed * T.hurry * T.slow);

function tick(now) {
  const dt = last ? Math.min(64, now - last) : 16;
  last = now;
  const r = rate();
  for (const w of waits) {
    w.left -= dt * r;
    if (w.left <= 0) { waits.delete(w); w.done(); }
  }
  raf = waits.size ? requestAnimationFrame(tick) : 0;
  if (!raf) last = 0;
}

/** Wait `ms` of scene time. */
export function wait(ms) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((done) => {
    waits.add({ left: ms, done });
    if (!raf) raf = requestAnimationFrame(tick);
  });
}

/** Start a Web Animation on scene time. Resolves when it ends, or at once if it is cancelled. */
export function play(el, frames, ms, opts = {}) {
  const a = el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,0,0,1)', fill: 'both', ...opts });
  a.playbackRate = rate() || 0.0001;
  if (T.frozen) a.pause();
  anims.add(a);
  const out = a.finished.then(() => true, () => false);
  out.then(() => anims.delete(a));
  return Object.assign(out, { anim: a });
}

/** Keep an animation's end state as the element's own style, and drop the animation. */
export async function settle(p) {
  if (await p) { try { p.anim.commitStyles(); } catch { /* detached */ } p.anim.cancel(); }
}

function retime() {
  const r = rate();
  for (const a of anims) {
    if (r === 0) a.pause();
    else { a.playbackRate = r; if (a.playState === 'paused') a.play(); }
  }
}
export function setSpeed(n) { T.speed = n; retime(); }
export function setHurry(n) { T.hurry = n; retime(); }

let easing = 0;
/** Scene time runs at `k` of itself for `ms` of wall time, unless the visitor is hurrying: a card going down. */
export function slow(/** @type {number} */ k, /** @type {number} */ ms) {
  if (T.hurry > 1) return;
  clearTimeout(easing); T.slow = k; retime();
  easing = setTimeout(() => { T.slow = 1; retime(); }, ms);
}

/** A hit-stop: scene time stands still for `ms` of wall time. */
export function freeze(ms) {
  T.frozen = true; retime();
  return new Promise((r) => setTimeout(() => { T.frozen = false; retime(); r(); }, ms));
}

const tweens = new Set();
let tr = 0, tlast = 0;
function ttick(now) {
  const dt = tlast ? Math.min(64, now - tlast) : 16;
  tlast = now;
  const r = rate();
  for (const t of tweens) {
    t.at = Math.min(t.ms, t.at + dt * r);
    t.step(t.ease(t.at / t.ms));
    if (t.at >= t.ms) { tweens.delete(t); t.done(true); }
  }
  tr = tweens.size ? requestAnimationFrame(ttick) : 0;
  if (!tr) tlast = 0;
}
export const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
  linear: (t) => t,
};
/** Run `step(eased 0..1)` every frame for `ms` of scene time. Resolves when it ends. */
export function tween(ms, step, easing = ease.out) {
  if (ms <= 0) { step(1); return Promise.resolve(true); }
  return new Promise((done) => {
    tweens.add({ ms, at: 0, step, ease: easing, done });
    if (!tr) tr = requestAnimationFrame(ttick);
  });
}
