// The card page's stand card is the lens's live card (BRIEF 8A, "the same live card as the lens (tilt and printings)"):
//   tilt       a fine pointer turns it toward the hand in the input's own task, at most 8 degrees, with the subject's and
//              the front effect's parallax, the gloss and the rim's polish, as the rounds' rituals.js print writes them;
//              the hand leaving springs it home on the gesture spring (Kit.spring in /ex/motion.js: stiffness 900,
//              damping 60, mass 1, a step that crosses home lands there). Touch, the Machine view and reduced motion keep
//              it still.
//   printings  a press on one of its art keys prints that art on it (the rounds' printings.js, from the page's own
//              #cp-prints record, so the page never loads all of media.gen.js); the key's pressed state is committed in
//              the press's task, and printings.js is fetched at idle so the art lands in the same frame.
const stand = document.querySelector('.cardpage .stand');
const card = stand && stand.querySelector(':scope > .card');
const doc = document.documentElement;
const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const idle = (fn) => (self.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

if (card && stand.dataset.motion) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s) => card.querySelector(s);
  const $$ = (s) => [...card.querySelectorAll(s)];
  const P = {
    body: $('.body'), art: $('.art'), obj: !!$('.art.obj'), pop: !!$('.pop.art'), glw: $('.face > .glw'), glare: $('.glare'),
    fx: $$('.fx'), spec: $$('.rim .spec, .gl > .tw'), rx: 0, ry: 0, lz: 0, gu: 0.5, gv: 0.4, w: 0, h: 0, box: null,
  };
  let motion = null, home = null;
  const write = () => {
    const { rx, ry, lz, w, h } = P;
    const still = Math.abs(rx) + Math.abs(ry) < 0.001;
    if (P.body) P.body.style.transform = still ? '' : `perspective(${Math.round(4 * w)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    if (card.classList.contains('turned') === still) card.classList.toggle('turned', !still);
    const sx = Math.sin((ry * Math.PI) / 180), sy = Math.sin((rx * Math.PI) / 180);
    if (P.art) {
      const up = P.obj ? clamp(Math.hypot(rx, ry) / 8) : 0;
      P.art.style.transform = still ? '' : `translate3d(${(0.03 * w * sx).toFixed(2)}px, ${(-0.03 * w * (sy + up)).toFixed(2)}px, 0)`;
      if (P.glw) P.glw.style.transform = P.art.style.transform;
      if (P.obj && !P.pop) P.art.style.filter = still || up < 0.01 ? '' : `drop-shadow(0 ${(0.024 * w * up).toFixed(2)}px ${(0.03 * w * up).toFixed(2)}px rgb(0 0 0 / ${(0.3 * up).toFixed(3)}))`;
    }
    for (const n of P.fx) n.style.transform = still ? '' : `translate3d(${(0.04 * w * sx).toFixed(2)}px, ${(-0.04 * w * sy).toFixed(2)}px, 0)`;
    if (P.glare) {
      const op = 0.7 * clamp(lz);
      P.glare.style.opacity = op.toFixed(3);
      P.glare.style.transform = `translate3d(${((P.gu - 0.5) * w).toFixed(1)}px, ${((P.gv - 0.5) * h).toFixed(1)}px, 0)`;
      const f = P.glare.closest('.face');
      if (f && f.classList.contains('lit') !== op >= 0.0005) f.classList.toggle('lit', op >= 0.0005);
    }
    for (const n of P.spec) n.style.transform = still ? '' : `translate3d(${(0.3 * w * clamp(ry / 8, -1, 1)).toFixed(2)}px, ${(0.3 * w * clamp(rx / 8, -1, 1)).toFixed(2)}px, 0)`;
  };
  const live = () => fine.matches && !reduce.matches && doc.dataset.mode !== 'machine';
  // the card's box, read as the hand arrives (before any write) and again only after a scroll or a resize
  const stale = () => { P.box = null; };
  addEventListener('scroll', stale, { passive: true });
  addEventListener('resize', stale);
  card.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || !live()) return;
    if (!motion) motion = load(stand.dataset.motion).catch(() => null);
  });
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !live()) return;
    if (!P.box) { const r = card.getBoundingClientRect(); P.box = r; P.w = card.offsetWidth; P.h = card.offsetHeight; }
    home = null;
    const u = clamp((e.clientX - P.box.left) / P.box.width), v = clamp((e.clientY - P.box.top) / P.box.height);
    let ry = (u - 0.5) * 16, rx = -(v - 0.5) * 16;
    const m = Math.hypot(rx, ry);
    if (m > 8) { rx *= 8 / m; ry *= 8 / m; }
    Object.assign(P, { rx, ry, lz: 1, gu: u, gv: v });
    write();
  });
  card.addEventListener('pointerleave', () => {
    if (!P.rx && !P.ry) return;
    P.lz = 0; P.gu = 0.5; P.gv = 0.4;
    const K = globalThis.Kit, Mo = globalThis.Motion;
    if (!K || !Mo || reduce.matches || Math.abs(P.rx) + Math.abs(P.ry) < 0.05) { P.rx = 0; P.ry = 0; write(); return; }
    const sx = { x: P.rx, v: 0 }, sy = { x: P.ry, v: 0 }, tok = (home = {});
    write();
    Mo.add((dt) => {
      if (home !== tok) return false;
      const a = K.spring(sx, 0, dt), b = K.spring(sy, 0, dt);
      P.rx = sx.x; P.ry = sy.x; write();
      if (!a && !b) { home = null; return false; }
      return true;
    });
  });
  // the Machine view or reduced motion turning on mid-tilt sets the card home in the same task
  const flat = () => { if (!live() && (P.rx || P.ry)) { home = null; P.rx = 0; P.ry = 0; P.lz = 0; write(); } };
  reduce.addEventListener('change', flat);
  new MutationObserver(flat).observe(doc, { attributes: true, attributeFilter: ['data-mode'] });
}

const arts = stand && stand.querySelector('.cp-arts');
const rec = document.getElementById('cp-prints');
if (card && arts && rec) {
  const id = card.dataset.id;
  let ready = null;
  const boot = () => {
    if (!ready) {
      const M = (globalThis.MEDIA = globalThis.MEDIA || { media: {} });
      M.media = M.media || {};
      M.media[id] = Object.assign({}, M.media[id], { printings: JSON.parse(rec.textContent || 'null') });
      ready = load(arts.dataset.src).then(() => globalThis.PRINTINGS).catch(() => { ready = null; return null; });
    }
    return ready;
  };
  const print = (PR, label) => PR && PR.apply(card, id, label);
  arts.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-art]');
    if (!b) return;
    for (const k of arts.querySelectorAll('button[data-art]')) k.setAttribute('aria-pressed', String(k === b));
    const PR = globalThis.PRINTINGS;
    if (PR) print(PR, b.dataset.art);
    else boot().then((P) => { if (b.getAttribute('aria-pressed') === 'true') print(P, b.dataset.art); });
  });
  if (document.readyState === 'complete') idle(boot); else addEventListener('load', () => idle(boot), { once: true });
}
