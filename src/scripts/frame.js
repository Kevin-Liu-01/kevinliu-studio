/* The frame's own behaviour (redesign A, 12-11; BRIEF.md sections 3 and 4), the header's one module (Header.astro):
   bundled and cached rather than inlined, so the pages stay inside their HTML budgets; the menus open natively and the
   theme is stamped before paint, so nothing waits on it. Every input commits its state in its own task
   and is shown in the next frame; motion is a cosmetic tail on transform or opacity that never gates the next input:
   - a press finishes every finite animation under the pointer, so a click never lands on a moving target;
   - the shared plate: one per group (the links, the track), sliding between neighbours under a mouse or a keyboard's
     focus, never on touch;
   - the menus (the language Select, the More sheet) in the top layer, anchored to the key that opened them, with the
     select-only combobox keys;
   - Theme: follows the system until pressed, then keeps the choice (Base.astro stamps it before paint);
   - Sound and Motion on a page with no player of its own keep the visitor's choice only. */
import { KEY } from '../lib/state.mjs';

(function () {
  var d = document, root = d.documentElement;
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  var still = function () { return RMQ.matches || /[?&]reduced(?:[=&]|$)/.test(location.search); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var store = function (k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
  var read = function (k) { try { return localStorage.getItem(k); } catch { return null; } };

  // a press finishes every finite animation on the element under it and its ancestors (the rounds' Kit does the same on
  // the pages that load it); ambient loops never end, so they keep their clock
  addEventListener('pointerdown', function (e) {
    if (globalThis.Kit && typeof globalThis.Kit.finish === 'function') return;
    var t = e.target;
    if (!t || !t.getAnimations) return;
    for (var el = t; el && el !== root; el = el.parentElement) {
      var as = el.getAnimations();
      for (var i = 0; i < as.length; i++) {
        var a = as[i], end = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming().endTime : Infinity;
        if (end !== Infinity && a.playState === 'running') try { a.finish(); } catch { a.cancel(); }
      }
    }
  }, true);

  // ---------- the shared plate ----------
  // One per group ([data-plates]: the header's links and track, the /cards filter, the lens's Swap In rows). The plate
  // covers its whole group and shows the key under the hand or the keyboard through clip-path: inset(... round r), so a
  // slide repaints the plate and lays out nothing; no width or height ever moves (review 2, speed-2-3). The wall's
  // ([data-plates=ring]) is the keyboard's focus as the arrows walk the cards: a ring the size of a pocket, and every
  // pocket is the same size, so it slides on transform alone and writes its size only when the columns change it.
  // A first showing comes in where its key is, from .94 and .7 opacity 4 px back, on the spring (BRIEF section 4).
  var SPRING = 'linear(0, 0.1143, 0.3206, 0.5162, 0.6709, 0.7829, 0.86, 0.9112, 0.9444, 0.9656, 0.9789, 0.9871, 0.9922, 0.9953, 0.9972, 0.9983, 1)';
  function plates(group) {
    var ring = group.getAttribute('data-plates') === 'ring';
    var plate = d.createElement('i');
    plate.className = 'plate';
    plate.setAttribute('aria-hidden', 'true');
    var at = null, size = '';
    var keys = ring ? '.pocket' : 'a, button:not(.seg > button), .seg';
    // the wall's order rules count its pockets by nth-child, so its ring goes last; a group that reprints its keys
    // (Swap In) drops the plate with them, and the next showing puts it back
    function seat() { if (plate.parentNode !== group) { at = null; if (ring) group.append(plate); else group.prepend(plate); } }
    seat();
    function go(el) {
      seat();
      var g = group.getBoundingClientRect(), r = el.getBoundingClientRect();
      var x = r.left - g.left, y = r.top - g.top;
      var fresh = !at;
      plate.style.setProperty('--plate-t', still() ? '0ms' : Math.min(180, 120 + (fresh ? 0 : Math.hypot(x - at.x, y - at.y)) * 0.2) + 'ms');
      // no slide from the last place it left
      plate.toggleAttribute('data-fresh', fresh);
      if (ring) {
        var s = r.width + 'x' + r.height;
        if (s !== size) { size = s; plate.style.width = r.width + 'px'; plate.style.height = r.height + 'px'; plate.style.borderRadius = 'calc(' + getComputedStyle(el).borderTopLeftRadius + ' + 2px)'; }
        plate.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        group.toggleAttribute('data-plated', true);
      } else {
        plate.style.clipPath = 'inset(' + y + 'px ' + (g.width - x - r.width) + 'px ' + (g.height - y - r.height) + 'px ' + x + 'px round ' + getComputedStyle(el).borderTopLeftRadius + ')';
      }
      plate.classList.add('on');
      if (fresh && !still() && plate.animate) {
        // individual scale and translate compose before the transform, so the origin is the key's centre in the
        // plate's own box: the group's for a clip, the pocket's translated one for the ring
        plate.style.transformOrigin = (x + r.width / 2) + 'px ' + (y + r.height / 2) + 'px';
        try { plate.animate([{ scale: '.94', translate: '0 4px', opacity: 0.7 }, { scale: '1', translate: '0 0', opacity: 1 }], { duration: 180, easing: SPRING }); } catch { /* an engine without linear(): it shows settled */ }
      }
      at = { x: x, y: y };
    }
    function off() {
      plate.classList.remove('on'); at = null;
      if (ring) group.toggleAttribute('data-plated', false);
    }
    if (!ring) {
      group.addEventListener('pointerover', function (e) {
        if (e.pointerType !== 'mouse' || !fine.matches) return;
        var el = e.target.closest(keys);
        if (el && group.contains(el) && el.getAttribute('aria-current') !== 'page' && el.getAttribute('aria-disabled') !== 'true' && el.offsetParent) go(el); else if (!el) off();
      });
      group.addEventListener('pointerleave', off);
    }
    group.addEventListener('focusin', function (e) {
      var el = e.target.closest(keys);
      // on the wall, only a pocket's own tile (its card, the deck) is a stop
      if (ring && el && el.firstElementChild !== e.target) el = null;
      if (el && group.contains(el) && e.target.matches(':focus-visible') && el.getAttribute('aria-current') !== 'page') go(el); else off();
    });
    group.addEventListener('focusout', function (e) { if (!group.contains(e.relatedTarget)) off(); });
    // a resize moves every pocket, so the ring leaves rather than stand where its card was
    if (ring) addEventListener('resize', off, { passive: true });
  }
  $$('[data-plates]').forEach(plates);

  // ---------- Theme ----------
  var metas = $$('meta[name="theme-color"]');
  var paint = { light: metas[0] && metas[0].content, dark: metas[1] && metas[1].content };
  // A flip changes the room's tokens on the root, so every element restyles: about 4,400 on the wall, 3,900 of them in
  // its cards, one 40 to 60 ms recalc in answer to the press. A card well off screen (past the 160 px its subject and
  // effects may reach out of its pocket) takes content-visibility: hidden for the flip (data-flip, site.css): its
  // subtree's restyle waits, and the press paints with the frame, the cards in view and the grounds only. The others
  // are let back two a frame once the flip has painted, nearest first, and all at once on any scroll, so none is ever
  // on screen skipped.
  var flipQ = [], flipRaf = 0;
  function letBack() {
    flipRaf = 0;
    for (var n = 0; n < 2 && flipQ.length; n++) flipQ.shift().removeAttribute('data-flip');
    if (flipQ.length) flipRaf = requestAnimationFrame(letBack);
    else removeEventListener('scroll', letAll, true);
  }
  function letAll() {
    cancelAnimationFrame(flipRaf);
    flipRaf = 0;
    flipQ.forEach(function (p) { p.removeAttribute('data-flip'); });
    flipQ = [];
    removeEventListener('scroll', letAll, true);
  }
  function skipFar() {
    letAll();
    // where each card is now: the layout is clean in a click's task, so these reads cost no layout
    var vh = innerHeight, M = 200;
    var far = $$('.wall > .pocket:not(.tile)').map(function (p) { var r = p.getBoundingClientRect(); return { p: p, top: r.top, bottom: r.bottom }; })
      .filter(function (x) { return x.bottom < -M || x.top > vh + M; });
    if (!far.length) return;
    far.sort(function (a, b) { return Math.min(Math.abs(a.top - vh), Math.abs(a.bottom)) - Math.min(Math.abs(b.top - vh), Math.abs(b.bottom)); });
    flipQ = far.map(function (x) { x.p.setAttribute('data-flip', ''); return x.p; });
    addEventListener('scroll', letAll, { capture: true, passive: true });
    // the first frame paints the flip; the let-back starts in the frame after it
    flipRaf = requestAnimationFrame(function () { flipRaf = requestAnimationFrame(letBack); });
  }
  function setTheme(t, save) {
    if (root.dataset.theme !== t) skipFar();
    root.dataset.theme = t;
    $$('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(t === 'dark')); });
    // the browser's own chrome takes the chosen clay, not the system's
    metas.forEach(function (m) { if (paint[t]) m.content = paint[t]; });
    if (save) store(KEY.theme, t);
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (b) setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    var s = read(KEY.theme);
    if (s !== 'dark' && s !== 'light' && !/[?&]theme=/.test(location.search)) setTheme(e.matches ? 'dark' : 'light', false);
  });
  addEventListener('storage', function (e) { if (e.key === KEY.theme && (e.newValue === 'dark' || e.newValue === 'light')) setTheme(e.newValue, false); });
  if (read(KEY.theme) === 'dark' || read(KEY.theme) === 'light') setTheme(root.dataset.theme, false);

  // ---------- Motion and Sound where the page has no player of its own ----------
  var pauseKey = d.getElementById('pause'), soundKey = d.getElementById('sound');
  var wall = !!d.querySelector('.wall'), card = 'card' in root.dataset;
  function mirrorPause() { $$('[data-proxy="pause"]').forEach(function (b) { b.setAttribute('aria-pressed', pauseKey.getAttribute('aria-pressed')); }); }
  // the More sheet's Sound row (phones under 440 px, where the track gives Sound up) shows the track key's state
  function mirrorSound() { $$('[data-proxy="sound"]').forEach(function (b) { b.setAttribute('aria-pressed', soundKey.getAttribute('aria-pressed')); }); }
  if (soundKey) { mirrorSound(); new MutationObserver(mirrorSound).observe(soundKey, { attributes: true, attributeFilter: ['aria-pressed'] }); }
  if (pauseKey) {
    // the wall's gallery.js owns its Pause; every other page keeps the choice and stills its ambient motion
    if (!wall) pauseKey.addEventListener('click', function () {
      var on = pauseKey.getAttribute('aria-pressed') !== 'true';
      pauseKey.setAttribute('aria-pressed', String(on));
      if (on) root.dataset.paused = ''; else delete root.dataset.paused;
      store(KEY.pause, on ? '1' : '0');
    });
    new MutationObserver(mirrorPause).observe(pauseKey, { attributes: true, attributeFilter: ['aria-pressed'] });
  }
  if (soundKey && !wall && !card) soundKey.addEventListener('click', function () {
    var on = soundKey.getAttribute('aria-pressed') !== 'true';
    soundKey.setAttribute('aria-pressed', String(on));
    store(KEY.sound, on ? 'on' : 'off');
  });
  // the More sheet's Motion row presses the track's own key, so the state has one writer
  d.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('[data-proxy]');
    if (!p) return;
    var k = d.getElementById(p.dataset.proxy);
    if (k) { k.click(); p.setAttribute('aria-pressed', k.getAttribute('aria-pressed')); }
  });

  // ---------- menus: the language Select and the More sheet ----------
  var opener = null;
  d.addEventListener('click', function (e) { var k = e.target.closest && e.target.closest('[popovertarget]'); if (k) opener = k; }, true);
  $$('header.top [popover]').forEach(function (menu) {
    var anchored = menu.id === 'lang-menu';
    menu.addEventListener('beforetoggle', function (e) {
      var open = e.newState === 'open';
      $$('[popovertarget="' + menu.id + '"]').forEach(function (k) { k.setAttribute('aria-expanded', String(open)); });
      if (!open || !anchored) return;
      var k = opener && opener.getAttribute('popovertarget') === menu.id && opener.offsetParent ? opener : $$('[popovertarget="' + menu.id + '"]').filter(function (x) { return x.offsetParent; })[0];
      if (!k) return;
      // its place, before it is shown: under its key, or above it when the room below is short; inside the window
      var r = k.getBoundingClientRect(), mw = Math.max(220, menu.offsetWidth || 0), mh = menu.scrollHeight || 360;
      var below = innerHeight - r.bottom >= mh + 12 || r.top < mh + 12;
      var left = Math.max(8, Math.min(innerWidth - mw - 8, r.right - mw));
      menu.style.left = left + 'px';
      menu.style.top = (below ? r.bottom + 8 : Math.max(8, r.top - mh - 8)) + 'px';
      menu.style.setProperty('--ox', (r.left + r.width / 2 - left) + 'px');
      menu.style.setProperty('--oy', below ? '0%' : '100%');
    });
    menu.addEventListener('toggle', function (e) {
      if (e.newState !== 'open' || !anchored) return;
      var s = menu.querySelector('[aria-selected="true"]') || menu.querySelector('[role="option"]');
      if (s) s.focus({ preventScroll: true });
    });
    if (!anchored) return;
    // the select-only combobox keys; Escape closes it (the popover's own light dismiss) and gives focus back to its key
    menu.addEventListener('keydown', function (e) {
      var opts = $$('[role="option"]', menu), i = opts.indexOf(d.activeElement), j = -1;
      if (e.key === 'ArrowDown') j = Math.min(opts.length - 1, i + 1);
      else if (e.key === 'ArrowUp') j = Math.max(0, i - 1);
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = opts.length - 1;
      else if (e.key === ' ') { e.preventDefault(); if (opts[i]) opts[i].click(); return; }
      else if (e.key === 'Tab') { menu.hidePopover(); return; }
      else if (e.key.length === 1 && /\S/.test(e.key)) {
        var q = e.key.toLowerCase(), n = opts.length;
        for (var s = 1; s <= n; s++) { var o = opts[(i + s) % n]; if (o.textContent.trim().toLowerCase().indexOf(q) === 0 || (o.querySelector('.code') || o).textContent.trim().toLowerCase().indexOf(q) === 0) { j = (i + s) % n; break; } }
      }
      if (j >= 0) { e.preventDefault(); opts[j].focus(); }
    });
    // the hover plate inside the menu is the row's own highlight: a mouse over a row focuses it, so one highlight moves
    menu.addEventListener('pointerover', function (e) { var o = e.pointerType === 'mouse' && e.target.closest('[role="option"]'); if (o && d.activeElement !== o) o.focus({ preventScroll: true }); });
  });
})();
