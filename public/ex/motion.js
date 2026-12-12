// One motion module, one rAF loop (SPEC 7). Only what nobody waits on moves here: the grounds' clock, the lens's world
// and the hand's print while it draws at its full rate. Whatever a person triggers lands its end state on the next paint
// (Kevin, 12-10: "make every single operation, frontend interaction/transition/animation, battle operation, etc 100x
// faster"): there are no springs and no timelines, so nothing eases toward the state an input asked for.
//   Motion.add(fn)   fn(dt, now) runs every frame while it returns true
//   Motion.RM        reduced motion (the media query, or ?reduced)
//   Motion.idle(fn)  fn(deadline) runs in the page's next idle period: the one scheduler for work done ahead of input or
//                    left over after it. Where requestIdleCallback is missing (WebKit, iOS Safari) it runs in a task right
//                    after a painted frame, with a 6 ms budget, once the page has had no scroll, wheel or touch move for
//                    100 ms (or its timeout has passed): run after every frame, the warm queue and the sheets' prebuild
//                    took a slice of each frame of a scroll (review 2, 12-11: WebKit scroll 180 to 265 ms, a third fewer
//                    frames). A tap or a key is no scroll, so the work an input queues (the next pack's well cards, the
//                    lens's info back) still lands on the frame after its own.
(function (root) {
  'use strict';
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tickers = new Set();
  let raf = 0, last = 0;
  const M = {
    get RM() { return reduce.matches || q.has('reduced'); },
    frames: [],   // frame intervals, recorded only while M.recording is true
    recording: false,
    add(fn) { tickers.add(fn); kick(); return () => tickers.delete(fn); },
    remove(fn) { tickers.delete(fn); },
    kick,
    idle(fn, timeout = 1000) {
      if (globalThis.requestIdleCallback) return requestIdleCallback(fn, { timeout });
      const due = performance.now() + timeout;
      const run = () => {
        const t = performance.now(), late = t >= due;
        if (!late && t - moved < QUIET) { setTimeout(run, QUIET - (t - moved)); return; }
        fn({ didTimeout: late, timeRemaining: () => Math.max(0, 6 - (performance.now() - t)) });
      };
      requestAnimationFrame(() => setTimeout(run, 0));
    },
  };
  // the last scroll, wheel or touch move: the fallback idle waits QUIET ms past it
  const QUIET = 100;
  let moved = -Infinity;
  if (!globalThis.requestIdleCallback) for (const k of ['scroll', 'wheel', 'touchmove']) addEventListener(k, () => { moved = performance.now(); }, { capture: true, passive: true });
  function frame(now) {
    raf = 0;
    const real = last ? (now - last) / 1000 : 1 / 60;
    if (M.recording && last) M.frames.push(now - last);
    last = now;
    const dt = Math.min(real, 0.05);
    for (const fn of [...tickers]) {
      let more = false;
      try { more = fn(dt, now); } catch (e) { console.error(e); }
      if (!more) tickers.delete(fn);
    }
    if (tickers.size) { if (!raf) raf = requestAnimationFrame(frame); }
    else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  Object.assign(M, { clamp, smooth });
  root.Motion = M;
})(globalThis);
