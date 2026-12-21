// The effects: one canvas over the stage, drawing in screen space between the two fighters' spots. Each of the seven
// disciplines has its own way to travel and to land; everything runs on the scene clock (a hit-stop stops it too) and
// the canvas is cleared and left alone whenever nothing is playing.
import { rate, wait } from './clock.js';
import { disc, rgba } from './palette.js';

const cv = document.querySelector('.stage .fx');
const g = cv.getContext('2d');
let W = 0, H = 0, dpr = 1, raf = 0, last = 0;
const parts = [], beams = [], rings = [], flashes = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function size() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
}
size();
new ResizeObserver(size).observe(cv);

const rnd = (a, b) => a + Math.random() * (b - a);
const GLYPHS = 'AaGgRQ&?fkyb';
const BITS = '01';

function loop(now) {
  const dt = Math.min(48, last ? now - last : 16) / 1000 * rate();
  last = now;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i]; f.t += dt;
    const k = 1 - f.t / f.life;
    if (k <= 0) { flashes.splice(i, 1); continue; }
    g.fillStyle = rgba(f.color, f.a * k * k);
    g.fillRect(0, 0, W, H);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.t += dt;
    const k = r.t / r.life;
    if (k >= 1) { rings.splice(i, 1); continue; }
    const e = 1 - (1 - k) ** 3;
    g.strokeStyle = rgba(r.color, (1 - k) * r.a);
    g.lineWidth = r.width * (1 - k) + 1;
    g.beginPath(); g.ellipse(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, (r.r0 + (r.r1 - r.r0) * e) * r.flat, 0, 0, Math.PI * 2); g.stroke();
  }
  for (let i = beams.length - 1; i >= 0; i--) {
    const b = beams[i]; b.t += dt;
    const k = b.t / b.life;
    if (k >= 1) { beams.splice(i, 1); continue; }
    const grow = Math.min(1, k * 5), w = b.width * (k < 0.7 ? 1 : (1 - k) / 0.3);
    const x1 = b.x0 + (b.x1 - b.x0) * grow, y1 = b.y0 + (b.y1 - b.y0) * grow;
    for (const [m, c, a] of [[3.2, b.color, 0.16], [1.7, b.color, 0.45], [0.7, b.core, 0.95]]) {
      g.strokeStyle = rgba(c, a); g.lineWidth = w * m; g.lineCap = 'round';
      g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(x1, y1); g.stroke();
    }
    if (b.prism) for (const [o, c] of [[-1, '#ff4fd8'], [1, '#3ef0ff']]) {
      g.strokeStyle = rgba(c, 0.5); g.lineWidth = w * 0.5;
      g.beginPath(); g.moveTo(b.x0, b.y0 + o * w * 0.9); g.lineTo(x1, y1 + o * w * 0.9); g.stroke();
    }
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt;
    if (p.t >= p.life) { p.arrive?.(); parts.splice(i, 1); continue; }
    if (p.delay > 0) { p.delay -= dt; p.t -= dt; continue; }
    if (p.path) { // travels a curve from a to b
      const k = Math.min(1, p.t / p.life), e = p.ease ? p.ease(k) : k;
      const u = 1 - e;
      p.x = u * u * p.ax + 2 * u * e * p.cx + e * e * p.bx;
      p.y = u * u * p.ay + 2 * u * e * p.cy + e * e * p.by;
      if (k >= 1 && p.arrive) { p.arrive(); p.arrive = null; }
    } else {
      p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    p.rot += p.vr * dt;
    const k = p.t / p.life, a = p.fade ? Math.min(1, (1 - k) * 2.5) * Math.min(1, p.t * 30) : 1, s = p.size * (p.shrink ? 1 - k * 0.7 : 1);
    if (p.trail) { p.trail.push(p.x, p.y); if (p.trail.length > 16) p.trail.splice(0, 2);
      g.strokeStyle = rgba(p.color, 0.5 * a); g.lineWidth = s * 0.8; g.lineCap = 'round';
      g.beginPath(); for (let j = 0; j < p.trail.length; j += 2) (j ? g.lineTo : g.moveTo).call(g, p.trail[j], p.trail[j + 1]); g.stroke(); }
    g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = a;
    draw(p, s);
    g.restore();
  }
  g.globalAlpha = 1;
  if (parts.length || beams.length || rings.length || flashes.length) raf = requestAnimationFrame(loop);
  else { raf = 0; last = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
}
function draw(p, s) {
  switch (p.shape) {
    case 'glow': {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, s);
      gr.addColorStop(0, rgba(p.core ?? '#ffffff', 1)); gr.addColorStop(0.35, rgba(p.color, 0.85)); gr.addColorStop(1, rgba(p.color, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 2); g.fill(); break;
    }
    case 'spark': g.fillStyle = rgba(p.color, 1); g.fillRect(-s * 1.8, -s * 0.22, s * 3.6, s * 0.44); break;
    case 'block': g.fillStyle = rgba(p.color, 0.9); g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = rgba('#ffffff', 0.8); g.lineWidth = 1.5; g.strokeRect(-s / 2, -s / 2, s, s); break;
    case 'pixel': g.fillStyle = rgba(p.color, 1); g.fillRect(-s / 2, -s / 2, s, s); break;
    case 'star': {
      g.fillStyle = rgba(p.color, 1); const q = s / 3;
      g.fillRect(-q / 2, -s / 2 - q, q, s + 2 * q); g.fillRect(-s / 2 - q, -q / 2, s + 2 * q, q); g.fillRect(-q * 1.5, -q * 1.5, q * 3, q * 3); break;
    }
    case 'glyph': case 'bit':
      g.globalCompositeOperation = 'source-over';
      g.font = `800 ${s}px "Katagami Sans", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = rgba(p.color, 1); g.fillText(p.text, 0, 0);
      g.globalCompositeOperation = 'lighter'; break;
    case 'window':
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = rgba('#ffffff', 0.95); roundRect(-s, -s * 0.66, s * 2, s * 1.32, s * 0.16); g.fill();
      g.fillStyle = rgba(p.color, 1); roundRect(-s, -s * 0.66, s * 2, s * 0.34, s * 0.16); g.fill();
      g.fillStyle = rgba(p.color, 0.35); g.fillRect(-s * 0.78, -s * 0.1, s * 1.1, s * 0.14); g.fillRect(-s * 0.78, s * 0.16, s * 0.8, s * 0.14);
      g.globalCompositeOperation = 'lighter'; break;
    case 'cursor':
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#ffffff'; g.strokeStyle = '#111'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s); g.lineTo(s * 0.28, s * 0.74); g.lineTo(s * 0.5, s * 1.1); g.lineTo(s * 0.64, s * 1.02); g.lineTo(s * 0.44, s * 0.68); g.lineTo(s * 0.78, s * 0.68); g.closePath(); g.fill(); g.stroke();
      g.globalCompositeOperation = 'lighter'; break;
    case 'hex': {
      g.strokeStyle = rgba(p.color, 1); g.lineWidth = 3; g.fillStyle = rgba(p.color, 0.25);
      g.beginPath(); for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; (i ? g.lineTo : g.moveTo).call(g, Math.cos(a) * s, Math.sin(a) * s); } g.closePath(); g.fill(); g.stroke(); break;
    }
    default: g.fillStyle = rgba(p.color, 1); g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 2); g.fill();
  }
}
function roundRect(x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
function go() { if (!raf) raf = requestAnimationFrame(loop); }

function part(o) {
  parts.push({ x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 0.6, size: 6, color: '#ffffff', shape: 'dot', rot: 0, vr: 0, drag: 2, grav: 0, fade: true, shrink: true, delay: 0, ...o });
  go();
}
export function ring(x, y, color, { r0 = 10, r1 = 140, life = 0.45, width = 10, flat = 0.42, a = 0.9 } = {}) { rings.push({ x, y, color, r0, r1, life, width, flat, a, t: 0 }); go(); }
export function flash(color = '#ffffff', a = 0.35, life = 0.18) { if (!calm.matches) { flashes.push({ color, a, life, t: 0 }); go(); } }
export function burst(x, y, color, { n = 18, speed = 520, shape = 'spark', size = 5, life = 0.5, grav = 0, colors } = {}) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(0.35, 1) * speed;
    part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: a, shape, size: rnd(0.6, 1.2) * size, life: rnd(0.6, 1) * life, color: colors ? colors[i % colors.length] : color, drag: 5, grav, vr: shape === 'spark' ? 0 : rnd(-8, 8) });
  }
}
function travel(a, b, o) {
  return new Promise((arrive) => part({ path: true, ax: a.x, ay: a.y, bx: b.x, by: b.y, cx: o.cx ?? (a.x + b.x) / 2, cy: o.cy ?? (a.y + b.y) / 2, fade: false, shrink: false, ...o, arrive }));
}
const easeIn = (k) => k * k;
const easeOut = (k) => 1 - (1 - k) ** 2;

/** The travel of a move from a to b, by discipline; resolves when it lands. */
export async function shoot(d, a, b, { hits = 1, power = 60 } = {}) {
  const c = disc(d), big = Math.min(1.6, 0.7 + power / 120);
  const arc = (h) => ({ cx: (a.x + b.x) / 2, cy: Math.min(a.y, b.y) - h });
  switch (d) {
    case 'Infra': {
      const ps = [];
      for (let i = 0; i < 5 + hits; i++) ps.push(travel(a, b, { shape: 'block', size: rnd(14, 24) * big, color: i % 2 ? c.hue : c.light, life: 0.34, delay: i * 0.04, vr: rnd(-6, 6), ...arc(rnd(20, 90)), ease: easeIn }));
      await ps[0]; break;
    }
    case 'Agent': {
      const ps = [];
      for (let i = 0; i < 3 + Math.min(3, hits); i++) ps.push(travel(a, b, { shape: 'glow', size: 15 * big, color: c.hue, core: c.light, life: 0.46 + i * 0.05, trail: [], cx: (a.x + b.x) / 2 + rnd(-160, 160), cy: (a.y + b.y) / 2 + rnd(-180, 120), ease: easeOut }));
      await ps[0]; break;
    }
    case 'Data': {
      const ps = [];
      for (let i = 0; i < 22; i++) ps.push(travel({ x: a.x + rnd(-20, 20), y: a.y + rnd(-30, 30) }, { x: b.x + rnd(-24, 24), y: b.y + rnd(-30, 30) }, { shape: 'bit', text: BITS[i % 2], size: rnd(14, 22) * big, color: i % 3 ? c.hue : c.light, life: 0.3, delay: i * 0.012 }));
      await ps[4]; break;
    }
    case 'Game': {
      const star = travel(a, b, { shape: 'star', size: 22 * big, color: c.light, life: 0.42, vr: 14, ...arc(150), trail: [] });
      const t0 = setInterval(() => { const p = parts.find((x) => x.shape === 'star' && x.path); if (p) part({ x: p.x, y: p.y, shape: 'pixel', size: rnd(5, 9), color: [c.hue, c.light, '#ffffff'][Math.floor(rnd(0, 3))], vx: rnd(-60, 60), vy: rnd(-60, 60), life: 0.35 }); }, 24);
      await star; clearInterval(t0); break;
    }
    case 'Shader': {
      part({ x: a.x, y: a.y, shape: 'glow', size: 46 * big, color: c.hue, core: '#ffffff', life: 0.3, fade: true, shrink: false });
      await wait(110);
      beams.push({ x0: a.x, y0: a.y, x1: b.x, y1: b.y, width: 16 * big, color: c.hue, core: '#ffffff', life: 0.5, t: 0, prism: true }); go();
      await wait(110); break;
    }
    case 'Type': {
      const ps = [];
      for (let i = 0; i < 7; i++) ps.push(travel(a, b, { shape: 'glyph', text: GLYPHS[Math.floor(rnd(0, GLYPHS.length))], size: rnd(30, 52) * big, color: i % 2 ? c.hue : '#ffffff', life: 0.4, delay: i * 0.035, vr: rnd(-7, 7), ...arc(rnd(-60, 120)), ease: easeIn }));
      await ps[0]; break;
    }
    case 'Interface': {
      const ps = [];
      for (let i = 0; i < 4; i++) ps.push(travel(a, { x: b.x + rnd(-50, 50), y: b.y + rnd(-50, 40) }, { shape: 'window', size: rnd(22, 32) * big, color: c.hue, life: 0.36, delay: i * 0.06, ...arc(rnd(30, 120)), vr: 0 }));
      await ps[0];
      part({ x: b.x + 26, y: b.y + 14, shape: 'cursor', size: 34, color: '#fff', life: 0.45, fade: true, shrink: false });
      break;
    }
    default: await travel(a, b, { shape: 'glow', size: 18, color: c.hue, life: 0.35 });
  }
}

/** The landing: a ring on the floor, sparks of the discipline's own kind, and a flash for a heavy one. */
export function land(d, b, { hard = 0.4, crit = false, weak = false } = {}) {
  const c = disc(d), n = Math.round((weak ? 8 : 16) + hard * 26);
  const shape = { Infra: 'block', Agent: 'glow', Data: 'bit', Game: 'pixel', Shader: 'spark', Type: 'glyph', Interface: 'window' }[d] ?? 'spark';
  ring(b.x, b.foot - 8, c.hue, { r1: 90 + hard * 160, width: 12 });
  ring(b.x, b.y, '#ffffff', { r1: 60 + hard * 90, flat: 1, width: 6, life: 0.3, a: 0.7 });
  burst(b.x, b.y, c.hue, { n: Math.round(n * 0.6), speed: 380 + hard * 500, shape: 'spark', size: 6, colors: [c.light, '#ffffff', c.hue] });
  for (let i = 0; i < Math.round(n * 0.5); i++) {
    const ang = rnd(0, Math.PI * 2), v = rnd(140, 420) * (0.6 + hard);
    part({ x: b.x, y: b.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 120, grav: 700, drag: 1.5, shape, text: shape === 'bit' ? BITS[i % 2] : GLYPHS[i % GLYPHS.length], size: shape === 'glow' ? rnd(8, 14) : shape === 'window' ? rnd(10, 16) : rnd(8, 16), color: i % 2 ? c.hue : c.light, life: rnd(0.45, 0.8), vr: rnd(-8, 8), core: '#fff' });
  }
  if (crit || hard > 0.32) flash(crit ? '#fff3b0' : '#ffffff', crit ? 0.45 : 0.25);
}

/** A support move: light rising around the caster, of the discipline's colour. */
export function aura(d, at, { color } = {}) {
  const c = disc(d), col = color ?? c.hue;
  ring(at.x, at.foot - 6, col, { r0: 30, r1: 150, width: 8, life: 0.6 });
  for (let i = 0; i < 26; i++) part({ x: at.x + rnd(-at.w * 0.4, at.w * 0.4), y: at.foot - rnd(0, 20), vx: rnd(-10, 10), vy: rnd(-260, -120), drag: 0.5, shape: i % 3 ? 'glow' : 'star', size: rnd(5, 10), color: col, core: '#fff', life: rnd(0.6, 1), delay: rnd(0, 0.25) });
}
/** The light of a card landing on its platform. */
export function arrive(at, color) {
  ring(at.x, at.foot - 6, color, { r0: 20, r1: 220, width: 14, life: 0.55 });
  ring(at.x, at.foot - 6, '#ffffff', { r0: 10, r1: 130, width: 6, life: 0.4 });
  burst(at.x, at.foot - at.h * 0.3, color, { n: 22, speed: 420, colors: [color, '#ffffff'] });
}
/** Confetti for the win, in the winner's colours. */
export function confetti(colors) {
  for (let i = 0; i < 110; i++) part({ x: rnd(0, W), y: rnd(-80, -10), vx: rnd(-60, 60), vy: rnd(120, 300), grav: 160, drag: 0.4, shape: i % 4 ? 'pixel' : 'star', size: rnd(6, 11), color: colors[i % colors.length], life: rnd(1.6, 2.6), vr: rnd(-10, 10), fade: true, shrink: false, delay: rnd(0, 0.6) });
}
