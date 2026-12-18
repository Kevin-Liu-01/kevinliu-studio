// The battle's choreography: what each event looks like on the stage. Every move travels and lands in its own
// discipline's language: Infra throws armoured blocks, Agent sends a swarm of homing lights, Data streams bits, Game
// lobs a pixel star, Shader fires a prism beam, Type flings glyphs, Interface launches windows and a cursor that clicks.
// A move with no power is cast on the user instead. Sizes follow the move's power; a critical hit adds speed lines, a
// longer hit-stop and a heavier shake. Every function resolves when its beat is over, on the scene's clock.
import { disc, rgba, mix } from './palette.js';
import { ease } from './scene.js';

const R = Math.random;
const rand = (a, b) => a + R() * (b - a);
const other = (side) => (side === 'player' ? 'rival' : 'player');

/** A fighter arrives: a pillar of light, a ring on the floor, the figure forming out of white. */
export async function enter(S, side) {
  const a = S.actor(side);
  if (!a) return;
  a.visible = true; a.down = false; a.alpha = 1; a.y = 0; a.x = 0; a.rot = 0; a.sx = a.sy = 1;
  const p = S.at(side), d = a.d1;
  if (S.reduced) { a.grow = 1; a.white = 0; return S.wait(120); }
  a.grow = 0.05; a.white = 1;
  const top = S.mode === 'mat' ? p.top - p.h * 0.2 : -40;
  S.beam({ x1: p.x, y1: top, x2: p.x, y2: p.y, w: p.w * 0.16, color: d.glow, life: 0.55 });
  S.burst(p.x, p.y, 18, (i, n) => { const ang = (i / n) * Math.PI * 2; return { shape: 'spark', x: p.x, y: p.y - 4, vx: Math.cos(ang) * rand(180, 320), vy: Math.sin(ang) * rand(40, 90), drag: 4, life: 0.5, size: 10, lw: 2, color: d.light }; });
  S.emit({ shape: 'ring', x: p.x, y: p.y, size: 8, size2: p.w * 0.7, squash: 0.22, lw: 4, life: 0.55, color: d.glow });
  S.emit({ shape: 'glow', x: p.x, y: p.cy, size: p.w * 0.25, size2: p.w * 0.05, life: 0.45, color: d.glow });
  await S.anim(420, (k) => { a.grow = 0.05 + k * 0.95; }, ease.back);
  await S.anim(260, (k) => { a.white = 1 - k; }, ease.out);
}

/** A fighter is called back: it turns to light and lifts away. */
export async function recall(S, side) {
  const a = S.actor(side);
  if (!a?.visible) return;
  const p = S.at(side), d = a.d1;
  if (S.reduced) { a.visible = false; return S.wait(100); }
  await S.anim(160, (k) => { a.white = k; });
  S.beam({ x1: p.x, y1: p.cy, x2: p.x, y2: -60, w: p.w * 0.12, color: d.glow, life: 0.4, grow: 0.5 });
  await S.anim(240, (k) => { a.grow = 1 - k * 0.95; a.sy = 1 + k * 0.6; a.sx = 1 - k * 0.6; }, ease.in);
  a.visible = false; a.grow = 1; a.white = 0; a.sx = a.sy = 1;
}

/** A fighter falls: a flash, then it sinks and comes apart into its colour. */
export async function faint(S, side) {
  const a = S.actor(side);
  if (!a?.visible) return;
  const p = S.at(side), d = a.d1;
  a.status = null; a.guard = 0;
  if (S.reduced) { a.visible = false; a.down = true; return S.wait(200); }
  a.flash = 1;
  S.camFocus(side, 1.12, 3);
  await S.wait(140);
  const sink = S.anim(720, (k) => { a.y = k * p.h * 0.2; a.alpha = 1 - k; a.sy = 1 - k * 0.35; a.white = k * 0.7; }, ease.in);
  for (let i = 0; i < 40; i++) {
    S.emit({ shape: i % 3 ? 'sq' : 'glow', x: p.x + rand(-p.w * 0.4, p.w * 0.4), y: p.y - rand(0, p.h * 0.9), vx: rand(-30, 30), vy: rand(-140, -40), drag: 1.5, life: rand(0.6, 1.1), size: rand(3, 7), size2: 0, rot: rand(0, 6), vr: rand(-6, 6), color: i % 2 ? d.light : d.hue });
  }
  S.emit({ shape: 'ring', x: p.x, y: p.y, size: 10, size2: p.w * 0.8, squash: 0.22, lw: 3, life: 0.7, color: d.glow });
  await sink;
  a.visible = false; a.down = true; a.y = 0; a.alpha = 1; a.sy = 1; a.white = 0;
  S.camWide();
}

/** The attacker's wind-up: it gathers light in its colour, squashes, and the camera leans in. */
async function windup(S, side, d, power) {
  const a = S.actor(side), p = S.at(side);
  S.camFocus(side, 1.06 + Math.min(0.06, power / 2500));
  const n = 10 + Math.round(power / 12);
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2), r = rand(p.w * 0.5, p.w * 0.9);
    const x = p.cx + Math.cos(ang) * r, y = p.cy + Math.sin(ang) * r * 0.7;
    S.emit({ shape: i % 2 ? 'spark' : 'glow', x, y, vx: (p.cx - x) * 3.2, vy: (p.cy - y) * 3.2, life: 0.3, size: i % 2 ? 8 : 4, size2: 1, lw: 1.6, color: d.light });
  }
  S.emit({ shape: 'glow', x: p.cx, y: p.cy, size: p.w * 0.08, size2: p.w * 0.3, life: 0.35, alpha: 0.6, color: d.glow });
  const back = side === 'player' ? -1 : 1;
  await S.anim(260, (k) => { a.sx = 1 + Math.sin(k * Math.PI) * 0.06; a.sy = 1 - Math.sin(k * Math.PI) * 0.06; a.x = back * Math.sin(k * Math.PI * 0.5) * p.w * 0.05; }, ease.inOut);
}

/** The attacker throws itself forward a little as the move leaves it, and settles back. */
function lunge(S, side) {
  const a = S.actor(side), p = S.at(side), t = S.at(other(side));
  const dx = (t.x - p.x) * 0.12, dy = (t.cy - p.cy) * 0.08;
  const x0 = a.x;
  return S.anim(300, (k) => { const s = Math.sin(k * Math.PI); a.x = x0 * (1 - k) + dx * s; a.y = dy * s; }, ease.out).then(() => { a.x = 0; a.y = 0; });
}

// ---------------------------------------------------------------- travel: one per discipline
function from(S, side) { const p = S.at(side); return { x: p.cx + (side === 'player' ? p.w * 0.1 : -p.w * 0.1), y: p.cy - p.h * 0.08 }; }
function to(S, side) { const p = S.at(side); return { x: p.cx, y: p.cy }; }
const bez = (a, c, b, t) => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });

const TRAVEL = {
  async Infra(S, A, B, d, pw) {
    const n = 2 + Math.min(3, Math.round(pw / 45));
    const shots = [];
    for (let i = 0; i < n; i++) {
      const c = { x: (A.x + B.x) / 2 + rand(-60, 60), y: Math.min(A.y, B.y) - rand(80, 180) };
      const size = 10 + pw / 12;
      shots.push(S.wait(i * 70).then(() => S.anim(420, (k) => {
        const q = bez(A, c, B, k);
        S.emit({ shape: 'hex', x: q.x, y: q.y, size, size2: size * 0.9, rot: k * 6 + i, life: 0.05, color: d.hue, color2: d.light, add: false });
        S.emit({ shape: 'glow', x: q.x, y: q.y, size: size * 0.6, size2: 2, life: 0.25, color: d.glow, alpha: 0.6 });
      }, ease.in)));
    }
    await shots[0];
  },
  async Agent(S, A, B, d, pw) {
    const n = 4 + Math.min(6, Math.round(pw / 18));
    const target = { x: B.x, y: B.y };
    const orbs = [];
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      orbs.push(S.emit({ shape: 'glow', x: A.x, y: A.y, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420 - 120, drag: 2.2, home: target, homeK: 38, life: 0.62, size: 7 + pw / 40, size2: 5, color: d.glow, fade: 'none' }));
    }
    const trail = setTrail(S, orbs, (o) => ({ shape: 'spark', x: o.x, y: o.y, vx: o.vx * 0.2, vy: o.vy * 0.2, life: 0.2, size: 10, lw: 2, color: d.light }));
    await S.wait(560);
    trail();
  },
  async Data(S, A, B, d, pw) {
    const dur = 460, n = 20 + Math.round(pw / 4);
    S.beam({ x1: A.x, y1: A.y, x2: B.x, y2: B.y, w: 3 + pw / 40, color: d.glow, life: 0.55, grow: 0.45 });
    for (let i = 0; i < n; i++) {
      S.wait((i / n) * dur * 0.8).then(() => {
        const k = rand(-0.05, 0.05), vx = (B.x - A.x) / 0.36, vy = (B.y - A.y) / 0.36;
        S.emit({ shape: 'sq', x: A.x + rand(-6, 6), y: A.y + rand(-6, 6), vx: vx + k * 400, vy: vy + rand(-60, 60), life: 0.36, size: rand(3, 7), color: R() < 0.3 ? '#ffffff' : d.light });
      });
    }
    await S.wait(dur * 0.62);
  },
  async Game(S, A, B, d, pw) {
    const c = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 160 - pw * 0.6 };
    const size = 16 + pw / 7;
    await S.anim(480, (k) => {
      const q = bez(A, c, B, k);
      S.emit({ shape: 'star', points: 5, inner: 0.45, x: q.x, y: q.y, size, rot: k * 9, life: 0.04, color: '#ffe066' });
      S.emit({ shape: 'glow', x: q.x, y: q.y, size: size * 0.7, life: 0.06, color: d.glow });
      if (R() < 0.8) S.emit({ shape: 'sq', x: q.x + rand(-size, size) * 0.4, y: q.y + rand(-size, size) * 0.4, vx: rand(-40, 40), vy: rand(10, 80), g: 300, life: 0.5, size: rand(4, 8), add: false, color: R() < 0.5 ? d.hue : '#ffe066' });
    }, ease.inOut);
  },
  async Shader(S, A, B, d, pw) {
    S.emit({ shape: 'glow', x: A.x, y: A.y, size: 18, size2: 60, life: 0.5, color: '#ffffff', alpha: 0.8 });
    S.emit({ shape: 'star', points: 4, inner: 0.08, x: A.x, y: A.y, size: 50 + pw / 2, size2: 10, life: 0.5, color: mix(d.light, '#ffffff', 0.5), rot: 0.2 });
    S.beam({ x1: A.x, y1: A.y, x2: B.x, y2: B.y, w: 6 + pw / 14, color: d.hue, life: 0.6, grow: 0.3, prism: true });
    await S.wait(200);
  },
  async Type(S, A, B, d, pw) {
    const glyphs = 'AaQg&§¶R?Kß*@';
    const n = 4 + Math.min(6, Math.round(pw / 22));
    for (let i = 0; i < n; i++) {
      const spread = rand(-0.25, 0.25), dur = rand(0.32, 0.42);
      const vx = (B.x - A.x) / dur, vy = (B.y - A.y) / dur + spread * 500;
      S.wait(i * 40).then(() => {
        S.emit({ shape: 'glyph', text: glyphs[Math.floor(R() * glyphs.length)], font: 'Georgia, "Times New Roman", serif', weight: 700, x: A.x, y: A.y, vx, vy: vy - spread * 500 * 1.4, g: spread * 900 * 2, life: dur, size: 22 + pw / 7, rot: 0, vr: rand(-12, 12), color: i % 2 ? '#ffffff' : d.light, add: false, stroke: d.deep });
      });
    }
    await S.wait(360);
  },
  async Interface(S, A, B, d, pw) {
    const n = 2 + Math.min(3, Math.round(pw / 40));
    for (let i = 0; i < n; i++) {
      const dur = 0.34 + i * 0.03, off = (i - (n - 1) / 2) * 34;
      S.emit({ shape: 'rect', x: A.x, y: A.y + off, vx: (B.x - A.x) / dur, vy: (B.y - A.y - off) / dur, life: dur, size: 26 + pw / 8, lw: 2.5, rot: rand(-0.2, 0.2), vr: rand(-2, 2), color: d.light, fill: rgba(d.hue, 0.25), add: false });
    }
    S.emit({ shape: 'cursor', x: A.x, y: A.y - 20, vx: (B.x - A.x) / 0.4, vy: (B.y - A.y) / 0.4, life: 0.4, size: 26 + pw / 10, color: d.hue, add: false });
    await S.wait(340);
  },
};
/** Leaves a trail behind moving particles every frame until stopped. */
function setTrail(S, list, f) {
  let on = true;
  const tick = () => { if (!on) return; for (const o of list) if (o.t < o.life) S.emit(f(o)); S.wait(16).then(tick); };
  tick();
  return () => { on = false; };
}

// ---------------------------------------------------------------- impact: one per discipline
const IMPACT = {
  Infra(S, x, y, d, pw) { S.burst(x, y, 10 + pw / 10, () => ({ shape: 'hex', x, y, vx: rand(-420, 420), vy: rand(-420, 200), g: 700, drag: 1.2, life: rand(0.5, 0.8), size: rand(5, 12), size2: 2, rot: rand(0, 6), vr: rand(-10, 10), color: d.hue, color2: d.light, add: false })); },
  Agent(S, x, y, d, pw) { S.burst(x, y, 16 + pw / 8, () => ({ shape: 'spark', x, y, vx: rand(-600, 600), vy: rand(-600, 600), drag: 5, life: rand(0.25, 0.45), size: 14, lw: 2.5, color: R() < 0.5 ? d.light : '#ffffff' })); },
  Data(S, x, y, d, pw) { S.burst(x, y, 24 + pw / 5, () => ({ shape: 'sq', x: x + rand(-30, 30), y: y + rand(-20, 20), vx: rand(-60, 60), vy: rand(-380, -80), drag: 2, life: rand(0.4, 0.8), size: rand(3, 7), color: R() < 0.3 ? '#ffffff' : d.light })); },
  Game(S, x, y, d, pw) {
    S.burst(x, y, 20 + pw / 6, () => ({ shape: 'sq', x, y, vx: rand(-520, 520), vy: rand(-620, 80), g: 1100, life: rand(0.5, 0.9), size: rand(5, 11), rot: 0, add: false, color: [d.hue, '#ffe066', '#ffffff', d.deep][Math.floor(R() * 4)] }));
    S.emit({ shape: 'star', points: 8, inner: 0.55, x, y, size: 20, size2: 70 + pw / 3, life: 0.28, color: '#ffe066' });
  },
  Shader(S, x, y, d, pw) {
    ['#ff3b6b', '#3bff9b', '#3b8bff'].forEach((c, i) => S.emit({ shape: 'ring', x: x + (i - 1) * 3, y, size: 8, size2: 80 + pw / 2, lw: 5, life: 0.45, color: c }));
    S.emit({ shape: 'star', points: 4, inner: 0.06, x, y, size: 90 + pw / 2, size2: 20, life: 0.4, rot: 0.785, color: '#ffffff' });
  },
  Type(S, x, y, d, pw) {
    const glyphs = 'AaQg&§¶R?K';
    S.burst(x, y, 10 + pw / 12, () => ({ shape: 'glyph', text: glyphs[Math.floor(R() * glyphs.length)], font: 'Georgia, serif', weight: 700, x, y, vx: rand(-360, 360), vy: rand(-420, 40), g: 900, life: rand(0.6, 0.9), size: rand(14, 26), vr: rand(-10, 10), color: R() < 0.5 ? '#ffffff' : d.light, add: false, stroke: d.deep }));
    S.burst(x, y, 12, () => ({ shape: 'dot', x, y, vx: rand(-300, 300), vy: rand(-300, 300), drag: 6, life: 0.5, size: rand(2, 6), size2: 0, add: false, color: d.deep }));
  },
  Interface(S, x, y, d, pw) {
    for (let i = 0; i < 3; i++) S.wait(i * 60).then(() => S.emit({ shape: 'rect', x, y, size: 20, size2: 90 + pw / 3 + i * 20, lw: 3, life: 0.4, color: i ? d.light : '#ffffff' }));
    S.burst(x, y, 12, () => ({ shape: 'spark', x, y, vx: rand(-500, 500), vy: rand(-500, 500), drag: 6, life: 0.3, size: 12, lw: 2, color: d.light }));
  },
};

/** The part of a hit every discipline shares: hit-stop, flash, knockback, shake, a bloom and a shock ring. */
export function impact(S, side, discipline, { power = 60, crit = false, strong = false, weak = false, share = 0.2 } = {}) {
  const a = S.actor(side), p = S.at(side), d = disc(discipline);
  const x = p.cx, y = p.cy;
  const heavy = Math.min(1, share * 2.2 + (crit ? 0.35 : 0));
  S.hitstop(crit ? 150 : 70 + heavy * 50);
  if (a) a.flash = 1;
  S.shake(0.28 + heavy * 0.45);
  if (crit) { S.flash('#ffffff', 0.55); S.speedLines(d.light, 1); }
  else if (strong) S.flash(d.light, 0.22);
  S.emit({ shape: 'glow', x, y, size: 30 + power / 5, size2: 8, life: 0.35, color: d.glow });
  S.emit({ shape: 'glow', x, y, size: 16, size2: 4, life: 0.25, color: '#ffffff' });
  S.emit({ shape: 'ring', x, y, size: 10, size2: p.w * (0.45 + heavy * 0.4), lw: 4 + heavy * 4, life: 0.4, color: weak ? '#9aa6d6' : d.light });
  if (!weak) S.emit({ shape: 'ring', x: p.x, y: p.y, size: 10, size2: p.w * 0.8, squash: 0.22, lw: 3, life: 0.5, color: d.glow });
  (IMPACT[discipline] ?? IMPACT.Agent)(S, x, y, d, weak ? power * 0.5 : power);
  // knockback, then a spring home
  if (a && !S.reduced) {
    const dir = side === 'player' ? -1 : 1;
    const kx = dir * p.w * (0.06 + heavy * 0.08);
    S.anim(380, (k) => { const s = Math.exp(-k * 5) * Math.cos(k * 10); a.x = kx * s; a.rot = dir * 0.05 * s * (1 + heavy); }, ease.linear).then(() => { a.x = 0; a.rot = 0; });
  }
}

/** A number rising off a fighter: the damage in white, a heal in green. */
export function number(S, side, text, { color = '#ffffff', big = false, stroke = '#0b0f20' } = {}) {
  const p = S.at(side);
  S.emit({ shape: 'text', text, x: p.cx + rand(-p.w * 0.1, p.w * 0.1), y: p.top + p.h * 0.18, vx: rand(-20, 20), vy: -150, drag: 3, life: 1.05, size: big ? 46 : 34, size2: big ? 40 : 30, color, stroke, add: false, fade: 'out', weight: 900 });
}

/** A whole move from the attacker's side: wind-up, the travel, and every hit landing (or the miss). */
export async function move(S, side, m, { miss = false, hits = 1, crit = false, strong = false, weak = false, share = 0.2, onHit } = {}) {
  const d = disc(m.discipline), pw = m.power ?? 60;
  if (!pw) return cast(S, side, m.discipline);
  await windup(S, side, d, pw);
  const A = from(S, side), foe = other(side);
  const B = to(S, foe);
  if (miss) {
    const t = S.actor(foe), dir = foe === 'player' ? -1 : 1;
    const dodge = t ? S.anim(360, (k) => { t.x = dir * Math.sin(k * Math.PI) * S.at(foe).w * 0.22; }, ease.out).then(() => { if (t) t.x = 0; }) : null;
    lunge(S, side);
    await (TRAVEL[m.discipline] ?? TRAVEL.Agent)(S, A, { x: B.x + (foe === 'player' ? -1 : 1) * 120, y: B.y - 60 }, d, pw * 0.7);
    await dodge;
    S.camWide();
    return;
  }
  S.camFocus(null, 1.04);
  lunge(S, side);
  await (TRAVEL[m.discipline] ?? TRAVEL.Agent)(S, A, B, d, pw);
  S.camFocus(foe, 1.1, 7);
  const n = Math.max(1, Math.min(6, hits));
  for (let i = 0; i < n; i++) {
    impact(S, foe, m.discipline, { power: pw / Math.sqrt(n), crit: crit && i === n - 1, strong, weak, share: share / n });
    onHit?.(i, n);
    if (i < n - 1) await S.wait(150);
  }
  await S.wait(crit ? 320 : 240);
  S.camWide();
}

/** A move cast on its user: rings climbing it, sparkles, a pulse of its colour. */
export async function cast(S, side, discipline) {
  const a = S.actor(side), p = S.at(side), d = disc(discipline);
  S.camFocus(side, 1.08);
  for (let i = 0; i < 4; i++) {
    S.wait(i * 110).then(() => S.emit({ shape: 'ring', x: p.x, y: p.y - i * p.h * 0.08, vy: -p.h * 0.9, size: p.w * 0.45, size2: p.w * 0.2, squash: 0.25, lw: 3, life: 0.65, color: i % 2 ? d.light : d.glow }));
  }
  S.burst(p.x, p.cy, 18, () => ({ shape: 'star', points: 4, inner: 0.25, x: p.x + rand(-p.w * 0.45, p.w * 0.45), y: p.y - rand(0, p.h), vy: rand(-90, -30), life: rand(0.5, 0.9), size: rand(4, 9), color: R() < 0.5 ? '#ffffff' : d.light, fade: 'inout' }));
  if (a) { a.glowA = 1.4; S.anim(700, (k) => { a.glowA = 1.4 - k * 0.85; }); }
  await S.wait(620);
  S.camWide();
}

/** A stat stage: arrows rising (up) or sinking (down) through the fighter. */
export function stat(S, side, up, color) {
  const p = S.at(side);
  for (let i = 0; i < 9; i++) {
    S.wait(i * 55).then(() => S.emit({ shape: 'arrow', x: p.x + rand(-p.w * 0.38, p.w * 0.38), y: up ? p.y - rand(0, p.h * 0.3) : p.top + rand(0, p.h * 0.3), vy: up ? -rand(160, 240) : rand(160, 240), rot: up ? 0 : Math.PI, life: 0.6, size: rand(8, 14), color, fade: 'inout' }));
  }
  return S.wait(520);
}

/** A heal: a green bloom and crosses climbing. */
export function heal(S, side) {
  const p = S.at(side);
  S.emit({ shape: 'glow', x: p.cx, y: p.cy, size: p.w * 0.2, size2: p.w * 0.35, life: 0.6, color: '#3ef0a8', alpha: 0.6 });
  S.burst(p.x, p.cy, 14, () => ({ shape: 'plus', x: p.x + rand(-p.w * 0.4, p.w * 0.4), y: p.y - rand(0, p.h * 0.6), vy: -rand(60, 140), life: rand(0.6, 0.9), size: rand(4, 8), color: R() < 0.4 ? '#ffffff' : '#5fffbe', fade: 'inout' }));
  return S.wait(520);
}

/** A status takes hold or bites: its colour washes over the fighter. */
export function afflict(S, side, color) {
  const a = S.actor(side), p = S.at(side);
  S.emit({ shape: 'glow', x: p.cx, y: p.cy, size: p.w * 0.3, size2: p.w * 0.1, life: 0.5, color, alpha: 0.8 });
  S.burst(p.x, p.cy, 14, () => ({ shape: 'dot', x: p.x + rand(-p.w * 0.4, p.w * 0.4), y: p.y - rand(0, p.h * 0.8), vy: rand(-80, -20), life: 0.7, size: rand(2, 5), size2: 0, color }));
  if (a && !S.reduced) S.anim(300, (k) => { a.x = Math.sin(k * Math.PI * 6) * (1 - k) * 6; }).then(() => { a.x = 0; });
  return S.wait(420);
}

/** Guard: a shell of hexagons forms around the fighter. */
export async function guard(S, side) {
  const a = S.actor(side);
  if (!a) return;
  await S.anim(320, (k) => { a.guard = k; }, ease.back);
}
export function unguard(S, side) {
  const a = S.actor(side);
  if (!a || a.guard <= 0) return Promise.resolve();
  return S.anim(260, (k) => { a.guard = 1 - k; });
}

/** The winner's moment: confetti in its colours falling through the light. */
export function confetti(S, colors) {
  for (let i = 0; i < 140; i++) {
    S.wait(rand(0, 900)).then(() => S.emit({ real: true, shape: R() < 0.5 ? 'sq' : 'shard', x: rand(0, S.W), y: rand(-40, S.H * 0.1), vx: rand(-40, 40), vy: rand(60, 180), g: 60, drag: 0.6, life: rand(2.2, 3.6), size: rand(5, 10), rot: rand(0, 6), vr: rand(-8, 8), color: colors[i % colors.length], add: false, fade: 'none' }));
  }
}
