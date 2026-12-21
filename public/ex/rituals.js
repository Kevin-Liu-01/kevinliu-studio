// The rituals, the rituals lane's: a print's state and the moments a person triggers. Each lands its end state on the next
// paint (Kevin, 12-10: "make every single operation, frontend interaction/transition/animation, battle operation, etc 100x
// faster"; motion.js keeps only what nobody waits on). gallery.js owns the state and the wiring and calls these:
//   print     printOf, write, aim, rest: a tiltable print (tilt, rise, flip, the hand's lamp), written as the input arrives
//   lift      open, step, close: the card stands in the lens in the frame after the press, its whole world on the next
//   pack      a press adds its three cards at once, cheapest first; a drag tears the strip along the crimp with the hand,
//             and a release past 55% adds them while one under it seals the packet again (so does Esc). Each deal then
//             opens its pack over the wall as production did until 12-17: the tear, the flaps, the cards turning and
//             printing cheapest first, the costliest's world in the dimmed room, each flying home, the rival turning in
//   ready     at idle: the next pack's well cards wait unseen in their wells, and the tear's packet on the stage
// The work a moment needs is done before it: the lens is printed once at idle after boot, every card's box and size are
// read at idle (gallery.js measure), and the world canvas takes the viewport's size at idle. Reduced motion takes the same
// path. Rituals(G) is called once by gallery.js with its shared state G; everything here reads G at call time.
(function () {
  'use strict';
  globalThis.Rituals = function (G) {
    const { Ground, Motion: M } = globalThis;
    const root = document.documentElement;
    const { $, $$, say, cue, and, cost, optsOf, rectOf, titleOf } = G;
    const { clamp } = M;
    const LAMP = 0.8; // the hand's lamp on a turned print's ground (write())
    const stage = $('#stage');
    const live = () => !!(Ground && Ground.available);
    const unpour = (re) => { if (live()) for (const k of [...Ground.pours.keys()]) if (re.test(k)) Ground.unpour(k); };
    const idle = (fn) => M.idle(fn, 1500);
    // The sleeve's gloss, the one writer of every .glare. It blends with the print (card.css: overlay on
    // .glarebox), which needs its face isolated (.face.lit); an isolated face is drawn through a surface of its
    // own, which resamples the poster <img> on a 1x screen, so a face is isolated only while its gloss shows and
    // rests exactly as it first painted.
    // A card whose body is turned carries .turned, set and cleared only as the turn starts and ends, so a style keyed to it
    // restyles the card twice, where one keyed to the body's style attribute restyled the face, the back, the sleeve and
    // every picture in the card on every write (card.css may key its 3D rules to it)
    function turn(card, body, t) {
      body.style.transform = t;
      const on = t !== '';
      if (card && card.classList.contains('turned') !== on) card.classList.toggle('turned', on);
    }
    const lit = new WeakSet();
    function gloss(g, op, x, y) {
      g.style.opacity = op.toFixed(3);
      g.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const on = op >= 0.0005;
      if (on !== lit.has(g)) {
        if (on) lit.add(g); else lit.delete(g);
        const f = g.closest('.face');
        if (f) f.classList.toggle('lit', on);
      }
    }

    // ---------- a tiltable print: a gallery card or the inspected card ----------
    // Its state is p.to: tilt x and y (at most 8 degrees), rise (px), flip (degrees), the lamp's place and strength. A
    // caller sets it and write(p) prints it in the same task.
    function printOf(el, surfId) {
      return {
        el, body: $('.body', el), art: $('.art', el), obj: !!$('.art.obj', el), band: $('.band', el), glare: $('.glare', el), surfId,
        // the subject's additive glow is .pop's sibling (plus-lighter needs the print as its backdrop), so it moves with it
        glw: $('.face > .glw', el),
        fx: $$('.fx', el), pop: !!$('.pop.art', el),
        // the rim's specular streak, moved by transform on its own layer (a custom property written per write repaints
        // the whole card)
        spec: $$('.rim .spec, .gl > .tw', el),
        to: { rx: 0, ry: 0, rise: 0, flip: 0, lz: 0, lu: 0.5, lv: 0.4 }, gu: 0.5, gv: 0.4, drag: null,
        w: 0, h: 0, gen: -1, hot: 0,
      };
    }
    // A print's size is read once and again only after a resize, never in a write that may follow another write: a read
    // there forces the whole page's style and layout.
    let sizeGen = 0;
    addEventListener('resize', () => { sizeGen++; });
    // a print's size read ahead, at idle (gallery.js), so the input that writes it reads no layout
    function measure(p) { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; p.gen = sizeGen; }
    // or given, by one that knows it (the lens card is the lens's size)
    function size(p, w, h) { p.w = w; p.h = h; p.gen = sizeGen; }
    // The hand's print draws its ground every frame for the two frames after a write, then at the ground's idle rate
    const hot = new Set();
    function cool() {
      for (const p of hot) {
        if (--p.hot > 0) continue;
        hot.delete(p);
        const s = Ground.surfaces && Ground.surfaces.get(p.surfId);
        if (s && !p.keepActive) { s.active = false; s.dirty = true; }
      }
      return hot.size > 0;
    }
    function write(p) {
      if (p.gen !== sizeGen || !p.w) { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; p.gen = sizeGen; }
      const w = p.w || 1, h = p.h || 1;
      const { rx, ry, flip, lz, lu, lv } = p.to;
      const d = p.drag;
      const lift = p.to.rise + (d ? 8 : 0);
      const tx = d ? d.x : 0, ty = d ? d.y : 0;
      const still = Math.abs(rx) + Math.abs(ry) + Math.abs(flip) + Math.abs(lift) + Math.abs(tx) + Math.abs(ty) < 0.001;
      // perspective four card widths; the tilt never passes 8 degrees (aim clamps it)
      turn(p.el, p.body, still ? '' : `perspective(${Math.round(4 * w)}px) translate3d(${tx.toFixed(2)}px, ${(ty - lift).toFixed(2)}px, 0) rotateX(${rx.toFixed(3)}deg) rotateY(${(ry + flip).toFixed(3)}deg)`);
      // parallax (EX.md 13): the type is printed on the card and never moves; the subject stands 3cqw above the print
      // and its front effects 4cqw, so each shifts by depth x sin(angle) and the subject moves more than its ground
      const sx = Math.sin((ry * Math.PI) / 180), sy = Math.sin((rx * Math.PI) / 180);
      // A standing subject also rises 3cqw off its ground by the tilt's or the lift's share, over the shade it
      // leaves on the print (art.js HEADROOM keeps its top inside the trim). It never scales, so its layer
      // keeps one raster and its edges stay crisp. A window is the scene itself and only shifts.
      if (p.art) {
        const up = p.obj ? clamp(Math.max(Math.hypot(rx, ry) / 8, p.to.rise / 4)) : 0;
        p.art.style.transform = still ? '' : `translate3d(${(0.03 * w * sx).toFixed(2)}px, ${(-0.03 * w * (sy + up)).toFixed(2)}px, 0)`;
        if (p.glw) p.glw.style.transform = p.art.style.transform;
        // a pop-out subject carries its own cast (card.css), so the lift never re-filters its picture on a write
        if (p.obj && !p.pop) p.art.style.filter = still || up < 0.01 ? '' : `drop-shadow(0 ${(0.024 * w * up).toFixed(2)}px ${(0.03 * w * up).toFixed(2)}px rgb(0 0 0 / ${(0.3 * up).toFixed(3)}))`;
      }
      for (const n of p.fx || []) n.style.transform = still ? '' : `translate3d(${(0.04 * w * sx).toFixed(2)}px, ${(-0.04 * w * sy).toFixed(2)}px, 0)`;
      if (p.glare) {
        // the gloss at 0.7: card.css draws it as a narrow streak in the card's own energy colour under overlay, which at
        // 0.35 barely read (face ex.5: best-spot panel S +3.0% at 0.35, +7.6% at 0.7, the window's within 0.3%)
        gloss(p.glare, 0.7 * clamp(lz), (p.gu - 0.5) * w, (p.gv - 0.5) * h);
      }
      // the rim's polish slides 0.3W either way with the tilt (-1 to 1 across and down); cleared at rest
      // and the cost 4 glitter's colour under its fixed flakes slides the same way, so other flakes catch the light (face ex.5)
      for (const n of p.spec || []) n.style.transform = still ? '' : `translate3d(${(0.3 * w * clamp(ry / 8, -1, 1)).toFixed(2)}px, ${(0.3 * w * clamp(rx / 8, -1, 1)).toFixed(2)}px, 0)`;
      const s = Ground.surfaces && Ground.surfaces.get(p.surfId);
      if (s) {
        s.tilt = [clamp(ry / 8, -1.2, 1.2), clamp(rx / 8, -1.2, 1.2)];
        // the hand's lamp on the ground at 0.8: at full strength it washed the window's colour out as the card turned
        // (Loop's window lost 3.5% of its saturation, the collector's panels up to 26%); at 0.8 it is 2.5%
        s.light = [lu, lv, LAMP * clamp(lz)];
        s.active = true; s.dirty = true;
        p.hot = 2; hot.add(p); M.add(cool);
        Ground.driver && Ground.driver();
      }
    }
    function aim(p, u, v) {
      homing.delete(p); // the hand takes the print back from a spring home
      // at most 8 degrees, toward the hand
      let ry = (u - 0.5) * 2 * 8, rx = -(v - 0.5) * 2 * 8;
      const m = Math.hypot(rx, ry);
      if (m > 8) { rx *= 8 / m; ry *= 8 / m; }
      p.to.rx = rx; p.to.ry = ry;
      p.to.lu = u; p.to.lv = v; p.to.lz = 1;
      p.gu = u; p.gv = v;
    }
    // rest: the hand has left; the tilt springs home on the gesture spring (Kit.spring, 900/60: no overshoot, at rest by
    // about 400 ms, a long frame held to 50 ms) while the lift, the lamp and the gloss go at once. o.now (a lift, a
    // close) and reduced motion set it home in the same write. The next aim takes the print back mid-spring
    const homing = new Map();
    function rest(p, o = {}) {
      const Kt = globalThis.Kit, { rx, ry } = p.to;
      p.to.rise = 0; p.to.lz = 0; p.to.lu = 0.5; p.to.lv = 0.4;
      if (o.now || !Kt || !Kt.tokens().spring || Math.abs(rx) + Math.abs(ry) < 0.05) { homing.delete(p); p.to.rx = 0; p.to.ry = 0; write(p); return; }
      const sx = { x: rx, v: 0 }, sy = { x: ry, v: 0 }, tok = {};
      homing.set(p, tok);
      write(p);
      M.add((dt) => {
        if (homing.get(p) !== tok) return false;
        const a = Kt.spring(sx, 0, dt), b = Kt.spring(sy, 0, dt);
        p.to.rx = sx.x; p.to.ry = sy.x; write(p);
        if (!a && !b) { homing.delete(p); return false; }
        return true;
      });
    }

    // ---------- the pack: the dock's key ----------
    // A press deals (G.deal: your three and the rival, committed in the press's own task). Holding it and dragging sideways
    // lifts the packet over the key and tears its strip with the hand: a release past 55% deals, one under it (or Esc, or
    // a cancel) seals the packet again and commits nothing. Every deal then opens its pack over the wall (below), a
    // flourish any input lands.
    const packEl = $('#pack');
    const K = globalThis.Kit;
    // the packet a tear plays on: a copy of the key's packet, up to 200 px wide, over the key
    function packet(w) {
      const g = document.createElement('div');
      g.className = 'ghost';
      g.style.cssText = `width:${w}px;--card:${w}px;--r:max(3px, calc(${w}px * .048))`;
      const k = $('.pk', packEl).cloneNode(true);
      k.style.perspective = Math.round(w * 3) + 'px';
      // the key's bands draw each poster's half (markup.js fan); a packet this large takes the full poster at 2x. The
      // pack's one cut picture (posters/pack.json) already carries its own 2x
      for (const b of $$('.fan i', k)) {
        const m = !/image-set/.test(b.style.backgroundImage) && /posters\/([\w-]+)@0\.5x\.avif/.exec(b.style.backgroundImage);
        if (m) b.style.backgroundImage = `image-set(url(posters/${m[1]}@0.5x.avif) 1x, url(posters/${m[1]}.webp) 2x)`;
      }
      g.append(k);
      const sheen = document.createElement('b');
      sheen.className = 'sheen';
      $('.strip', g).append(sheen);
      return g;
    }
    function ghostPack() {
      // every read before any write
      const kr = rectOf(packEl), w = Math.min(200, Math.max(140, innerWidth * 0.4)), h = (w * 88) / 63;
      const r = { x: Math.round(Math.min(innerWidth - w - 8, Math.max(8, kr.x + kr.w / 2 - w / 2))), y: Math.round(Math.max(8, kr.y - h - 16)), w, h };
      const g = packet(w);
      g.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      stage.append(g);
      packEl.classList.add('open');
      stage.classList.add('on');
      if (K) K.fade(g, [{ opacity: 0, transform: `translate3d(${r.x}px,${r.y + 12}px,0) scale(0.96)` }, { opacity: 1, transform: `translate3d(${r.x}px,${r.y}px,0)` }], { token: 'in' });
      return { el: g, r, segs: $$('.strip i', g), sheen: $('.strip .sheen', g), strip: $('.strip', g), halves: $$('.half', g), foot: $('.pk-foot', g), p: 0, dir: 1, dy: 0 };
    }
    function dropGhost(P) { P.el.remove(); packEl.classList.remove('open'); stage.classList.remove('on'); }
    // The tear: the strip parts along its perforation at the hand. Behind the tear point the torn strip
    // curls up as one chain, steeper the further from the tear, and rises toward the hand against a rubber
    // band (32 px dead zone, 8 px at most). Each segment is a rigid link pinned at its end nearer the tear.
    const rubber = (d) => 8 * Math.min(1, Math.sqrt(Math.max(0, Math.abs(d) - 32)) / 8);
    function tearTo(P, p, dir, dy) {
      const n = P.segs.length, W = P.r.w, sw = W / n, X = p * W, L = W * 0.42;
      const up = rubber(dy) * (dy < 0 ? 1 : 0.35);
      const th = (a) => (0.42 + 0.012 * up) * M.smooth(a / L); // radians: about 24 degrees at full curl
      // the chain's shape, walked back from the tear point in eighth-link steps: run and rise by arclength
      const h = sw / 8, run = [0], rise = [0];
      for (let a = 0; a < X; a += h) { const t = th(a + h / 2); run.push(run.at(-1) + Math.cos(t) * h); rise.push(rise.at(-1) + Math.sin(t) * h); }
      const along = (a, v) => { const i = Math.min(v.length - 2, Math.floor(a / h)), f = a / h - i; return v[i] + (v[i + 1] - v[i]) * f; };
      P.segs.forEach((s, i) => {
        const idx = dir > 0 ? i : n - 1 - i; // order from the start edge
        const a = X - (idx + 1) * sw; // arclength from the tear point to this link's near end
        let t = '';
        if (a >= 0) {
          const dx = a - along(a, run), lift = along(a, rise) + up * M.smooth(a / (3 * sw));
          t = `translate3d(${(dir * dx).toFixed(2)}px, ${(-lift).toFixed(2)}px, 0) rotate(${((dir * th(a + sw / 2) * 180) / Math.PI).toFixed(2)}deg)`;
        } else if (a > -sw && p < 1) {
          // the link the tear is crossing lifts on its near end
          const f = 1 + a / sw;
          t = `rotate(${(dir * f * 5).toFixed(2)}deg)`;
        }
        s.style.transformOrigin = dir > 0 ? '100% 100%' : '0 100%';
        s.style.transform = t;
      });
      const on = p > 0.001 && p < 0.999;
      P.sheen.style.opacity = on ? '1' : '0';
      const sx = dir > 0 ? X : W - X;
      P.sheen.style.transform = `translate3d(${(sx - 0.08 * W).toFixed(1)}px, 0, 0)`;
      P.p = p; P.dir = dir; P.dy = dy;
    }
    // ---------- the opening: the strip tears, the flaps swing open, the cards rise, turn and print cheapest first, the
    // costliest floods the dimmed room with its world and its foil sweeps, then each flies home to its well and the
    // rival's three turn in ----------
    // The team is committed at the press (gallery.js deal: Play, the wells and the count answer on the next paint); the
    // opening is the pack's flourish over that state, on the cadence production had until 12-17 (cb8ec1663 reveal). Its
    // wells wait empty until each card lands. It takes no input of its own: any press, key or wheel lands it at its end
    // at once and then does what it does, and Esc lands it without its follow-up (Play's entry). Reduced motion shows the
    // end state with no opening.
    const RATIO = 88 / 63, GROW = 1.04;
    const RARE = [0, 0, 0, 140, 280]; // the costliest card waits longer the rarer it is
    const win = (t, a, b) => clamp((t - a) / (b - a));
    const lerp = (a, b, k) => a + (b - a) * k;
    const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
    const easeIO = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; };
    // a critically damped settle scaled to land exactly at 1, so a card at its end stands flat, whole and unresampled
    const CK = 7, C1 = 1 - (1 + CK) * Math.exp(-CK);
    const crit = (x) => { x = clamp(x); return x >= 1 ? 1 : (1 - (1 + CK * x) * Math.exp(-CK * x)) / C1; };
    const tf = (x, y, s) => `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    // a sequence is a pure function of its clock, the wall's (a slow frame skips ahead, never stretches the opening):
    // finish() draws its last frame and ends it
    function timeline(dur, render, done) {
      const t0 = performance.now();
      let over = false;
      const T = {
        finish() { if (over) return; over = true; M.remove(tick); render(dur); done(); },
        cancel() { over = true; M.remove(tick); },
      };
      const tick = () => { if (over) return false; const t = performance.now() - t0; if (t >= dur) { T.finish(); return false; } render(t); return true; };
      render(0);
      M.add(tick);
      return T;
    }
    // the room's dimmer: under the worlds, over the gallery
    const dim = document.createElement('div');
    dim.className = 'dimmer';
    dim.setAttribute('aria-hidden', 'true');
    { const w = $('#world'); if (w) w.before(dim); }
    // a pour only while it reaches past the trim: an empty pour still copies the whole room
    function pour(key, o) {
      if (!live()) return;
      if (o.r > 0.5) Ground.pour(key, o);
      else if (Ground.pours && Ground.pours.has(key)) Ground.unpour(key);
    }
    // a stage card is under 120 px (T0, the work only) or 164 and up, the narrowest card on which every name sets in two
    // lines beside its squares (card.css --t1)
    const tier = (w) => (w >= 164 ? w : Math.min(w, 119));
    // a row above the dock on a wide screen; on a phone one pile, each later card a step higher, so every earlier name shows
    function layout(n) {
      const vw = innerWidth, dk = $('.dock'), room = dk ? rectOf(dk).y : innerHeight - 96;
      if (vw >= 480) {
        // a subject pops out up to 0.066W past its trim (EX.md 13), so trims 0.132W + 8 px apart keep neighbours apart
        let gap = 20, cw = 0;
        for (let k = 0; k < 2; k++) { cw = tier(Math.floor(Math.min(300, (vw - 48 - (n - 1) * gap) / n, (room - 104) / RATIO))); gap = Math.max(20, Math.ceil(0.132 * cw + 8)); }
        const ch = cw * RATIO;
        const x0 = Math.round((vw - (n * cw + (n - 1) * gap)) / 2), y0 = Math.round(Math.max(12, (room - ch) / 2 - 24));
        return { pile: false, cw, ch, slots: Array.from({ length: n }, (_, j) => ({ x: x0 + j * (cw + gap), y: y0 })) };
      }
      const off = 0.12, top = 16, bottom = room - 24;
      const cw = tier(Math.floor(Math.min(346, vw - 44, (bottom - top) / (RATIO * (1 + off * (n - 1))))));
      const ch = cw * RATIO;
      const y0 = top + (bottom - top - ch * (1 + off * (n - 1))) / 2;
      return { pile: true, cw, ch, slots: Array.from({ length: n }, (_, j) => ({ x: Math.round((vw - cw) / 2), y: Math.round(y0 + (n - 1 - j) * off * ch) })) };
    }
    // The costliest card is laid out 4% larger and prints at its neighbours' size, growing to its own as its world fills
    // the room, so at the climax every card stands flat, on whole pixels and at scale 1 (EX.md 13, E6b)
    function standOf(L, j, n) {
      const sl = L.slots[j], w = j === n - 1 ? Math.round(L.cw * GROW) : L.cw;
      return { w, h: w * RATIO, x: Math.round(sl.x + (L.cw - w) / 2), y: Math.round(sl.y + (L.ch - w * RATIO) / 2), cx: sl.x + L.cw / 2, cy: sl.y + L.ch / 2 };
    }
    let shown = null, torn = null, swallow = -1;
    // reveal(ids, o): the deal's opening (gallery.js). o.base: the first well the cards fill; o.rival: the rival is new;
    // o.then: what runs once it has landed. Returns whether it plays
    function reveal(ids, o = {}) {
      endReveal();
      const P0 = torn;
      torn = null;
      if (!K || K.RM || !document.body.animate || !ids || !ids.length) { if (P0) dropGhost(P0); return false; }
      const yw = $$('.dock .you .well'), rw = $$('.dock .rival .well'), base = o.base || 0;
      // the wells the cards will land in wait empty from the deal's own paint
      const due = [...ids.map((_, j) => yw[base + j]).filter(Boolean), ...(o.rival ? rw : [])];
      for (const w of due) w.classList.add('due');
      const S = { then: o.then || null, T: null };
      // before its first frame an input still lands it: the wells show and the follow-up runs
      S.T = { finish() { for (const w of due) w.classList.remove('due'); if (P0) dropGhost(P0); closeReveal(S); } };
      shown = S;
      // its reads wait for the deal's frame to paint, so they find a clean layout (speed review 2)
      K.afterPaint(() => { if (shown === S) S.T = opening(S, ids, P0, yw.slice(base, base + ids.length), o.rival ? rw : []); });
      return true;
    }
    function closeReveal(S) {
      if (shown === S) shown = null;
      const then = S.then;
      S.then = null;
      if (then) then();
    }
    // o.stay: land it and skip its follow-up
    function endReveal(o) {
      const S = shown;
      if (!S) return;
      if (o && o.stay) S.then = null;
      S.T.finish();
    }
    function opening(S, ids, P, wells, rivals) {
      const n = ids.length, top = cost(ids[n - 1]);
      // every read first
      if (!P) P = ghostPack();
      const L = layout(n), at = ids.map((id, j) => standOf(L, j, n));
      const wellTo = wells.map((w) => rectOf(w)), rivalAt = rivals.map((w) => rectOf(w));
      const fullFar = (Ground && Ground.far ? Ground.far({ x: at[n - 1].x, y: at[n - 1].y, w: at[n - 1].w, h: at[n - 1].h }) : 0) + 260;
      // the press, a key or a release short of the end: the strip finishes its tear first (360 ms from a press or a key,
      // 220 from a release past 55%), from where the hand left it
      const tear = P.p >= 1 ? 0 : P.hand ? 220 : 360, p0 = P.p, dy0 = P.dy, dir = P.dir;
      // the room takes presses from here on: the opening holds none of its own
      stage.classList.remove('on');
      const els = ids.map((id, j) => {
        const el = G.copyOf(id);
        el.classList.add('turned');
        el.style.setProperty('--card', at[j].w + 'px');
        el.style.width = at[j].w + 'px';
        el.style.zIndex = String(10 + j);
        // only the costliest prints live (its world and foil); the others show their poster
        const cv = $('canvas.ground', el), hit = j === n - 1;
        if (cv && !hit) cv.remove();
        if (G.toHi) G.toHi(el, id, at[j].w);
        if (hit) { const f = $('.face', el); if (f && $('.glare', el)) f.classList.add('lit'); }
        el.style.opacity = '0';
        el.style.transform = tf(at[j].x, at[j].y, 1);
        stage.append(el);
        return { id, el, body: $('.body', el), band: $('.band', el), glare: $('.glare', el), cv, s: null, hit, landed: false, ...at[j], b: L.cw / at[j].w };
      });
      // a cost 4 card's world holds the room 480 ms while its foil sweeps once (500 ms); each card flies home in FLY
      const hold = top >= 4 ? 480 : 0, SWEEP = 500, FLY = 380;
      const Pj = (j) => 400 - (n - 1 - j) * 100 + (j === n - 1 ? RARE[top] || 0 : 0); // each print begins
      const Tj = (j) => Pj(j) - 150; // each turn: edge on as its print begins
      const E = Pj(n - 1) + 480 + hold + FLY;
      const Fj = (j) => E - FLY - (n - 1 - j) * 50; // each flies to its well
      // the hit grows to its own size, and its foil sweeps and rocks it once, both ending 40 ms before the first card leaves
      const swEnd = Fj(0) - 40, swStart = swEnd - SWEEP, growEnd = Math.min(Pj(n - 1) + 480, Fj(0) - 40);
      // a row: the backs rise together; a pile: each leaves the packet just before its turn and lands face up on the one before
      const rise = (j) => (L.pile ? [Math.max(0, Tj(j) - 140), Tj(j) + 260] : [40 + j * 50, 360 + j * 50]);
      const dimFrom = n > 1 ? Pj(n - 2) : Pj(n - 1) - 200;
      // the rival: its three turn in left to right once yours are home, 100 ms apart, 300 ms each
      const RV = rivals.length ? 100 + 100 * (rivals.length - 1) + 300 : 0;
      const ALL = tear + E + RV;
      function land(j) {
        const c = els[j];
        if (c.landed) return;
        c.landed = true;
        c.el.remove();
        if (c.s) Ground.remove('stage-hit');
        const w = wells[j];
        if (w) { w.classList.remove('due'); const p = $('.pic', w); if (p && K) K.fade(p, [{ transform: 'scale(1.12)' }, { transform: 'none' }], { token: 'in' }); }
      }
      let begun = false;
      const T = timeline(ALL, (tt) => {
        if (tt < tear) { tearTo(P, lerp(p0, 1, easeOut(tt / tear)), dir, dy0 * (1 - tt / tear)); return; }
        if (P.p < 1) tearTo(P, 1, dir, 0);
        const t = tt - tear;
        // the torn strip leaves; the flaps swing open on their folds, 300 ms each, 140 apart
        const sa = easeOut(win(t, 0, 220));
        if (P.strip) {
          P.strip.style.transform = `translate3d(${(dir * 34 * sa).toFixed(1)}px, ${(-46 * sa).toFixed(1)}px, 0) rotate(${(-dir * 12 * sa).toFixed(2)}deg)`;
          P.strip.style.opacity = String(1 - win(t, 60, 220));
        }
        if (P.foot) P.foot.style.opacity = String(1 - win(t, 0, 150));
        P.halves.forEach((h, k) => {
          const a = easeOut(win(t, k * 140, k * 140 + 300)), s = k ? 1 : -1;
          h.style.transform = `translate3d(${(s * a * P.r.w * 0.1).toFixed(1)}px, ${(a * P.r.h * 0.04).toFixed(1)}px, 0) rotateY(${(s * a * 105).toFixed(2)}deg)`;
          h.style.opacity = String(1 - win(a, 0.6, 1));
        });
        // the room dims to 0.6 for the hit and comes back as the cards leave
        dim.style.opacity = (0.4 * M.smooth(win(t, dimFrom, Pj(n - 1))) * (1 - easeIO(win(t, Fj(0), E)))).toFixed(3);
        els.forEach((c, j) => {
          if (c.landed) return;
          if (c.hit && !c.s && begun && c.cv && t > 0 && t < Fj(j) && live()) {
            c.s = Ground.surface('stage-hit', c.cv, c.id, 'fit', optsOf(c.id)) || false;
            if (c.s) c.s.active = true;
          }
          // rise out of the packet, turn and print, then fly to the well
          const [r0, r1] = rise(j);
          const ri = crit(win(t, r0, r1));
          const s1 = c.hit ? lerp(c.b, 1, easeOut(win(t, Pj(j), growEnd))) : 1;
          const sx = s1 === 1 ? c.x : c.cx - (s1 * c.w) / 2, sy = s1 === 1 ? c.y : c.cy - (s1 * c.h) / 2;
          let x = lerp(P.r.x, sx, ri), y = lerp(P.r.y, sy, ri) - Math.sin(Math.PI * ri) * (L.pile ? 60 : 30);
          let s = lerp(P.r.w / c.w, s1, ri);
          const fl = crit(win(t, Fj(j), Fj(j) + FLY)), to = wellTo[j] || P.r;
          const ts = to.w / c.w;
          x = lerp(x, to.x, fl); y = lerp(y, to.y + to.h / 2 - (c.h * ts) / 2, fl) - Math.sin(Math.PI * fl) * 50; s = lerp(s, ts, fl);
          c.el.style.transform = tf(x, y, s);
          c.el.style.opacity = t < r0 ? '0' : String(1 - win(t, Fj(j) + FLY * 0.6, Fj(j) + FLY));
          const turned = crit(win(t, Tj(j), Tj(j) + 300));
          // the hit rocks once under the light as its foil sweeps (cost 4)
          const sw = c.hit && hold ? win(t, swStart, swEnd) : 0;
          const rock = sw > 0 && sw < 1 ? Math.sin(2 * Math.PI * sw) * (1 - 0.35 * sw) : 0;
          const ry = 180 * (1 - turned) - 8 * rock, rx = c.hit && hold ? 3 * Math.sin(Math.PI * sw) : 0;
          c.body.style.transform = Math.abs(ry) + Math.abs(rx) < 0.01 ? '' : `perspective(${Math.round(4 * c.w)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          if (c.band) c.band.style.opacity = String(1 - win(t, Fj(j), Fj(j) + 160));
          if (c.s) {
            const sweeping = sw > 0 && sw < 1;
            c.s.tilt = sweeping ? [-rock, clamp(rx / 8, -1, 1)] : [0, 0];
            c.s.light = sweeping ? [lerp(0.05, 0.95, sw), lerp(0.2, 0.7, sw), Math.sin(Math.PI * sw)] : [0.5, 0.4, 0];
            c.s.dirty = true;
            if (c.glare) {
              c.glare.style.opacity = (sweeping ? 0.7 * Math.sin(Math.PI * sw) : 0).toFixed(3);
              c.glare.style.transform = `translate3d(${((sw - 0.5) * c.w).toFixed(1)}px, ${((sw * 0.5 - 0.25) * c.h).toFixed(1)}px, 0)`;
            }
          }
          // the worlds: each cheaper card rings out a little of its world as it prints; the hit fills the room behind the
          // cards, holds, and drains back into its card as the card flies home
          const vr = { x, y, w: c.w * s, h: c.h * s };
          const pr = !c.hit ? Math.sin(Math.PI * win(t, Pj(j), Pj(j) + 480)) * L.cw * 0.16
            : fullFar * easeOut(win(t, Pj(j), Pj(j) + 480)) * (1 - easeIO(win(t, Fj(j) - 60, Fj(j) + 300)));
          pour('pack-' + j, { card: c.id, rect: vr, r: pr, front: c.hit ? 220 : 36, z: j, ...optsOf(c.id) });
          if (t >= Fj(j) + FLY) land(j);
        });
        // the rival's three turn in, edge on to flat
        rivals.forEach((w, k) => {
          const a0 = E + 100 + k * 100, a = crit(win(t, a0, a0 + 300)), p = $('.pic', w);
          if (t >= a0 && w.classList.contains('due')) w.classList.remove('due');
          if (p) p.style.transform = a > 0 && a < 1 ? `perspective(${Math.round(4 * rivalAt[k].w)}px) rotateY(${(90 * (1 - a)).toFixed(2)}deg)` : '';
        });
        if (t > 0 && Ground && Ground.driver) Ground.driver();
      }, () => {
        for (let j = 0; j < n; j++) land(j);
        for (const w of [...wells, ...rivals]) { w.classList.remove('due'); const p = $('.pic', w); if (p) p.style.transform = ''; }
        unpour(/^pack-/);
        dim.style.opacity = '0';
        dropGhost(P);
        // a fresh sealed packet waits on the table
        $('.pk', packEl).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' });
        closeReveal(S);
      });
      begun = true;
      return T;
    }
    // a seal that was not torn far enough closes again over 300 ms
    let sealing = null;
    function reseal(P) {
      const from = P.p, fdy = P.dy, dir = P.dir;
      sealing = timeline(300, (t) => { const k = crit(t / 300); tearTo(P, from * (1 - k), dir, fdy * (1 - k)); }, () => { sealing = null; dropGhost(P); });
    }
    const openPack = () => G.deal();
    // pointer tear on the key: after 3 px sideways the packet lifts and its strip follows the hand; a release past 55%
    // deals and the opening goes on from the hand's tear, one under it (or Esc, or a cancel) seals it again. A press that
    // never moves is the key's own click.
    {
      let st = null, eat = false;
      // the tear holds G.ritual while the hand drives it: Esc seals, any other end (a press elsewhere, Gallery.finish) deals
      const settle = (s, open) => {
        if (s.done) return;
        s.done = true;
        if (G.ritual === s.R) G.ritual = null;
        if (st === s) st = null;
        cue(open ? 'pack.rip' : 'pack.reseal', packEl);
        if (!open) { reseal(s.P); return; }
        // the deal's opening takes the packet the hand tore (reveal), or it goes
        s.P.hand = true;
        torn = s.P;
        openPack();
        if (torn === s.P) { torn = null; dropGhost(s.P); }
      };
      packEl.addEventListener('pointerdown', (e) => {
        if (sealing) sealing.finish();
        if (e.button !== 0 || G.ritual) return;
        eat = false;
        st = { id: e.pointerId, x: e.clientX, y: e.clientY, P: null };
      });
      packEl.addEventListener('pointermove', (e) => {
        if (!st || e.pointerId !== st.id) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (!st.P) {
          if (Math.hypot(dx, dy) <= 3) return;
          if (Math.abs(dy) > Math.abs(dx)) { st = null; return; } // upright: not a tear
          try { packEl.setPointerCapture(st.id); } catch (err) {}
          st.P = ghostPack();
          st.P.dir = dx >= 0 ? 1 : -1;
          const s = st;
          s.R = { tear: true, finish() { settle(s, true); }, reverse() { settle(s, false); } };
          G.ritual = s.R;
          cue('pack.grab', packEl);
        }
        if (st.done) return;
        const p = clamp((dx * st.P.dir) / st.P.r.w);
        tearTo(st.P, p, st.P.dir, dy);
        // one grain of tear per 5% of the strip, louder with a faster hand (speed: strips a second)
        if (Math.abs(p - (st.g || 0)) >= 0.05) {
          const speed = Math.abs(p - (st.g || 0)) / Math.max(0.001, (e.timeStamp - (st.gt || e.timeStamp)) / 1000);
          cue('pack.tear.grain', packEl, { gainDb: Math.max(-6, Math.min(0, 6 * Math.log2(speed / 2))) });
          st.g = p; st.gt = e.timeStamp;
        }
      });
      const end = (e, cancel) => {
        if (!st || e.pointerId !== st.id) return;
        const s = st; st = null;
        if (!s.P) return;
        eat = true; // the click this release makes is the tear's, not a press
        settle(s, !cancel && s.P.p > 0.55);
      };
      packEl.addEventListener('pointerup', (e) => end(e, false));
      packEl.addEventListener('pointercancel', (e) => end(e, true));
      // a press, Enter or Space deals in its own task; the press that landed an opening is only that
      packEl.addEventListener('click', () => {
        if (eat) { eat = false; return; }
        if (performance.now() - swallow < 800) { swallow = -1; return; }
        if (!G.ritual) openPack();
      });
    }
    // any press, key or wheel lands the opening first (Esc without its follow-up); one on the pack's own key is only that
    function landOn(e) {
      if (!shown) return;
      if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta)$/.test(e.key)) return;
      if (e.type !== 'wheel' && e.target && e.target.closest && packEl.contains(e.target)) swallow = performance.now();
      endReveal({ stay: e.key === 'Escape' });
    }
    for (const k of ['pointerdown', 'keydown', 'wheel']) addEventListener(k, landOn, { capture: true, passive: true });
    function ready() {}
    // a tear ends on a click on the stage or a press outside it (the pack's own key is not outside); Esc seals it
    stage.addEventListener('click', () => { if (G.ritual) G.ritual.finish(); });
    document.addEventListener('pointerdown', (e) => { if (G.ritual && !stage.contains(e.target) && !packEl.contains(e.target)) G.ritual.finish(); }, true);
    document.addEventListener('keydown', (e) => {
      const r = G.ritual;
      if (!r || !r.tear || e.key !== 'Escape') return;
      e.preventDefault(); e.stopPropagation(); r.reverse();
    }, true);

    // ---------- the lens: the card stands in it over its whole world, from the frame after the press ----------
    // G.fill(id) prints the lens card and G.sheet(id) its sheet; G.opened, G.stepped, G.leaving and G.closed keep the
    // address and the focus. The lens's box is read at idle while it is closed (G.lensRect), so no open reads a layout.
    // The page behind turns inert a piece at a time in idle time once the lens is open (G.inert, gallery.js), and wakes as
    // it closes, the card's own pocket first.
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const ins = $('#inspect'), insCard = $('.ins-card', ins), room = $('.room', ins), sheetEl = $('.sheet', ins);
    const I = { id: null, print: null, at: null, key: '', n: 0, pushed: false, settled: false, src: null };
    // the lens card at rest and its world poured past every corner of the room; without a GPU the room is its baked world.
    // grow: the world spreads out of the card's box over about 240 ms (a Motion ticker on the pour's radius) as the card
    // flies in, so the ground repaints behind it; reduced motion pours it whole at once
    let growing = null;
    // the screen's edge outside the world: where scrollbars are classic the page keeps its gutter (scrollbar-gutter, ui.css)
    // and the root's clay showed there as a stripe beside the world. The root takes the card's energy colour, the world's
    // own at its edges, while the lens is open; only the root restyles (background does not inherit). A root restyle
    // repaints the whole page on WebKit (70 ms on a phone's close), so it runs only where there is a gutter to paint,
    // read at idle after boot and after a resize, never in an open or a close
    let gutter = false, gutterQ = false;
    const readGutter = () => { gutterQ = false; gutter = innerWidth - root.clientWidth > 0; };
    idle(readGutter);
    addEventListener('resize', () => { if (!gutterQ) { gutterQ = true; idle(readGutter); } }, { passive: true });
    const edge = (id) => {
      const c = gutter && id && G.cards[id] ? G.cards[id].el.style.getPropertyValue('--e').trim() : '';
      if (c || root.style.backgroundColor) root.style.backgroundColor = c;
    };
    function land(grow) {
      if (!I.id || !I.print) return;
      if (I.print.band) I.print.band.style.opacity = '';
      if (!live()) { room.style.opacity = '1'; return; }
      unpour(/^inspect-/);
      if (growing) { growing(); growing = null; }
      const key = I.key, id = I.id, at = I.at, z = I.n, o = optsOf(id), r1 = Ground.far(at) + 200;
      const dur = grow ? K.tokens().spring * 1.33 : 0;
      Ground.pour(key, { card: id, rect: at, r: dur ? 0 : r1, front: 180, z, ...o });
      if (dur) {
        let t = 0;
        const tick = (dt) => {
          if (I.key !== key) return false;
          t += dt * 1000;
          const k = M.smooth(t / dur);
          Ground.pour(key, { card: id, rect: at, r: r1 * k, front: 180, z, ...o });
          return k < 1;
        };
        growing = M.add(tick);
      }
      if (Ground.driver) Ground.driver();
    }
    // open: the card is committed to the lens in the press's own task (the address, the focus, html[data-lens]); the next
    // frame shows it at the lens, drawn from its pocket (or from I.src, the element it was opened from) by one FLIP on
    // --spring, while the world pours out behind it and the sheet fades in. Nothing waits on the tail; a press finishes it
    function open(id, { push = true } = {}) {
      if (G.ritual) return;
      if (I.id) { if (id !== I.id) step(id); return; }
      const src = I.src && I.src.isConnected ? I.src : null;
      const from = src ? src.getBoundingClientRect() : G.cardRect(id);
      I.src = null;
      I.key = 'inspect-' + ++I.n;
      cue('card.lift', null, { card: id });
      rest(G.cards[id], { now: true });
      G.lensTop();
      I.at = G.lensRect();
      G.fill(id);
      ins.hidden = false;
      G.cards[id].el.style.visibility = 'hidden';
      G.sheet(id);
      ins.classList.add('open');
      root.classList.add('inspecting');
      root.dataset.lens = id; edge(id);
      G.opened(id, push);
      // the world pours (and grows out of the card's box) on the frame after the lens's first, so the lens's first raster
      // and the world's first draw never share a frame (speed review 2, 12-11: drawn together, a WebKit phone's tap showed
      // nothing for 130 to 180 ms); the card's tail and the sheet's fade start from the press's frame
      pourNext(true);
      K.tail(insCard, from, { to: I.at });
      K.fade(sheetEl, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { token: 'in' });
      // the art row under the card (gallery.js .lart, round 6) arrives with the record
      const lart = ins.querySelector('.lart');
      if (lart && !lart.hidden) K.fade(lart, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { token: 'in' });
    }
    // a step prints the next card and its sheet together, so the two never disagree; dir (-1 or 1) slides the new card
    // in from that side as a settle, which the next step finishes before it starts its own. The last card's world goes
    // with it and the new one pours on the next frame, as an open's does
    function step(id) {
      const { cards } = G;
      const dir = arguments.length > 1 ? arguments[1] : 0; // the side the card comes from (-1 or 1); kept off the signature, a site anchor
      if (!I.id || !cards[id] || id === I.id) return;
      cue('card.step', null, { card: id });
      cards[I.id].el.style.visibility = '';
      G.fill(id);
      G.sheet(id);
      cards[id].el.style.visibility = 'hidden';
      root.dataset.lens = id; edge(id);
      I.key = 'inspect-' + ++I.n;
      unpour(/^inspect-/);
      G.stepped(id);
      pourNext(false);
      // transform only: an opacity on the lens card's masked layers makes WebKit render the whole stack offscreen each frame.
      // On a fine pointer only: on a phone the slide re-rasters the large layered card mid-tail, a 50 to 100 ms frame in
      // every step on WebKit (speed review 2); there the new card lands in place, its swipe the direction
      if (dir && fine.matches) K.fade(insCard, [{ transform: `translateX(${dir * 24}px)` }, { transform: 'none' }], { token: 'in' });
    }
    // the world of the lens's card, on the frame after the lens's own (the first rAF runs in that frame, the second in the
    // next); a close in between pours nothing, and a later step's own call pours its card. grow: an open's world spreads
    // out of the card's box (land)
    function pourNext(grow) {
      const key = I.key;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!I.id) return;
        if (I.key === key) land(grow);
        I.settled = true;
        G.inert(true);
      }));
    }
    // close: the lens goes in the press's own task and the wall card is drawn home from the lens's box over --t-out
    function close(fromPop) {
      if (!I.id) return;
      const id = I.id, at = I.at;
      // the card's home is read now, while the layout is clean (after the writes below it would force one: 160 ms on WebKit)
      const home = G.cardRect(id);
      cue('card.close');
      ins.classList.remove('open');
      G.leaving(fromPop);
      if (growing) { growing(); growing = null; }
      unpour(/^inspect-/);
      Ground.remove('lens');
      insCard.replaceChildren();
      ins.hidden = true;
      ins.dataset.side = 'front';
      room.style.opacity = '';
      I.id = null; I.print = null; I.settled = false; I.src = null;
      // the card shows in its pocket, the pocket and #behind wake now and the rest of the page a piece at a time in idle
      // time after it; the card takes the focus back
      const el = G.cards[id].el;
      el.style.visibility = '';
      root.classList.remove('inspecting');
      delete root.dataset.lens; edge(null);
      G.closed(id);
      // the focus goes back the frame after this one paints: a focus (and anything a page hangs on it) after the writes
      // above would lay the page out in this task
      if (K && K.afterPaint) K.afterPaint(() => G.refocus(id)); else setTimeout(() => G.refocus(id), 0);
      // on a fine pointer only: a phone's wall card drawn from the lens's size re-rasters its masked rim at 1.7x on WebKit
      // (harness lens-close 169 ms to the next paint against 38 without it)
      if (at && home && fine.matches) K.tail(el, at, { to: home, ms: K.tokens().out });
    }
    // The lens is printed once at idle after boot, unseen, so the first open pays for no first-time work (its style,
    // layout, type shaping, code paths and canvas): the first card's copy and sheet are written into the closed lens and
    // its print drawn on the next frame, then the copy and the print go. The sheet stays, as it does after a close.
    let lensWarm = false;
    function warmLens() {
      if (lensWarm || I.id || G.ritual || !ins.hidden) return;
      lensWarm = true;
      const id = Object.keys(G.cards)[0];
      G.fill(id, { hi: false }); // the rest cut: an unseen print fetches nothing new
      G.sheet(id);
      insCard.getBoundingClientRect();
      // and shown once inside this task at opacity 0, so the style of a shown lens is computed once too; no
      // frame paints it, and nothing in it can take focus between the two lines
      ins.style.opacity = '0'; ins.hidden = false; getComputedStyle(insCard).visibility;
      ins.hidden = true; ins.style.opacity = ''; getComputedStyle(insCard).visibility;
      I.id = null; I.print = null;
      if (live() && Ground.driver) Ground.driver();
      requestAnimationFrame(() => requestAnimationFrame(() => { if (I.id) return; Ground.remove('lens'); insCard.replaceChildren(); }));
    }
    // At idle after boot: the world canvas and the shared canvas take the viewport's size once, so no open allocates
    // them; then the lens is printed once
    {
      let tries = 0;
      const boot = () => {
        if (live() && Ground.prewarm && Ground.prewarm([])) { if (Ground.driver) Ground.driver(); idle(warmLens); return; }
        if (++tries < 40) setTimeout(boot, 250);
      };
      idle(boot);
    }

    return { printOf, measure, size, write, aim, rest, openPack, ready, reveal, endReveal, I, lift: { open, step, close, land } };
  };
})();
