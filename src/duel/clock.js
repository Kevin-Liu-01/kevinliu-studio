// The duel's one clock. Every wait, every Web Animation the stage starts and every effect frame run on scene time, so a
// change of speed (the Speed key, or holding the stage to hurry) reaches what is already playing, and a hit-stop
// freezes all of it at once.

export const T = { speed: 1, hurry: 1, frozen: false };
const anims = new Set();
const waits = new Set();
let last = 0, raf = 0;

/** How fast scene time runs against the wall clock now. */
export const rate = () => (T.frozen ? 0 : T.speed * T.hurry);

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

/** A hit-stop: scene time stands still for `ms` of wall time. */
export function freeze(ms) {
  T.frozen = true; retime();
  return new Promise((r) => setTimeout(() => { T.frozen = false; retime(); r(); }, ms));
}
