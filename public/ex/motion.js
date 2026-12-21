// One motion module, one rAF loop (SPEC 7), and the kit every answer's tail is drawn with (redesign A, 12-11). An input
// commits its state in its own task and the next frame shows it (Kevin, 12-10: "make every single operation, frontend
// interaction/transition/animation, battle operation, etc 100x faster"); what moves after that is a settle: a cosmetic
// tail on transform, opacity or clip-path that starts from the frame on screen, takes at most --t-spring (180 ms) in and
// --t-out (90 ms) out, never gates the next input, and is finished by it.
//   Motion.add(fn)   fn(dt, now) runs every frame while it returns true (the grounds' clock, gesture springs)
//   Motion.RM        reduced motion: the media query, or ?reduced (which also stamps html[data-reduced] for ui.css)
//   Motion.idle(fn)  fn(deadline) in the page's next idle period, the one scheduler for work nobody waits on. Where
//                    requestIdleCallback is missing (WebKit, iOS Safari) it runs in a task right after a painted frame,
//                    with a 6 ms budget, once the page has had no scroll, wheel or touch move for 100 ms (or its timeout
//                    has passed): run after every frame, the warm queue and the sheets' prebuild took a slice of each
//                    frame of a scroll (speed review 2, 12-11). A tap or a key is no scroll, so the work an input queues
//                    still lands on the frame after its own
//   Kit.spring(s, to, dt)   one step of the gesture spring (stiffness 900, damping 60, mass 1) on s = { x, v }; a step
//                           that would cross `to` lands on it with no velocity; dt in seconds, held to 1 to 50 ms.
//                           Returns true while it still moves
//   Kit.tail(el, from, o)   FLIP: el already stands at its new place; it is drawn from `from` (a rect, or a transform
//                           string) back to identity on --spring over --t-spring. A tail already on el finishes first
//   Kit.fade(el, kf, o)     any other settle (keyframes on transform, opacity or clip-path), finished the same way
//   Kit.finish(root)        every finite animation under root (or on it) jumps to its end; ambient loops are exempt
//   Kit.roll(el, value)     a counter: only the digit columns that change move (the old leaves 0.6em up, the new rises)
//   Kit.toast(o)            the one status line above the dock: { id, text | html, action, onAction, ms = 4000 }; the
//                           same id updates in place; a press elsewhere or the timer takes it away; ms 0 keeps it
//   Kit.afterPaint(fn)      fn runs once the next frame has painted (work an input starts but nobody waits on)
// Every duration is read from ui.css's tokens, so reduced motion (every --t-* is 0ms) draws no tail at all.
(function (root) {
  'use strict';
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const doc = document.documentElement;
  if (q.has('reduced')) doc.dataset.reduced = '';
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

  // ---------- the kit ----------
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  // a critically damped spring (zeta 1, omega 51.3 rad/s) sampled into 17 stops: 0.1% from rest at 180 ms, no overshoot
  const SPRING = 'linear(0, 0.1143, 0.3206, 0.5162, 0.6709, 0.7829, 0.86, 0.9112, 0.9444, 0.9656, 0.9789, 0.9871, 0.9922, 0.9953, 0.9972, 0.9983, 1)';
  // the tokens, read once (and again when the preference changes): ui.css sets every --t-* to 0ms under reduced motion
  let T = null;
  const ms = (v, d) => { const s = String(v || '').trim(); if (!s) return d; const n = parseFloat(s); return /ms$/.test(s) ? n : /s$/.test(s) ? n * 1000 : Number.isFinite(n) ? n : d; };
  function tokens() {
    if (T) return T;
    const cs = typeof getComputedStyle === 'function' ? getComputedStyle(doc) : null;
    const get = (k, d) => (cs ? ms(cs.getPropertyValue(k), d) : d);
    T = { spring: get('--t-spring', 180), in: get('--t-in', 140), out: get('--t-out', 90), roll: get('--t-roll', 140), tint: get('--t-tint', 100) };
    if (M.RM) for (const k of Object.keys(T)) T[k] = 0;
    // the press scales (ui.css --press, --press-s, --press-l): not durations, so reduced motion keeps them
    Object.assign(T, { press: get('--press', 0.97), pressS: get('--press-s', 0.98), pressL: get('--press-l', 0.96) });
    return T;
  }
  reduce.addEventListener && reduce.addEventListener('change', () => { T = null; });
  const still = () => M.RM || !doc.animate;

  // the gesture spring: stiffness 900, damping 60, mass 1 (critically damped); a step that would cross the target lands
  // on it with no velocity, so nothing overshoots; dt is held to 1 to 50 ms so a long frame never throws it
  function spring(s, to, dt) {
    const h = clamp(dt, 0.001, 0.05);
    const a = -900 * (s.x - to) - 60 * s.v;
    const v = s.v + a * h, x = s.x + v * h;
    if ((s.x - to) * (x - to) < 0 || (Math.abs(x - to) < 0.0005 && Math.abs(v) < 0.01)) { s.x = to; s.v = 0; return false; }
    s.x = x; s.v = v;
    return true;
  }

  // every tail this kit starts, by element, so a new tail or a press finishes the last one
  const tails = new WeakMap();
  const live = new Set();
  function track(el, a) {
    const prev = tails.get(el);
    if (prev && prev !== a) end(prev);
    tails.set(el, a);
    live.add(a);
    const done = () => { live.delete(a); if (tails.get(el) === a) tails.delete(el); };
    a.addEventListener('finish', done); a.addEventListener('cancel', done);
    return a;
  }
  function end(a) { try { a.finish(); } catch (e) { try { a.cancel(); } catch (x) {} } }
  const rectOf = (r) => (r && 'left' in r ? { x: r.left, y: r.top, w: r.width, h: r.height } : r);
  // tail(el, from, { to, ms, easing, origin, extra }): el stands where it belongs now; from is the rect it was drawn at
  // (or a transform string); `to` is its rect now when the caller knows it (else it is read, one layout)
  function tail(el, from, o = {}) {
    const prev = el && tails.get(el);
    if (prev) end(prev);
    if (!el || !from || still()) return null;
    const dur = o.ms != null ? o.ms : tokens().spring;
    if (!dur) return null;
    let inv = typeof from === 'string' ? from : null;
    if (!inv) {
      const a = rectOf(from), b = rectOf(o.to || el.getBoundingClientRect());
      if (!a || !b || !b.w || !b.h) return null;
      const sx = a.w / b.w, sy = o.uniform === false ? a.h / b.h : sx;
      const dx = a.x - b.x, dy = a.y - b.y;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.002) return null;
      inv = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}${o.uniform === false ? ', ' + sy.toFixed(4) : ''})`;
    }
    const k0 = { transform: inv, transformOrigin: o.origin || '0 0', ...(o.from0 || {}) };
    const k1 = { transform: 'none', transformOrigin: o.origin || '0 0', ...(o.to1 || {}) };
    return track(el, el.animate([k0, k1], { duration: dur, easing: o.easing || SPRING, fill: o.fill || 'none' }));
  }
  // fade(el, keyframes, { ms, easing, token }): a settle of its own (a sheet's arrival, a well's tint)
  function fade(el, kf, o = {}) {
    const prev = el && tails.get(el);
    if (prev) end(prev);
    if (!el || still()) return null;
    const dur = o.ms != null ? o.ms : tokens()[o.token || 'in'];
    if (!dur) return null;
    return track(el, el.animate(kf, { duration: dur, easing: o.easing || EASE, delay: o.delay || 0, fill: o.fill || 'none' }));
  }
  // finish(root): every finite animation on or under root jumps to its end (ambient loops are exempt: an infinite
  // iteration, an id of 'ambient', or a target inside [data-ambient])
  function finite(a) {
    if (a.id === 'ambient') return false;
    const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
    if (t && t.endTime === Infinity) return false;
    const el = a.effect && a.effect.target;
    return !(el && el.closest && el.closest('[data-ambient]'));
  }
  function finish(r) {
    if (!document.getAnimations) { for (const a of [...live]) end(a); return; }
    for (const a of document.getAnimations()) {
      if (a.playState !== 'running' && a.playState !== 'paused') continue;
      const el = a.effect && a.effect.target;
      const host = el && el.nodeType === 1 ? el : el && el.element;
      if (r && r !== document && host && !(r.contains(host) || host.contains(r))) continue;
      if (finite(a)) end(a);
    }
  }
  // mechanism 1: a press never lands on a moving target. In the capture phase, before any handler reads a box, every
  // finite animation on the pressed element, inside it or around it finishes
  addEventListener('pointerdown', (e) => { const t = e.target; if (t && t.nodeType === 1) finish(t); }, true);
  // mechanism 2: a press sets its scale on pointerdown with no transition (ui.css :active); its release returns over --t-out
  // on --ease from that scale, a WAAPI tail since the cards' sheets hold no transition. The Play key presses to
  // --press-l, the small keys (wells, swap rows, the toast's action) to --press-s, the rest to --press
  const PRESSES = [
    ['.play', 'pressL', 'transform'],
    ['button.well, .swaprow, .toast-act', 'pressS', 'scale'],
    ['.dock .key, .seg > button', 'press', 'scale'],
    ['.press, .addbtn', 'press', 'transform'],
  ];
  let pressed = null;
  addEventListener('pointerdown', (e) => {
    const t = e.target;
    pressed = null;
    if (!t || t.nodeType !== 1 || e.button) return;
    for (const [sel, k, prop] of PRESSES) {
      const el = t.closest(sel);
      if (el) { if (!el.disabled && el.getAttribute('aria-disabled') !== 'true') pressed = { el, k, prop }; return; }
    }
  }, true);
  const release = () => {
    const p = pressed;
    pressed = null;
    if (!p || still() || !p.el.isConnected) return;
    const s = tokens()[p.k];
    if (!(s > 0 && s < 1)) return;
    fade(p.el, p.prop === 'scale' ? [{ scale: String(s) }, { scale: '1' }] : [{ transform: `scale(${s})` }, { transform: 'none' }], { token: 'out' });
  };
  addEventListener('pointerup', release, true);
  addEventListener('pointercancel', release, true);

  // roll(el, value): a counter in a box of fixed ch width; each digit is a column, and only the columns whose digit
  // changes move: the old digit leaves 0.6em up and the new rises from 0.6em below over --t-roll (down for a smaller
  // number). A second change starts from the frame on screen; reduced motion swaps
  const rolling = new WeakMap();
  function roll(el, value) {
    if (!el) return;
    const next = String(value);
    const prev = el.dataset.v != null ? el.dataset.v : el.textContent.trim();
    if (prev === next && el.querySelector('.dg')) return;
    el.dataset.v = next;
    const old = [...prev.padStart(next.length, ' ')].slice(-next.length);
    const up = Number(next) >= Number(prev) ? 1 : -1;
    const dur = still() ? 0 : tokens().roll;
    const was = [...el.querySelectorAll(':scope > .dg')];
    const cols = [...next].map((c, i) => {
      const dg = was.length === next.length ? was[i] : document.createElement('span');
      dg.className = 'dg';
      const keep = dg.firstElementChild && dg.firstElementChild.textContent === c && !dg.children[1];
      if (keep) return dg;
      // the column's own moves, kept by the kit: Element.getAnimations() would restyle the page first, and a roll runs
      // after its caller's writes (a lens step's new card: 11 to 14 ms of style in the press on a 2x Chromium)
      for (const a of rolling.get(dg) || []) end(a);
      rolling.delete(dg);
      const nb = document.createElement('b');
      nb.textContent = c;
      const changed = old[i] !== c && dur > 0 && prev !== '';
      if (changed) {
        const ob = document.createElement('b');
        ob.className = 'old';
        ob.textContent = old[i].trim();
        dg.replaceChildren(nb, ob);
        const a = ob.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-0.6 * up}em)`, opacity: 0 }], { duration: dur, easing: EASE, fill: 'forwards' });
        a.onfinish = a.oncancel = () => ob.remove();
        rolling.set(dg, [a, nb.animate([{ transform: `translateY(${0.6 * up}em)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: dur, easing: EASE })]);
      } else dg.replaceChildren(nb);
      return dg;
    });
    if (was.length !== next.length || cols.some((c, i) => c !== was[i])) el.replaceChildren(...cols);
  }

  // toast: one role=status region above the dock (#toast, printed with the dock; made here where a page has none). The
  // same id updates in place; a new id replaces it; it leaves after o.ms (4 s), or at once on a press elsewhere. An
  // error (ms 0) stays until its action or another toast
  let toastEl = null, toastT = 0, toastN = 0;
  const toastRoot = () => {
    if (toastEl && toastEl.isConnected) return toastEl;
    toastEl = document.getElementById('toast');
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'toast'; toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.hidden = true;
      document.body.append(toastEl);
    }
    return toastEl;
  };
  // a page that gives the toast's place to it hears so (kit:toast, detail.on), and marks the one element that steps aside
  // itself: a selector that reads #toast's state from far up the page (body:has(#toast:not([hidden]))) restyled the whole
  // wall the first time a toast showed, 60 to 200 ms on a WebKit phone (speed review 2)
  let toastOn = false;
  const shown = (on) => { if (on === toastOn) return; toastOn = on; document.dispatchEvent(new CustomEvent('kit:toast', { detail: { on } })); };
  function toast({ id = 'toast', text = '', html = null, action = null, actionIcon = null, onAction = null, ms: life = 4000 } = {}) {
    const t = toastRoot();
    toastN++;
    const same = t.classList.contains('on') && t.dataset.id === id;
    clearTimeout(toastT);
    t.dataset.id = id;
    const line = document.createElement('span');
    line.className = 'toast-line';
    if (html != null) line.innerHTML = html; else line.textContent = text;
    const kids = [line];
    if (action) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'toast-act';
      // its glyph from the page's sprite (round 5), then its word in its own span, the node a translated page rewrites
      if (actionIcon) b.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${actionIcon}"/></svg>`;
      const w = document.createElement('span'); w.textContent = action; b.append(w);
      // an action that writes the same toast again (Undo answering with the restored line) keeps it in place
      b.addEventListener('click', () => { const n = toastN; if (onAction) onAction(); if (toastN === n) dropToast(); });
      kids.push(b);
    }
    t.replaceChildren(...kids);
    if (!same) {
      t.hidden = false;
      t.classList.add('on');
      shown(true);
      fade(t, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { token: 'in' });
    }
    if (life) toastT = setTimeout(dropToast, life);
    return t;
  }
  function dropToast() {
    clearTimeout(toastT);
    const t = toastEl;
    if (!t || t.hidden) return;
    t.classList.remove('on');
    const a = fade(t, [{ opacity: 1 }, { opacity: 0 }], { token: 'out' });
    const gone = () => { if (!t.classList.contains('on')) { t.hidden = true; t.replaceChildren(); shown(false); } };
    if (a) a.addEventListener('finish', gone); else gone();
  }
  addEventListener('pointerdown', (e) => { if (toastEl && !toastEl.hidden && !toastEl.contains(e.target) && !(e.target.closest && e.target.closest('[data-keeps-toast]'))) dropToast(); }, true);

  // afterPaint(fn): once the frame the input asked for has painted (rAF, then a task)
  function afterPaint(fn) {
    requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => { try { fn(); } catch (e) { console.error(e); } }; c.port2.postMessage(0); });
  }

  root.Kit = { EASE, SPRING, tokens, spring, tail, fade, finish, roll, toast, dropToast, afterPaint, get RM() { return M.RM; } };
})(globalThis);
