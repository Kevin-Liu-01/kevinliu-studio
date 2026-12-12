// The rituals, the rituals lane's: a print's state and the moments a person triggers. Each lands its end state on the next
// paint (Kevin, 12-10: "make every single operation, frontend interaction/transition/animation, battle operation, etc 100x
// faster"; motion.js keeps only what nobody waits on). gallery.js owns the state and the wiring and calls these:
//   print     printOf, write, aim, rest: a tiltable print (tilt, rise, flip, the hand's lamp), written as the input arrives
//   lift      open, step, close: the card stands in the lens in the frame after the press, its whole world on the next
//   pack      a press adds its three cards at once, cheapest first; a drag tears the strip along the crimp with the hand,
//             and a release past 55% adds them while one under it seals the packet again (so does Esc)
//   ready     at idle: the next pack's well cards wait unseen in their wells, and the tear's packet on the stage
// The work a moment needs is done before it: the lens is printed once at idle after boot, every card's box and size are
// read at idle (gallery.js measure), and the world canvas takes the viewport's size at idle. Reduced motion takes the same
// path. Rituals(G) is called once by gallery.js with its shared state G; everything here reads G at call time.
(function () {
  'use strict';
  globalThis.Rituals = function (G) {
    const { Ground, Motion: M } = globalThis;
    const root = document.documentElement;
    const { $, $$, say, cue, and, optsOf, rectOf, titleOf } = G;
    const { clamp } = M;
    const LAMP = 0.8; // the hand's lamp on a turned print's ground (write())
    const stage = $('#stage');
    const live = () => !!(Ground && Ground.available);
    const LEAN = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4;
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
      // at most 8 degrees, toward the hand
      let ry = (u - 0.5) * 2 * 8, rx = -(v - 0.5) * 2 * 8;
      const m = Math.hypot(rx, ry);
      if (m > 8) { rx *= 8 / m; ry *= 8 / m; }
      p.to.rx = rx; p.to.ry = ry;
      p.to.lu = u; p.to.lv = v; p.to.lz = 1;
      p.gu = u; p.gv = v;
    }
    function rest(p) { p.to.rx = 0; p.to.ry = 0; p.to.rise = 0; p.to.lz = 0; p.to.lu = 0.5; p.to.lv = 0.4; write(p); }

    // ---------- the pack ----------
    const packEl = $('#pack');
    const packOff = () => packEl.getAttribute('aria-disabled') === 'true'; // full: focusable, its reason in its name
    // The three cards a pack will hold, drawn without spending the draw: the pack's draw is seeded and counted, so
    // peeking restores the count (ready() puts their well cards in place before the press)
    function peek() { const S = G.S, n = S.packs; const ids = G.draw ? G.draw() : null; S.packs = n; return ids; }
    // The packet a tear plays on: a copy of the tile's packet at the tile's size. One waits on the stage at 0.001 (under
    // half a level on any pixel), so its layers are rasterized before the drag, which only places it. Its packet never
    // eases its scale: a press's 0.97 is taken as it stands.
    let spare = null;
    function packet(w) {
      if (spare) { const s = spare; spare = null; if (s.w === w) return s.el; s.el.remove(); }
      const g = document.createElement('div');
      g.className = 'ghost';
      g.style.cssText = `width:${w}px;--card:${w}px;--r:max(3px, calc(${w}px * .048));border:1px solid transparent`;
      const k = $('.pk', packEl).cloneNode(true);
      k.style.perspective = Math.round(w * 3) + 'px';
      g.append(k);
      const sheen = document.createElement('b');
      sheen.className = 'sheen';
      $('.strip', g).append(sheen);
      return g;
    }
    // The next pack waits ready whenever one could open: its well cards and the tear's packet are cut and laid out at idle
    // (after boot and after every team change), so no press, tap or key pays for them. A full team needs no pack, so they go.
    let readying = false;
    function ready() {
      if (readying) return;
      readying = true;
      idle(() => {
        readying = false;
        if (G.ritual) { ready(); return; }
        if (packOff() || LEAN) { // kevinliu.studio phone memory (scripts/phone-memory.mjs)
          if (G.premini) G.premini(null);
          if (spare) { spare.el.remove(); spare = null; }
          return;
        }
        // the packet's width first, from a clean layout, then the well cards in an idle period of their own
        const w = packEl.getBoundingClientRect().width;
        if (w && !(spare && spare.w === w)) {
          if (spare) spare.el.remove();
          const el = packet(w);
          el.style.opacity = '0.001';
          stage.append(el);
          spare = { w, el };
        }
        idle(() => { if (!packOff() && !G.ritual && G.premini) G.premini(peek()); });
      });
    }
    function ghostPack() {
      const pk = $('.pk', packEl);
      // every read before any write
      const r = rectOf(packEl);
      const scale = getComputedStyle(pk).scale, lifted = packEl.classList.contains('lift');
      const g = packet(r.w);
      g.className = 'ghost' + (lifted ? ' pack lift' : '');
      g.style.opacity = '';
      g.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
      $('.pk', g).style.scale = scale; // a press holds the packet at 0.97; the tear starts there
      if (!g.isConnected) stage.append(g);
      packEl.classList.add('open');
      stage.classList.add('on');
      return { el: g, r, segs: $$('.strip i', g), sheen: $('.strip .sheen', g), p: 0, dir: 1, dy: 0 };
    }
    function dropGhost(P) {
      P.el.remove(); packEl.classList.remove('open'); stage.classList.remove('on');
      ready();
    }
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
    // pointer tear on the tile: after 3 px the strip follows the hand; a release past 55% opens the pack, one under it (or
    // Esc, or a cancel) seals the packet again. A press that never moves opens it.
    {
      let st = null;
      // the tear holds G.ritual while the hand drives it: Esc seals, any other end (a press elsewhere, Gallery.finish) opens
      const settle = (s, open) => {
        if (s.done) return;
        s.done = true;
        if (G.ritual === s.R) G.ritual = null;
        if (st === s) st = null;
        dropGhost(s.P);
        cue(open ? 'pack.rip' : 'pack.reseal', packEl);
        if (open) openPack({ torn: true });
      };
      packEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || packOff() || G.ritual) return;
        st = { id: e.pointerId, x: e.clientX, y: e.clientY, P: null };
      });
      packEl.addEventListener('pointermove', (e) => {
        if (!st || e.pointerId !== st.id) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (!st.P) {
          if (Math.hypot(dx, dy) <= 3) return;
          if (Math.abs(dy) > Math.abs(dx) && e.pointerType !== 'mouse') { st = null; return; } // yield to scroll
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
        if (!s.P) { if (!cancel) openPack(); return; }
        settle(s, !cancel && s.P.p > 0.55);
      };
      packEl.addEventListener('pointerup', (e) => end(e, false));
      packEl.addEventListener('pointercancel', (e) => end(e, true));
      packEl.addEventListener('click', (e) => { if (e.detail === 0) openPack(); });
      packEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPack(); } });
    }
    // A pack's cards join your team at once, cheapest first, costliest last; the last that completes the team forms the
    // rival with it. o.ids: these cards instead of a draw (the judges' scripts deal every card this way).
    function openPack(o = {}) {
      if (G.ritual) return;
      if (G.S.you.length >= G.SIZE) { say('Open Pack: Team Full'); return; }
      const dealt = Array.isArray(o.ids) && o.ids.length && o.ids.every((id) => G.cards[id]) ? o.ids.slice(0, G.SIZE) : null;
      const ids = dealt || G.draw();
      if (!ids) return;
      // the dock is written once for the three (and the rival they complete), not once a card
      ids.forEach((id) => G.add(id, { silent: true, rival: false, batch: true }));
      // the pack sounds once, at its press: the rip a press tore at 1b374cf6 (a tear's own release sent it already), then
      // its whole sequence of cues from the press (r4/sound packCues); the line and the cues name the pack first, then the
      // rival it completes
      if (!o.torn) cue('pack.rip', packEl);
      cue('pack.reveal', packEl, { cost: Math.max(...ids.map((id) => G.cost(id))), n: ids.length, base: G.S.you.length - ids.length });
      say(`Pack: ${and(ids.map(titleOf))}, ${G.spent()} of ${G.BUDGET} inks`);
      if (G.S.you.length === G.SIZE) G.formRival(); else G.teamChanged();
    }
    // a tear ends on a click on the stage or a press outside it (the pack's own tile is not outside); Esc seals it
    stage.addEventListener('click', () => { if (G.ritual) G.ritual.finish(); });
    document.addEventListener('pointerdown', (e) => { if (G.ritual && !stage.contains(e.target) && !packEl.contains(e.target)) G.ritual.finish(); }, true);
    document.addEventListener('keydown', (e) => {
      const r = G.ritual;
      if (!r || !r.tear || e.key !== 'Escape') return;
      e.preventDefault(); e.stopPropagation(); r.reverse();
    }, true);

    // ---------- the lens: the card stands in it over its whole world, from the frame after the press ----------
    // G.fill(id) prints the lens card and G.dress(id) its sheet and its ground; G.opened, G.stepped, G.leaving and G.closed keep the
    // address and the focus. The lens's box is read at idle while it is closed (G.lensRect), so no open reads a layout.
    // The page behind turns inert a piece at a time in idle time once the lens is open (G.inert, gallery.js), and wakes as
    // it closes, the card's own pocket first.
    const ins = $('#inspect'), insCard = $('.ins-card', ins), room = $('.room', ins);
    // The lifted card's pocket shows nothing while the lens holds it, by opacity: visibility is inherited, so hiding it
    // restyled every part of the card (7 to 9 ms of a close with the CPU slowed 4x, fix3 closeparts.mjs); opacity is
    // the card's own. The closed lens stays laid out and unseen (ui.css .inspect[hidden], visibility, as at 1b374cf6).
    const I = { id: null, print: null, at: null, key: '', n: 0, pushed: false, settled: false, shown: false };
    // the closed lens is out of the accessibility tree as well as unseen (ui.css .inspect[hidden])
    const shown = (on) => { ins.hidden = !on; if (on) ins.removeAttribute('aria-hidden'); else ins.setAttribute('aria-hidden', 'true'); };
    if (ins.hidden) ins.setAttribute('aria-hidden', 'true');
    // The frame after the press's own. An open or a close changes nothing in the press's frame, as at 1b374cf6, whose press
    // frame showed nothing either: that frame already pays for the hover, the press and the hit tests, and a lens shown or
    // taken away in it carried the whole lens card's style, layout and raster to its paint (fix3 review: a click's next
    // paint 8.7 to 16.5 ms on Chromium, a WebKit phone's 31 to 47, its close 20 to 94). The answer is whole on the next
    // frame: the card over its world from the second frame and its sheet on the third, where 1b374cf6's lift settled at
    // 696 ms; the close whole on the second, where 1b374cf6's card flew home in 278.
    const after = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
    // the lens card at rest and its world poured past every corner of the room; without a GPU the room is its baked world
    function land() {
      if (!I.id || !I.print) return;
      if (I.print.band) I.print.band.style.opacity = '';
      if (!live()) { room.style.opacity = '1'; return; }
      unpour(/^inspect-/);
      Ground.pour(I.key, { card: I.id, rect: I.at, r: Ground.far(I.at) + 200, front: 180, z: I.n, ...optsOf(I.id) });
      if (Ground.driver) Ground.driver();
    }
    // An open spreads its work over three frames after the press's, as 1b374cf6's did, so no frame lays out or rasters two
    // of them: the card in the lens (and its pocket's hidden), then the sheet, its tray and the card's live ground (its
    // poster shows until then, the same pixels), then its world. A card's own page and the judges' tools open at once
    // (instant), as at 1b374cf6.
    function open(id, { push = true, instant = false } = {}) {
      if (G.ritual) return;
      if (I.id) { if (id !== I.id) step(id); return; }
      const key = (I.key = 'inspect-' + ++I.n);
      I.id = id; I.print = null; I.shown = false; I.settled = false;
      // the press's own frame puts a mouse's hover tilt down, as 1b374cf6's did, the one change it shows; a key's open,
      // with no tilt to put down, writes nothing there (the write alone cost Enter's frame 4.6 to 8.1 ms on Chromium)
      if (!instant) { cue('card.lift', null, { card: id }); if (G.cards[id].box) rest(G.cards[id]); }
      const go = () => {
        if (I.key !== key) return;
        show(I.id, push);
        requestAnimationFrame(() => {
          if (I.key !== key) return;
          G.dress(I.id);
          ins.classList.add('open');
          requestAnimationFrame(() => pour(key));
        });
      };
      if (instant) go(); else after(go);
    }
    function show(id, push) {
      const p = G.cards[id];
      // the pocket's card hides in this frame, so its hover tilt is put down after the frame's paint: done here, it
      // restyled the hidden card's ~180 parts in the frame that shows the lens (fix3 trace-op INV: .turned, .lift .rim .spec)
      requestAnimationFrame(() => setTimeout(() => { if (I.id === id) rest(p); }));
      G.lensTop();
      I.at = G.lensRect();
      G.fill(id);
      shown(true);
      I.shown = true;
      p.el.style.opacity = '0';
      root.classList.add('inspecting');
      G.opened(id, push);
    }
    // a step prints the next card and its sheet together, so the two never disagree; the last card's world stays until
    // the new one replaces it on the next frame (land), so no frame shows the lens without a world. A step before the lens
    // has shown its first card only changes which card that will be.
    function step(id) {
      const { cards } = G;
      cue('card.step', null, { card: id });
      if (!I.shown) { I.id = id; return; }
      cards[I.id].el.style.opacity = '';
      G.fill(id);
      G.dress(id);
      ins.classList.add('open');
      cards[id].el.style.opacity = '0';
      I.key = 'inspect-' + ++I.n;
      G.stepped(id);
      const key = I.key;
      requestAnimationFrame(() => requestAnimationFrame(() => pour(key)));
    }
    // the world of the lens's card (a close in between pours nothing, and a later step's own call pours its card)
    function pour(key) {
      if (!I.id) return;
      if (I.key === key) land();
      I.settled = true;
      G.inert(true);
    }
    // A close is the visitor's at once (no key reaches the lens, the address goes back) and on screen on the next frame
    // (verify C17): the lens hides with its sheet, and its world and its ground go. The card shows in its pocket, the dock
    // comes back and the page wakes on the frame after (G.closed), and the lens's copy is taken out unseen after that,
    // unless the lens opened again first. Measured with the CPU unthrottled (fix3 refix closev, 10 closes a side): the
    // press's frame 10.2 ms on Chromium against 8.7 at 1b374cf6 (whose card then flew home for 533 ms), a WebKit phone's
    // 17 against 74; with the card shown in its pocket and the dock back in the same frame it was 12.7, and with the lens
    // at opacity 0 instead of hidden 12.7 too. A close before the lens has shown its card has nothing to undo, and sounds
    // nothing (1b374cf6).
    function close(fromPop) {
      if (!I.id) return;
      const id = I.id, n = I.n, was = I.shown;
      I.id = null; I.print = null; I.settled = false; I.shown = false; I.key = '';
      if (!was) return;
      cue('card.close');
      ins.classList.remove('open');
      shown(false);
      unpour(/^inspect-/);
      Ground.remove('lens');
      G.leaving(fromPop);
      after(() => {
        if (I.id !== id) G.cards[id].el.style.opacity = '';
        if (I.id || I.n !== n) return; // opened again: that open shows the lens on its own frame
        root.classList.remove('inspecting');
        // the pocket and #behind wake now and the rest of the page a piece at a time after it; the card takes the focus back
        G.closed(id);
        requestAnimationFrame(() => setTimeout(() => {
          if (I.id || I.n !== n) return;
          insCard.replaceChildren();
          ins.dataset.side = 'front';
          room.style.opacity = '';
        }, 0));
      });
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
      G.dress(id);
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

    return { printOf, measure, size, write, aim, rest, openPack, ready, I, lift: { open, step, close, land } };
  };
})();
