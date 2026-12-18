// The battle's stage: one 2D canvas, drawn every frame while the page is visible. It owns the camera, the two stages
// (the Arena: a stadium floor with a platform for each side; the Mat: a playmat on a table where each card projects its
// fighter as a hologram), the fighters, the particles and the screen's light (flashes, shake, vignette, letterbox).
//
// Time: everything that animates runs on the scene's clock, which the battle speed (1x, 2x, 3x) and the rush (held
// Space or a press on the stage) multiply and a hit-stop freezes, so an effect, a wait and a camera move all keep step.
// Idle life (breathing, the camera's drift, dust in the light) runs on real time, so 3x never looks frantic.
import { THEMES, disc, rgba, mix } from './palette.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  linear: (t) => t,
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t * t * t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  expo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
};
/** A seeded random stream (mulberry32), so a battle's stage dressing is the same on every visit. */
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function hexPath(ctx, x, y, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = rot + (i * TAU) / 6; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}
function starPath(ctx, x, y, r, points = 4, inner = 0.32, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points, rr = i % 2 ? r * inner : r;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

// ---------------------------------------------------------------- sprites made once
const glowCache = new Map();
/** A soft round light of a colour, 128 px, drawn scaled: the base of every glow, orb and bloom. */
function glowSprite(color) {
  let s = glowCache.get(color);
  if (s) return s;
  s = canvas(128, 128);
  const g = s.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, rgba(mix(color, '#ffffff', 0.7), 1)); r.addColorStop(0.18, rgba(color, 0.85)); r.addColorStop(0.5, rgba(color, 0.22)); r.addColorStop(1, rgba(color, 0));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowCache.set(color, s);
  return s;
}

/** A fighter's picture and the layers made from it once: a white silhouette (the hit flash and the materialize), a glow
 *  of its discipline's colour around it, and its reflection on a polished floor, faded. */
function dress(img, color) {
  const max = 420, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const white = canvas(w, h), wg = white.getContext('2d');
  wg.drawImage(img, 0, 0, w, h); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#fff'; wg.fillRect(0, 0, w, h);
  const tint = canvas(w, h), tg = tint.getContext('2d');
  tg.drawImage(img, 0, 0, w, h); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = color; tg.fillRect(0, 0, w, h);
  const pad = 36, glow = canvas(w + pad * 2, h + pad * 2), gg = glow.getContext('2d');
  gg.shadowColor = color; gg.shadowBlur = 28; gg.shadowOffsetX = 10000;
  gg.drawImage(tint, pad - 10000, pad); gg.drawImage(tint, pad - 10000, pad);
  const refl = canvas(w, Math.round(h * 0.6)), rg = refl.getContext('2d');
  rg.save(); rg.translate(0, h); rg.scale(1, -1); rg.drawImage(img, 0, 0, w, h); rg.restore();
  rg.globalCompositeOperation = 'destination-in';
  const fade = rg.createLinearGradient(0, 0, 0, refl.height); fade.addColorStop(0, 'rgba(0,0,0,0.55)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  rg.fillStyle = fade; rg.fillRect(0, 0, w, refl.height);
  return { white, tint, glow, pad: pad / w, refl };
}

// ---------------------------------------------------------------- the fighter on the stage
class Actor {
  constructor(side, fighter, img, cardImg) {
    this.side = side; this.id = fighter.id; this.def = fighter;
    this.d1 = disc(fighter.disciplines[0]); this.d2 = disc(fighter.disciplines[1] ?? fighter.disciplines[0]);
    this.img = img; this.cardImg = cardImg ?? img;
    this.layers = dress(img, this.d1.glow);
    this.aspect = img.naturalWidth / img.naturalHeight;
    this.phase = Math.random() * TAU;
    // animated
    this.x = 0; this.y = 0; this.sx = 1; this.sy = 1; this.rot = 0; this.alpha = 1; this.flash = 0; this.white = 0; this.glowA = 0.4;
    this.grow = 1; this.lift = 0; this.guard = 0; this.status = null; this.visible = true; this.down = false; this.card = null;
  }
}

export class Scene {
  constructor(el, { reduced = false } = {}) {
    this.el = el;
    this.ctx = el.getContext('2d', { alpha: false });
    this.reduced = reduced;
    this.mode = 'arena';
    this.theme = THEMES[0];
    this.seed = 1;
    this.speed = 1; this.rush = false;
    this.t = 0; this.idle = 0; this.freeze = 0;
    this.anims = []; this.timers = [];
    this.parts = []; this.beams = [];
    this.actors = { player: null, rival: null };
    this.bench = { player: [], rival: [] };
    this.cam = { x: 0, y: 0, z: 1, tx: 0, ty: 0, tz: 1, trauma: 0, k: 5 };
    this.screen = { flash: 0, flashColor: '#ffffff', dim: 0, bars: 0, lines: 0, linesColor: '#ffffff', tint: 0, tintColor: '#000000' };
    this.insets = { top: 0, bottom: 0 };
    this.W = 0; this.H = 0; this.dpr = 1;
    this.bg = null;
    this.running = false;
    this.last = 0;
    new ResizeObserver(() => this.resize()).observe(el);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.last = performance.now(); });
    this.resize();
  }

  // ---------------------------------------------------------------- set up
  setMode(mode) { this.mode = mode; this.bg = null; this.layout(); }
  setSeed(seed) { this.seed = seed >>> 0; this.theme = THEMES[this.seed % THEMES.length]; this.bg = null; }
  setInsets(top, bottom) { if (top === this.insets.top && bottom === this.insets.bottom) return; this.insets = { top, bottom }; this.layout(); this.bg = null; }
  actor(side) { return this.actors[side]; }
  /** A fighter dressed for the stage, not yet on it. */
  make(side, fighter, img, cardImg) { const a = new Actor(side, fighter, img, cardImg); a.visible = false; return a; }
  /** Puts a fighter in a side's spot (hidden until it enters). */
  use(side, a) { this.actors[side] = a; return a; }
  setBench(side, list) { this.bench[side] = list; }

  resize() {
    const r = this.el.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1) * (r.width * r.height > 2.4e6 ? 0.85 : 1);
    this.W = r.width; this.H = r.height; this.dpr = dpr;
    this.el.width = Math.round(r.width * dpr); this.el.height = Math.round(r.height * dpr);
    this.layout();
    this.bg = null;
    this.draw(0);
  }
  /** Where each side stands, in CSS px of the stage: its foot, and the box its picture fits in. */
  layout() {
    const { W, H } = this, top = this.insets.top, A = Math.max(120, H - top - this.insets.bottom);
    const wide = W / A > 1.15;
    this.wide = wide;
    if (this.mode === 'mat') {
      this.horizon = top - A * 0.1;
      this.spots = wide
        ? { rival: { x: W * 0.6, y: top + A * 0.42, bw: W * 0.17, bh: A * 0.3, card: A * 0.25 }, player: { x: W * 0.4, y: top + A * 0.9, bw: W * 0.22, bh: A * 0.36, card: A * 0.31 } }
        : { rival: { x: W * 0.68, y: top + A * 0.48, bw: W * 0.34, bh: A * 0.24, card: A * 0.19 }, player: { x: W * 0.36, y: top + A * 0.88, bw: W * 0.44, bh: A * 0.3, card: A * 0.24 } };
    } else {
      this.horizon = top + A * (wide ? 0.34 : 0.3);
      this.spots = wide
        ? { rival: { x: W * 0.69, y: top + A * 0.56, bw: W * 0.27, bh: A * 0.36 }, player: { x: W * 0.3, y: top + A * 0.95, bw: W * 0.36, bh: A * 0.52 } }
        : { rival: { x: W * 0.67, y: top + A * 0.5, bw: W * 0.5, bh: A * 0.27 }, player: { x: W * 0.34, y: top + A * 0.93, bw: W * 0.62, bh: A * 0.4 } };
    }
  }
  /** A side's points on the stage: its foot, the middle of its body and its top, and the size it is drawn at. */
  at(side) {
    const s = this.spots[side], a = this.actors[side];
    const asp = a ? a.aspect : 1;
    let h = s.bh, w = h * asp;
    if (w > s.bw) { w = s.bw; h = w / asp; }
    const lift = this.mode === 'mat' ? s.card * 0.32 : 0;
    const fx = s.x + (a?.x ?? 0), fy = s.y - lift + (a?.y ?? 0);
    return { x: fx, y: fy, w, h, cx: fx, cy: fy - h * 0.5, top: fy - h, s };
  }

  // ---------------------------------------------------------------- the clock
  get rate() { return this.speed * (this.rush ? 3.5 : 1); }
  /** Resolves after `ms` of scene time. */
  wait(ms) { return new Promise((res) => this.timers.push({ at: this.t + ms / 1000, res })); }
  /** Runs fn(k) every frame for `ms` of scene time, k eased from 0 to 1; resolves at the end. */
  anim(ms, fn, e = ease.out) {
    return new Promise((res) => {
      if (ms <= 0) { fn(1); res(); return; }
      this.anims.push({ t0: this.t, d: ms / 1000, fn, e, res });
    });
  }
  hitstop(ms) { if (!this.reduced) this.freeze = Math.max(this.freeze, ms / 1000); }
  start() {
    if (this.running) return;
    this.running = true; this.last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      requestAnimationFrame(loop);
      if (document.hidden) return;
      const real = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(real);
      this.draw(real);
    };
    requestAnimationFrame(loop);
  }
  step(real) {
    this.idle += real;
    let dt = real * this.rate;
    if (this.freeze > 0) { this.freeze -= real; dt = 0; }
    this.t += dt;
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i], k = clamp((this.t - a.t0) / a.d, 0, 1);
      a.fn(a.e(k));
      if (k >= 1) { this.anims.splice(i, 1); a.res(); }
    }
    for (let i = this.timers.length - 1; i >= 0; i--) if (this.t >= this.timers[i].at) { this.timers[i].res(); this.timers.splice(i, 1); }
    // the camera eases toward its target; the shake decays
    const c = this.cam, f = 1 - Math.exp(-c.k * real * Math.max(1, this.rate * 0.7));
    c.x = lerp(c.x, c.tx, f); c.y = lerp(c.y, c.ty, f); c.z = lerp(c.z, c.tz, f);
    c.trauma = Math.max(0, c.trauma - real * 1.7);
    const sc = this.screen;
    sc.flash = Math.max(0, sc.flash - real * 4.5 * Math.max(1, this.rate * 0.6));
    sc.lines = Math.max(0, sc.lines - real * 1.6);
    for (const a of Object.values(this.actors)) if (a) a.flash = Math.max(0, a.flash - dt * 7);
    this.stepParts(dt, real);
    this.ambient(real);
  }

  // ---------------------------------------------------------------- camera and screen
  camWide() { const c = this.cam; c.tx = 0; c.ty = 0; c.tz = 1; c.k = 3.2; }
  /** Leans the camera toward a side (or between both when side is null), at a zoom. */
  camFocus(side, z = 1.1, k = 4.5) {
    const c = this.cam;
    if (this.reduced) return;
    if (!side) { c.tx = 0; c.ty = 0; c.tz = z; c.k = k; return; }
    const p = this.at(side);
    c.tx = (p.cx - this.W / 2) * 0.38; c.ty = (p.cy - this.H / 2) * 0.3; c.tz = z; c.k = k;
  }
  shake(amount) { if (!this.reduced) this.cam.trauma = clamp(this.cam.trauma + amount, 0, 1); }
  flash(color = '#ffffff', a = 0.8) { this.screen.flashColor = color; this.screen.flash = this.reduced ? a * 0.35 : a; }
  speedLines(color = '#ffffff', a = 1) { if (!this.reduced) { this.screen.lines = a; this.screen.linesColor = color; } }
  bars(on, ms = 320) { const from = this.screen.bars, to = on ? 1 : 0; return this.anim(ms, (k) => { this.screen.bars = lerp(from, to, k); }, ease.inOut); }
  dim(to, ms = 300) { const from = this.screen.dim; return this.anim(ms, (k) => { this.screen.dim = lerp(from, to, k); }); }

  // ---------------------------------------------------------------- particles and beams
  /** One particle. Shapes: glow, spark, dot, sq, ring, hex, star, glyph, rect, shard, arrow, plus, text. */
  emit(p) {
    const q = { x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, life: 0.6, t: 0, size: 8, size2: null, rot: 0, vr: 0, color: '#fff', alpha: 1, add: true, shape: 'glow', lw: 2, home: null, homeK: 0, fade: 'out', ...p };
    if (q.size2 === null) q.size2 = q.size;
    if (this.parts.length > 900) this.parts.shift();
    this.parts.push(q);
    return q;
  }
  burst(x, y, n, f) { for (let i = 0; i < n; i++) this.emit(f(i, n)); }
  beam(b) { const q = { t: 0, life: 0.5, w: 12, color: '#fff', x1: 0, y1: 0, x2: 0, y2: 0, prism: false, ...b }; this.beams.push(q); return q; }
  stepParts(dt, real) {
    const P = this.parts;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      const d = p.real ? real : dt;
      p.t += d;
      if (p.t >= p.life) { P.splice(i, 1); continue; }
      if (p.home) {
        const tx = p.home.x - p.x, ty = p.home.y - p.y;
        p.vx += tx * p.homeK * d; p.vy += ty * p.homeK * d;
      }
      if (p.drag) { const k = Math.exp(-p.drag * d); p.vx *= k; p.vy *= k; }
      p.vy += p.g * d;
      p.x += p.vx * d; p.y += p.vy * d; p.rot += p.vr * d;
    }
    for (let i = this.beams.length - 1; i >= 0; i--) { const b = this.beams[i]; b.t += dt; if (b.t >= b.life) this.beams.splice(i, 1); }
  }
  /** Life that is always there: dust drifting through the lights, and the status a fighter carries. */
  ambient(real) {
    if (this.reduced) return;
    const motes = this.parts.reduce((n, p) => n + (p.mote ? 1 : 0), 0);
    if (motes < (this.wide ? 46 : 26) && Math.random() < real * 30) {
      const th = this.theme;
      this.emit({ mote: true, real: true, shape: 'glow', x: Math.random() * this.W, y: this.horizon + Math.random() * (this.H - this.horizon), vx: (Math.random() - 0.5) * 8, vy: -4 - Math.random() * 8, life: 5 + Math.random() * 5, size: 2 + Math.random() * 3, color: this.mode === 'mat' ? '#a8c8ff' : th.beam, alpha: 0.35, fade: 'inout' });
    }
    for (const a of Object.values(this.actors)) {
      if (!a?.visible || !a.status || a.down) continue;
      const p = this.at(a.side);
      const chance = real * 7;
      if (Math.random() > chance) continue;
      const rx = (Math.random() - 0.5) * p.w * 0.6;
      if (a.status === 'burn') this.emit({ real: true, shape: 'glow', x: p.x + rx, y: p.y - Math.random() * p.h * 0.6, vy: -40 - Math.random() * 40, vx: (Math.random() - 0.5) * 20, life: 0.8, size: 5, size2: 1, color: '#ff7a2b' });
      else if (a.status === 'poison') this.emit({ real: true, shape: 'ring', add: false, x: p.x + rx, y: p.y - Math.random() * p.h * 0.5, vy: -26, life: 1.1, size: 3, size2: 7, lw: 1.6, color: '#c07bff', alpha: 0.8 });
      else if (a.status === 'sleep' && Math.random() < 0.35) this.emit({ real: true, shape: 'text', add: false, text: 'z', x: p.x + p.w * 0.2, y: p.top + p.h * 0.1, vx: 16, vy: -22, life: 1.6, size: 13, size2: 22, color: '#dfe7ff', fade: 'inout' });
      else if (a.status === 'stun') this.emit({ real: true, shape: 'spark', x: p.x + rx, y: p.top + Math.random() * p.h * 0.3, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.25, size: 10, lw: 2, color: '#ffe066' });
    }
  }

  // ---------------------------------------------------------------- drawing
  draw() {
    const { ctx, W, H, dpr } = this;
    if (!W || !H) return;
    if (!this.bg) this.bg = this.mode === 'mat' ? this.paintMat() : this.paintArena();
    const c = this.cam, sh = (c.trauma * c.trauma) * 22;
    const sx = sh ? (Math.sin(this.idle * 61) + Math.sin(this.idle * 97)) * 0.5 * sh : 0;
    const sy = sh ? (Math.sin(this.idle * 73 + 1) + Math.sin(this.idle * 41)) * 0.5 * sh : 0;
    const drift = this.reduced ? 0 : 1;
    const dx = Math.sin(this.idle * 0.21) * 7 * drift, dy = Math.sin(this.idle * 0.17 + 1) * 3 * drift, dz = 1 + Math.sin(this.idle * 0.13) * 0.008 * drift;
    const z = c.z * dz;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the background, at half the camera's parallax
    ctx.save();
    const bz = 1 + (z - 1) * 0.45;
    ctx.translate(W / 2 + sx * 0.6, H / 2 + sy * 0.6); ctx.scale(bz, bz);
    ctx.translate(-(W / 2 + c.x * 0.45 + dx * 0.5), -(H / 2 + c.y * 0.45 + dy * 0.5));
    const m = this.bg.margin;
    ctx.drawImage(this.bg.c, -m, -m, W + m * 2, H + m * 2);
    ctx.restore();
    // the world
    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(z, z); ctx.translate(-(W / 2 + c.x + dx), -(H / 2 + c.y + dy));
    if (this.mode === 'mat') this.drawMatWorld(); else this.drawArenaWorld();
    this.drawParts(false);
    this.drawBeams();
    this.drawParts(true);
    ctx.restore();
    this.drawScreen();
  }

  // ---------- the Arena: painted once per size and theme
  paintArena() {
    const { W, H, dpr } = this, th = this.theme, R = rng(this.seed ^ 0x9e3779b9);
    const margin = 40, cw = W + margin * 2, ch = H + margin * 2;
    const c = canvas(cw * dpr, ch * dpr), g = c.getContext('2d');
    g.scale(dpr, dpr); g.translate(margin, margin);
    const hz = this.horizon;
    // sky
    const sky = g.createLinearGradient(0, -margin, 0, hz);
    sky.addColorStop(0, th.sky[0]); sky.addColorStop(0.55, th.sky[1]); sky.addColorStop(1, th.sky[2]);
    g.fillStyle = sky; g.fillRect(-margin, -margin, cw, hz + margin + 2);
    // far bokeh
    for (let i = 0; i < 90; i++) {
      const x = R() * W, y = -margin + R() * (hz * 0.55 + margin), r = 0.6 + R() * 1.6;
      g.globalAlpha = 0.15 + R() * 0.5; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    // the stands: a bowl rising from the horizon
    const bowlTop = hz - Math.max(60, (hz - this.insets.top) * 0.62);
    g.save();
    g.beginPath(); g.moveTo(-margin, hz + 4);
    g.bezierCurveTo(W * 0.1, bowlTop + 30, W * 0.3, bowlTop, W * 0.5, bowlTop);
    g.bezierCurveTo(W * 0.7, bowlTop, W * 0.9, bowlTop + 30, W + margin, hz + 4);
    g.closePath();
    const stand = g.createLinearGradient(0, bowlTop, 0, hz);
    stand.addColorStop(0, mix(th.sky[0], '#000000', 0.3)); stand.addColorStop(1, mix(th.sky[1], th.sky[0], 0.4));
    g.fillStyle = stand; g.fill();
    g.clip();
    // tiers
    g.strokeStyle = rgba(th.line, 0.09); g.lineWidth = 1;
    for (let k = 1; k < 9; k++) {
      const y = lerp(bowlTop, hz, k / 9);
      g.beginPath(); g.moveTo(-margin, y + 30 * (1 - k / 9)); g.quadraticCurveTo(W / 2, y - 26 * (1 - k / 9), W + margin, y + 30 * (1 - k / 9)); g.stroke();
    }
    // the crowd: phone lights and shirts
    for (let i = 0; i < Math.min(2200, W * 2); i++) {
      const x = -margin + R() * (W + margin * 2), y = bowlTop + 10 + R() * (hz - bowlTop);
      const near = (y - bowlTop) / (hz - bowlTop);
      g.globalAlpha = R() < 0.06 ? 0.9 : 0.12 + R() * 0.28;
      g.fillStyle = th.crowd[Math.floor(R() * th.crowd.length)];
      const s = 0.7 + near * 1.6;
      g.fillRect(x, y, s, s * 1.2);
    }
    g.globalAlpha = 1;
    g.restore();
    // the roof's rim and its floodlights
    g.strokeStyle = rgba(th.line, 0.25); g.lineWidth = 2;
    g.beginPath(); g.moveTo(-margin, hz - 10); g.bezierCurveTo(W * 0.1, bowlTop + 20, W * 0.3, bowlTop - 10, W * 0.5, bowlTop - 10); g.bezierCurveTo(W * 0.7, bowlTop - 10, W * 0.9, bowlTop + 20, W + margin, hz - 10); g.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14, x = lerp(-margin, W + margin, t), y = bowlTop - 10 + (Math.abs(t - 0.5) * 2) ** 2.2 * (hz - bowlTop - 10) * 0.95;
      const s = glowSprite(th.beam); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(s, x - 22, y - 22, 44, 44); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(x - 3, y - 1.5, 6, 3); g.globalCompositeOperation = 'source-over';
    }
    // horizon glow
    const hg = g.createRadialGradient(W / 2, hz, 0, W / 2, hz, W * 0.6);
    hg.addColorStop(0, rgba(th.horizon, 0.45)); hg.addColorStop(1, rgba(th.horizon, 0));
    g.globalCompositeOperation = 'lighter'; g.fillStyle = hg; g.fillRect(-margin, bowlTop, cw, (hz - bowlTop) * 1.6); g.globalCompositeOperation = 'source-over';
    // the floor
    const fl = g.createLinearGradient(0, hz, 0, H + margin);
    fl.addColorStop(0, mix(th.floor[0], th.horizon, 0.18)); fl.addColorStop(0.25, th.floor[0]); fl.addColorStop(1, th.floor[1]);
    g.fillStyle = fl; g.fillRect(-margin, hz, cw, H - hz + margin);
    // perspective grid
    const vx = W / 2;
    g.save(); g.beginPath(); g.rect(-margin, hz, cw, H - hz + margin); g.clip();
    g.strokeStyle = rgba(th.line, 0.07); g.lineWidth = 1;
    for (let i = -14; i <= 14; i++) { const bx = W / 2 + i * W * 0.11; g.beginPath(); g.moveTo(vx + (bx - vx) * 0.12, hz); g.lineTo(bx + (bx - vx) * 1.2, H + margin); g.stroke(); }
    for (let k = 0; k < 16; k++) { const y = hz + (H - hz + margin) * (k / 16) ** 1.9; g.beginPath(); g.moveTo(-margin, y); g.lineTo(W + margin, y); g.stroke(); }
    g.restore();
    // the field: a lit ellipse with its markings, between the two platforms
    const pr = this.spots.player, rr = this.spots.rival;
    const fx = (pr.x + rr.x) / 2, fy = (pr.y + rr.y) / 2 + (H - hz) * 0.02;
    const frx = Math.abs(rr.x - pr.x) * 1.15 + W * 0.18, fry = Math.abs(pr.y - rr.y) * 0.85 + 30;
    const pool = g.createRadialGradient(fx, fy, 0, fx, fy, frx);
    pool.addColorStop(0, rgba(th.horizon, 0.16)); pool.addColorStop(1, rgba(th.horizon, 0));
    g.save(); g.translate(fx, fy); g.scale(1, fry / frx); g.translate(-fx, -fy);
    g.fillStyle = pool; g.beginPath(); g.arc(fx, fy, frx, 0, TAU); g.fill();
    g.strokeStyle = rgba(th.line, 0.28); g.lineWidth = 2; g.beginPath(); g.arc(fx, fy, frx * 0.92, 0, TAU); g.stroke();
    g.strokeStyle = rgba(th.line, 0.14); g.lineWidth = 1; g.beginPath(); g.arc(fx, fy, frx * 0.88, 0, TAU); g.stroke();
    g.strokeStyle = rgba(th.line, 0.2); g.lineWidth = 2; g.beginPath(); g.arc(fx, fy, frx * 0.22, 0, TAU); g.stroke();
    g.restore();
    g.strokeStyle = rgba(th.line, 0.16); g.lineWidth = 2;
    g.beginPath(); g.moveTo(fx - frx * 0.9 * 0.2, fy + fry * 0.9); g.lineTo(fx + frx * 0.9 * 0.2, fy - fry * 0.9); g.stroke();
    // haze along the horizon
    const hzg = g.createLinearGradient(0, hz - 40, 0, hz + 90);
    hzg.addColorStop(0, rgba(th.haze, 0)); hzg.addColorStop(0.45, rgba(th.haze, 0.35)); hzg.addColorStop(1, rgba(th.haze, 0));
    g.fillStyle = hzg; g.fillRect(-margin, hz - 40, cw, 130);
    this.paintVignette();
    return { c, margin };
  }

  // ---------- the Mat: a playmat on a table, painted once per size
  paintMat() {
    const { W, H, dpr } = this, R = rng(this.seed ^ 0x51ed27);
    const margin = 40, cw = W + margin * 2, ch = H + margin * 2;
    const c = canvas(cw * dpr, ch * dpr), g = c.getContext('2d');
    g.scale(dpr, dpr); g.translate(margin, margin);
    // the table: dark walnut under a lamp
    const tb = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.85);
    tb.addColorStop(0, '#2a1d16'); tb.addColorStop(0.6, '#140d0a'); tb.addColorStop(1, '#070504');
    g.fillStyle = tb; g.fillRect(-margin, -margin, cw, ch);
    g.globalAlpha = 0.06;
    for (let i = 0; i < 140; i++) { g.strokeStyle = R() < 0.5 ? '#000' : '#5a3a28'; g.lineWidth = 0.5 + R() * 1.5; const y = -margin + R() * ch; g.beginPath(); g.moveTo(-margin, y); g.bezierCurveTo(W * 0.3, y + (R() - 0.5) * 20, W * 0.7, y + (R() - 0.5) * 20, W + margin, y + (R() - 0.5) * 10); g.stroke(); }
    g.globalAlpha = 1;
    // the mat: a trapezoid in perspective, nearer edge wider
    const top = this.insets.top + 4, bot = H - this.insets.bottom + 30;
    const nearW = Math.min(W * 1.02, (bot - top) * 2.2), farW = nearW * 0.74;
    const quad = [[W / 2 - farW / 2, top], [W / 2 + farW / 2, top], [W / 2 + nearW / 2, bot], [W / 2 - nearW / 2, bot]];
    this.matQuad = quad;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 40; g.shadowOffsetY = 18;
    g.beginPath(); quad.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
    const mg = g.createLinearGradient(0, top, 0, bot);
    mg.addColorStop(0, '#0c1226'); mg.addColorStop(0.5, '#111a36'); mg.addColorStop(1, '#0a0f20');
    g.fillStyle = mg; g.fill();
    g.restore();
    g.save();
    g.beginPath(); quad.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.clip();
    // cloth weave
    g.globalAlpha = 0.05; g.fillStyle = '#ffffff';
    for (let i = 0; i < 2600; i++) g.fillRect(R() * W, top + R() * (bot - top), 1, 1);
    g.globalAlpha = 1;
    // lamp light pooled on the cloth
    const lamp = g.createRadialGradient(W / 2, (top + bot) / 2, 0, W / 2, (top + bot) / 2, nearW * 0.6);
    lamp.addColorStop(0, 'rgba(150,170,255,0.16)'); lamp.addColorStop(1, 'rgba(150,170,255,0)');
    g.fillStyle = lamp; g.fillRect(-margin, top, cw, bot - top);
    // the ring of the seven disciplines, printed in the middle of the mat
    const ringY = lerp(top, bot, 0.5), ringR = Math.min(nearW * 0.2, (bot - top) * 0.34);
    this.paintRing(g, W / 2, ringY, ringR, 0.5);
    // the halfway line
    g.strokeStyle = 'rgba(170,190,255,0.12)'; g.lineWidth = 1.5; g.setLineDash([8, 10]);
    g.beginPath(); g.moveTo(lerp(quad[0][0], quad[3][0], 0.5) + 20, ringY); g.lineTo(W / 2 - ringR - 18, ringY); g.moveTo(W / 2 + ringR + 18, ringY); g.lineTo(lerp(quad[1][0], quad[2][0], 0.5) - 20, ringY); g.stroke(); g.setLineDash([]);
    // the card zones
    for (const side of ['rival', 'player']) {
      const s = this.spots[side], cw2 = s.card * 0.72, chh = s.card * 0.5;
      g.strokeStyle = 'rgba(170,190,255,0.22)'; g.lineWidth = 1.5;
      rrect(g, s.x - cw2 / 2 - 8, s.y - chh - 6, cw2 + 16, chh + 12, 10); g.stroke();
      g.fillStyle = 'rgba(170,190,255,0.04)'; g.fill();
    }
    g.restore();
    // the foil border
    const foil = g.createLinearGradient(quad[3][0], 0, quad[2][0], 0);
    ['#ffd35a', '#ff6cc4', '#6aa3ff', '#3ef0a8', '#ffd35a'].forEach((col, i, a) => foil.addColorStop(i / (a.length - 1), col));
    g.strokeStyle = foil; g.lineWidth = 2.5; g.globalAlpha = 0.85;
    g.beginPath(); quad.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.stroke();
    g.lineWidth = 1; g.globalAlpha = 0.4;
    const inset = (p, k) => [lerp(p[0], W / 2, k), lerp(p[1], (top + bot) / 2, k * 0.9)];
    g.beginPath(); quad.map((p) => inset(p, 0.035)).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.stroke();
    g.globalAlpha = 1;
    this.paintVignette();
    return { c, margin };
  }
  paintRing(g, x, y, r, alpha) {
    const N = 7, sq = 0.42;
    g.save(); g.translate(x, y); g.scale(1, sq);
    g.strokeStyle = `rgba(200,210,255,${0.16 * alpha * 2})`; g.lineWidth = 1.5 / sq * 0.6;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
    g.restore();
    const names = ['Infra', 'Agent', 'Data', 'Game', 'Shader', 'Type', 'Interface'];
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + (i * TAU) / N, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * sq;
      const d = disc(names[i]);
      g.globalAlpha = alpha; g.globalCompositeOperation = 'lighter';
      g.drawImage(glowSprite(d.hue), px - 22, py - 22 * sq * 1.4, 44, 44 * sq * 1.4);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = d.hue; g.globalAlpha = alpha * 1.4;
      g.beginPath(); g.ellipse(px, py, 7, 7 * sq * 1.2, 0, 0, TAU); g.fill();
      // the arrow to the next one: this discipline beats it
      const a2 = a + TAU / N * 0.55, a1 = a + TAU / N * 0.25;
      g.strokeStyle = d.light; g.globalAlpha = alpha * 0.8; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r * sq); g.lineTo(x + Math.cos(a2) * r, y + Math.sin(a2) * r * sq); g.stroke();
    }
    g.globalAlpha = 1;
  }
  paintVignette() {
    const { W, H } = this;
    const v = canvas(W, H), g = v.getContext('2d');
    const r = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,0.62)');
    g.fillStyle = r; g.fillRect(0, 0, W, H);
    this.vignette = v;
  }

  // ---------- the Arena's world, every frame
  drawArenaWorld() {
    const ctx = this.ctx, th = this.theme;
    // sweeping lights from the roof
    {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const ox = i ? this.W * 1.05 : -this.W * 0.05, oy = this.insets.top - 40;
        const sweep = Math.sin(this.idle * 0.33 + i * 2.1) * 0.22;
        const tx = this.W * (i ? 0.38 : 0.62) + sweep * this.W, ty = this.H * 0.95;
        const spread = this.W * 0.1;
        const grd = ctx.createLinearGradient(ox, oy, tx, ty);
        grd.addColorStop(0, rgba(th.beam, 0.16)); grd.addColorStop(1, rgba(th.beam, 0));
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(tx - spread, ty); ctx.lineTo(tx + spread, ty); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    for (const side of ['rival', 'player']) this.drawPlatform(side);
    for (const side of ['rival', 'player']) this.drawReflection(side);
    for (const side of ['rival', 'player']) this.drawFigure(side);
  }
  drawPlatform(side) {
    const ctx = this.ctx, s = this.spots[side], a = this.actors[side];
    const rx = Math.min(s.bw, s.bh * 1.25) * 0.62, ry = rx * (side === 'rival' ? 0.24 : 0.2);
    const col = a?.visible ? a.d1.hue : this.theme.line;
    const pulse = 0.75 + Math.sin(this.idle * 2 + (side === 'rival' ? 1 : 0)) * 0.12;
    ctx.save();
    // light pool
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * pulse;
    ctx.drawImage(glowSprite(col), s.x - rx * 1.9, s.y - ry * 1.9, rx * 3.8, ry * 3.8);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    // the disc's side
    const depth = ry * 0.38;
    ctx.fillStyle = '#05070f';
    ctx.beginPath(); ctx.ellipse(s.x, s.y + depth, rx, ry, 0, 0, Math.PI); ctx.lineTo(s.x - rx, s.y); ctx.ellipse(s.x, s.y, rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    const side2 = ctx.createLinearGradient(s.x - rx, 0, s.x + rx, 0);
    side2.addColorStop(0, rgba(col, 0.05)); side2.addColorStop(0.5, rgba(col, 0.35)); side2.addColorStop(1, rgba(col, 0.05));
    ctx.fillStyle = side2; ctx.fill();
    // its top
    const topg = ctx.createRadialGradient(s.x - rx * 0.2, s.y - ry * 0.4, 0, s.x, s.y, rx);
    topg.addColorStop(0, '#2a3354'); topg.addColorStop(0.7, '#141a33'); topg.addColorStop(1, '#0b0f20');
    ctx.fillStyle = topg; ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, ry, 0, 0, TAU); ctx.fill();
    // its rings: the rim lit in the fighter's colour, an inner ring turning
    ctx.strokeStyle = rgba(col, 0.95 * pulse); ctx.lineWidth = 2.2;
    ctx.shadowColor = col; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(col, 0.45); ctx.lineWidth = 1.4; ctx.setLineDash([rx * 0.12, rx * 0.08]); ctx.lineDashOffset = -this.idle * 24 * (side === 'rival' ? 1 : -1);
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rx * 0.74, ry * 0.74, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = rgba('#ffffff', 0.08); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rx * 0.44, ry * 0.44, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  drawReflection(side) {
    const a = this.actors[side];
    if (!a?.visible || this.reduced && false) return;
    const p = this.at(side), ctx = this.ctx;
    const w = p.w * a.sx * a.grow, h = p.h * a.sy * a.grow;
    ctx.save(); ctx.globalAlpha = 0.24 * a.alpha * (1 - a.lift);
    ctx.drawImage(a.layers.refl, p.x - w / 2, p.y + 2, w, h * 0.6);
    ctx.restore();
  }
  /** One fighter: its shadow, its glow, its picture, its flash, its guard. */
  drawFigure(side, { holo = false } = {}) {
    const a = this.actors[side];
    if (!a?.visible) return;
    const ctx = this.ctx, p = this.at(side);
    const breathe = this.reduced || a.down ? 0 : Math.sin(this.idle * 2.1 + a.phase);
    const bob = this.reduced || a.down ? 0 : Math.sin(this.idle * 1.15 + a.phase) * Math.min(5, p.h * 0.012);
    const w = p.w * a.sx * a.grow * (1 - breathe * 0.006), h = p.h * a.sy * a.grow * (1 + breathe * 0.012);
    const fx = p.x, fy = p.y - a.lift * p.h * 0.15 + (holo ? -bob - p.h * 0.03 : -Math.max(0, bob) * 0.3);
    // shadow on the floor
    if (!holo) {
      ctx.save(); ctx.globalAlpha = 0.55 * a.alpha * (1 - a.lift * 0.6);
      const sg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, w * 0.5);
      sg.addColorStop(0, 'rgba(0,0,0,0.85)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 0.5, w * 0.1, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(fx, fy); ctx.rotate(a.rot);
    // glow behind
    const L = a.layers, pw = w * (1 + L.pad * 2), ph = h + w * L.pad * 2;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(a.glowA * (holo ? 0.6 : 1) * (0.8 + Math.sin(this.idle * 2.4 + a.phase) * 0.2) * a.alpha, 0, 1);
    ctx.drawImage(L.glow, -pw / 2, -h - w * L.pad, pw, ph);
    ctx.globalCompositeOperation = 'source-over';
    // a rim of light from above and behind, peeking out round the top edges
    if (a.white < 1 && !holo) { ctx.globalAlpha = 0.5 * a.alpha; ctx.drawImage(L.white, -w / 2 - 1.5, -h - 2.5, w + 3, h); }
    // the picture
    ctx.globalAlpha = a.alpha * (holo ? 0.94 : 1);
    if (a.white < 1) ctx.drawImage(a.img, -w / 2, -h, w, h);
    // the key light: the stage's light in the fighter's own colour, so a dark model still reads
    if (a.white < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (holo ? 0.04 : 0.11) * a.alpha; ctx.drawImage(L.tint, -w / 2, -h, w, h); ctx.globalCompositeOperation = 'source-over'; }
    const wh = Math.max(a.white, a.flash);
    if (wh > 0) { ctx.globalAlpha = a.alpha * clamp(wh, 0, 1); ctx.drawImage(L.white, -w / 2, -h, w, h); }
    if (holo) this.holoPass(a, w, h);
    ctx.restore();
    // the guard: a shell of hexagons around it
    if (a.guard > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rx = w * 0.62, ry = h * 0.6, cy = fy - h * 0.48;
      ctx.globalAlpha = 0.35 * a.guard; ctx.drawImage(glowSprite('#7fd8ff'), fx - rx * 1.1, cy - ry * 1.1, rx * 2.2, ry * 2.2);
      ctx.strokeStyle = rgba('#bfeaff', 0.6 * a.guard); ctx.lineWidth = 1.2;
      const hs = Math.max(10, rx * 0.16);
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
        const hx = fx + i * hs * 1.5, hy = cy + j * hs * 1.73 + (i % 2 ? hs * 0.86 : 0);
        const q = ((hx - fx) / rx) ** 2 + ((hy - cy) / ry) ** 2;
        if (q > 1) continue;
        ctx.globalAlpha = a.guard * (0.15 + q * 0.6);
        hexPath(ctx, hx, hy, hs * 0.92); ctx.stroke();
      }
      ctx.restore();
    }
  }

  /** The projection's light: scan lines and a sweep band, cut to the figure's own silhouette so the air round it stays clear. */
  holoPass(a, w, h) {
    const ctx = this.ctx, k = Math.min(1, 520 / Math.max(w, h));
    const cw = Math.max(1, Math.ceil(w * k)), ch = Math.max(1, Math.ceil(h * k));
    const c = this._holo || (this._holo = canvas(cw, ch)), g = c.getContext('2d');
    if (c.width < cw || c.height < ch) { c.width = Math.max(c.width, cw); c.height = Math.max(c.height, ch); }
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = a.d1.light; g.globalAlpha = 0.55;
    const step = 5, off = this.reduced ? 0 : (this.idle * 30) % step;
    for (let y = ch - off; y > -step; y -= step) g.fillRect(0, y, cw, 1);
    // a brighter band sweeps up through the figure every few seconds
    const sweep = this.reduced ? -1 : ((this.idle * 0.35 + a.phase) % 1.4) / 1.2;
    if (sweep >= 0 && sweep <= 1) {
      const sy = ch * (1 - sweep), sg = g.createLinearGradient(0, sy - ch * 0.08, 0, sy + ch * 0.08);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.9)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 0.5; g.fillStyle = sg; g.fillRect(0, sy - ch * 0.08, cw, ch * 0.16);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(a.img, 0, 0, cw, ch);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.32 * a.alpha;
    ctx.drawImage(c, 0, 0, cw, ch, -w / 2, -h, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------- the Mat's world, every frame
  drawMatWorld() {
    for (const side of ['rival', 'player']) this.drawBench(side);
    for (const side of ['rival', 'player']) this.drawCardOnMat(side);
    for (const side of ['rival', 'player']) this.drawHoloBeam(side);
    for (const side of ['rival', 'player']) this.drawFigure(side, { holo: true });
  }
  /** A card's face, painted once: the frame in its disciplines' colours, its art, its name. */
  cardFace(a) {
    if (a.card) return a.card;
    const W = 300, H = 420, c = canvas(W, H), g = c.getContext('2d');
    const fr = g.createLinearGradient(0, 0, W, H);
    fr.addColorStop(0, a.d1.light); fr.addColorStop(0.45, a.d1.hue); fr.addColorStop(1, a.d2.deep);
    rrect(g, 0, 0, W, H, 22); g.fillStyle = fr; g.fill();
    rrect(g, 12, 12, W - 24, H - 24, 14); g.fillStyle = '#0d1222'; g.fill();
    // art window
    const ag = g.createLinearGradient(0, 60, 0, 270);
    ag.addColorStop(0, mix(a.d1.deep, '#000000', 0.2)); ag.addColorStop(1, mix(a.d2.deep, '#000000', 0.5));
    rrect(g, 22, 58, W - 44, 210, 10); g.fillStyle = ag; g.fill();
    g.save(); rrect(g, 22, 58, W - 44, 210, 10); g.clip();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(glowSprite(a.d1.glow), W / 2 - 150, 40, 300, 240); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const im = a.cardImg, k = Math.min((W - 64) / im.naturalWidth, 190 / im.naturalHeight);
    g.drawImage(im, W / 2 - (im.naturalWidth * k) / 2, 262 - im.naturalHeight * k, im.naturalWidth * k, im.naturalHeight * k);
    g.restore();
    // name and stats
    g.fillStyle = '#ffffff'; g.font = '800 26px ui-sans-serif, system-ui, sans-serif'; g.textBaseline = 'middle';
    let name = a.def.title; while (g.measureText(name).width > W - 110 && name.length > 4) name = name.slice(0, -2) + '…';
    g.fillText(name, 26, 36);
    g.font = '700 18px ui-sans-serif, system-ui, sans-serif'; g.textAlign = 'right'; g.fillStyle = a.d1.light;
    g.fillText(`${a.def.stats.hp} HP`, W - 26, 37); g.textAlign = 'left';
    const moves = a.def.moves.slice(0, 4);
    moves.forEach((m, i) => {
      const y = 290 + i * 28, d = disc(m.discipline);
      g.fillStyle = d.hue; g.beginPath(); g.arc(32, y + 10, 6, 0, TAU); g.fill();
      g.fillStyle = '#e6ebff'; g.font = '600 16px ui-sans-serif, system-ui, sans-serif'; g.fillText(m.name.length > 22 ? m.name.slice(0, 21) + '…' : m.name, 46, y + 11);
      g.textAlign = 'right'; g.fillStyle = '#9aa6d6'; g.fillText(m.power ? String(m.power) : '–', W - 28, y + 11); g.textAlign = 'left';
    });
    // foil sheen
    const sh = g.createLinearGradient(0, 0, W, H);
    sh.addColorStop(0.3, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.18)'); sh.addColorStop(0.7, 'rgba(255,255,255,0)');
    rrect(g, 0, 0, W, H, 22); g.fillStyle = sh; g.fill();
    a.card = c;
    return c;
  }
  drawCardOnMat(side) {
    const a = this.actors[side];
    if (!a) return;
    const ctx = this.ctx, s = this.spots[side];
    const ch = s.card, cw = ch * (300 / 420);
    ctx.save();
    ctx.translate(s.x + a.x * 0.4, s.y - ch * 0.24 + a.y * 0.25);
    ctx.scale(1, 0.5);
    ctx.globalAlpha = a.visible ? 1 : 0.0;
    if (a.visible || a.down) {
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10;
      if (a.down) { rrect(ctx, -cw / 2, -ch / 2, cw, ch, cw * 0.07); ctx.fillStyle = '#1b2040'; ctx.globalAlpha = 0.8; ctx.fill(); }
      else ctx.drawImage(this.cardFace(a), -cw / 2, -ch / 2, cw, ch);
    }
    ctx.restore();
  }
  drawHoloBeam(side) {
    const a = this.actors[side];
    if (!a?.visible) return;
    const ctx = this.ctx, s = this.spots[side], p = this.at(side);
    const base = s.y - s.card * 0.24, bw = s.card * 0.36;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, base, 0, p.top - 10);
    g.addColorStop(0, rgba(a.d1.glow, 0.22 * a.alpha)); g.addColorStop(1, rgba(a.d1.glow, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(s.x - bw * 0.5, base); ctx.lineTo(s.x - p.w * 0.55, p.top); ctx.lineTo(s.x + p.w * 0.55, p.top); ctx.lineTo(s.x + bw * 0.5, base); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.6 * a.alpha; ctx.drawImage(glowSprite(a.d1.glow), s.x - bw, base - bw * 0.35, bw * 2, bw * 0.7);
    ctx.restore();
  }
  drawBench(side) {
    const list = this.bench[side];
    if (!list?.length) return;
    const ctx = this.ctx, s = this.spots[side], ch = s.card * 0.62, cw = ch * (300 / 420);
    const dir = side === 'player' ? 1 : -1;
    list.forEach((b, i) => {
      const x = s.x + dir * (s.card * 0.62 + (i + 0.5) * (cw * 0.9 + 10)), y = s.y - s.card * 0.2;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5);
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6;
      if (b.down || !b.actor) {
        rrect(ctx, -cw / 2, -ch / 2, cw, ch, 8);
        ctx.fillStyle = b.down ? '#141833' : '#1d2550'; ctx.fill();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(170,190,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
        if (!b.down && !b.actor) { ctx.fillStyle = 'rgba(170,190,255,0.35)'; ctx.font = `800 ${ch * 0.3}px ui-sans-serif, system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 0); }
      } else {
        ctx.globalAlpha = 0.95; ctx.drawImage(this.cardFace(b.actor), -cw / 2, -ch / 2, cw, ch);
      }
      ctx.restore();
    });
  }

  // ---------- particles and beams
  drawParts(add) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = add ? 'lighter' : 'source-over';
    for (const p of this.parts) {
      if (p.add !== add) continue;
      const k = p.t / p.life;
      const fade = p.fade === 'inout' ? Math.sin(Math.PI * k) : p.fade === 'none' ? 1 : 1 - k * k;
      const a = p.alpha * fade;
      if (a <= 0.003) continue;
      const size = lerp(p.size, p.size2, k);
      ctx.globalAlpha = clamp(a, 0, 1);
      switch (p.shape) {
        case 'glow': ctx.drawImage(glowSprite(p.color), p.x - size * 2, p.y - size * 2, size * 4, size * 4); break;
        case 'spark': {
          const sp = Math.hypot(p.vx, p.vy) || 1, len = Math.max(size, sp * 0.045);
          ctx.strokeStyle = p.color; ctx.lineWidth = p.lw * (1 - k * 0.6); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - (p.vx / sp) * len, p.y - (p.vy / sp) * len); ctx.stroke();
          break;
        }
        case 'dot': ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, size, 0, TAU); ctx.fill(); break;
        case 'sq': ctx.fillStyle = p.color; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-size / 2, -size / 2, size, size); ctx.restore(); break;
        case 'ring': ctx.strokeStyle = p.color; ctx.lineWidth = p.lw * (1 - k * 0.7); ctx.beginPath(); ctx.ellipse(p.x, p.y, size, size * (p.squash ?? 1), 0, 0, TAU); ctx.stroke(); break;
        case 'hex': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); hexPath(ctx, 0, 0, size); ctx.fillStyle = p.color; ctx.globalAlpha *= 0.55; ctx.fill(); ctx.globalAlpha = clamp(a, 0, 1); ctx.strokeStyle = p.color2 ?? '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); break;
        case 'star': ctx.fillStyle = p.color; starPath(ctx, p.x, p.y, size, p.points ?? 4, p.inner ?? 0.3, p.rot); ctx.fill(); break;
        case 'shard': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * 0.35, 0); ctx.lineTo(0, size * 0.6); ctx.lineTo(-size * 0.35, 0); ctx.closePath(); ctx.fill(); ctx.restore(); break;
        case 'rect': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.strokeStyle = p.color; ctx.lineWidth = p.lw; rrect(ctx, -size * 0.7, -size * 0.5, size * 1.4, size, Math.min(8, size * 0.15)); ctx.stroke(); if (p.fill) { ctx.fillStyle = p.fill; ctx.fill(); } ctx.restore(); break;
        case 'cursor': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(size / 20, size / 20); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = p.color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(6, 16); ctx.lineTo(10, 25); ctx.lineTo(14, 23); ctx.lineTo(10, 14); ctx.lineTo(18, 14); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); break;
        case 'arrow': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -size); ctx.lineTo(size * 0.75, 0); ctx.lineTo(size * 0.28, 0); ctx.lineTo(size * 0.28, size); ctx.lineTo(-size * 0.28, size); ctx.lineTo(-size * 0.28, 0); ctx.lineTo(-size * 0.75, 0); ctx.closePath(); ctx.fill(); ctx.restore(); break;
        case 'plus': ctx.fillStyle = p.color; ctx.fillRect(p.x - size, p.y - size * 0.28, size * 2, size * 0.56); ctx.fillRect(p.x - size * 0.28, p.y - size, size * 0.56, size * 2); break;
        case 'glyph':
        case 'text': {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.font = `${p.weight ?? 800} ${size}px ${p.font ?? 'ui-sans-serif, system-ui, sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          if (p.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.16); ctx.strokeStyle = p.stroke; ctx.strokeText(p.text, 0, 0); }
          ctx.fillStyle = p.color; ctx.fillText(p.text, 0, 0); ctx.restore();
          break;
        }
        default: break;
      }
    }
    ctx.restore();
  }
  drawBeams() {
    const ctx = this.ctx;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const b of this.beams) {
      const k = b.t / b.life, env = Math.sin(Math.PI * clamp(k, 0, 1)) ** 0.6;
      const reach = b.grow ? clamp(k / b.grow, 0, 1) : 1;
      const x2 = lerp(b.x1, b.x2, reach), y2 = lerp(b.y1, b.y2, reach);
      const passes = b.prism ? [['#ff3b6b', -3], ['#3bff9b', 0], ['#3b8bff', 3]] : [[b.color, 0]];
      for (const [col, off] of passes) {
        const nx = -(y2 - b.y1), ny = x2 - b.x1, n = Math.hypot(nx, ny) || 1;
        const ox = (nx / n) * off, oy = (ny / n) * off;
        ctx.strokeStyle = rgba(col, 0.35 * env); ctx.lineWidth = b.w * 2.2 * env;
        ctx.beginPath(); ctx.moveTo(b.x1 + ox, b.y1 + oy); ctx.lineTo(x2 + ox, y2 + oy); ctx.stroke();
        ctx.strokeStyle = rgba(col, 0.9 * env); ctx.lineWidth = b.w * env;
        ctx.beginPath(); ctx.moveTo(b.x1 + ox, b.y1 + oy); ctx.lineTo(x2 + ox, y2 + oy); ctx.stroke();
      }
      ctx.strokeStyle = rgba('#ffffff', 0.95 * env); ctx.lineWidth = b.w * 0.32 * env;
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.restore();
  }
  drawScreen() {
    const { ctx, W, H } = this, sc = this.screen;
    if (this.vignette) ctx.drawImage(this.vignette, 0, 0, W, H);
    if (sc.dim > 0.001) { ctx.fillStyle = `rgba(4,6,14,${sc.dim})`; ctx.fillRect(0, 0, W, H); }
    if (sc.lines > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2;
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * TAU + Math.sin(i * 12.9 + this.idle * 30) * 0.05;
        const r0 = R * (0.42 + ((i * 37) % 13) / 40);
        ctx.strokeStyle = rgba(sc.linesColor, 0.22 * sc.lines); ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * R * 1.2, cy + Math.sin(a) * R * 1.2); ctx.stroke();
      }
      ctx.restore();
    }
    if (sc.flash > 0.001) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgba(sc.flashColor, clamp(sc.flash, 0, 1) * 0.85); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (sc.bars > 0.001) {
      const bh = H * 0.075 * sc.bars;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
    }
  }
}
