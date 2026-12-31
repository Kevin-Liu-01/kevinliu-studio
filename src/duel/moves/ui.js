// Drawing for the screens moves put in the world: the site's faces, panels, windows, pointers and typing, on a plain 2D
// context. Every function takes the context first. Sizes are canvas pixels.
export const SANS = '"Katagami Round", "Helvetica Neue", Arial, sans-serif', MONO = '"Katagami Mono", ui-monospace, Menlo, monospace';
export const INK = '#1b2338', DIM = '#66718a', LINE = '#dde4ee', PAPER = '#ffffff', NIGHT = '#10151f';
/** Words. `size` 34 or more reads from the wide shot; under 26 does not. Returns the width. */
export function text(g, s, x, y, { size = 34, weight = 600, color = INK, align = 'left', base = 'middle', mono = false, max = 0, alpha = 1 } = {}) {
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${mono ? MONO : SANS}`; g.textAlign = align; g.textBaseline = base; g.fillStyle = color;
  let w = g.measureText(s).width; if (max && w > max) { g.font = `${weight} ${(size * max) / w}px ${mono ? MONO : SANS}`; w = max; }
  g.fillText(s, x, y); g.restore(); return w;
}
export function box(g, x, y, w, h, r = 14, fill = PAPER, stroke = '', lw = 3) { if (w <= 0 || h <= 0) return; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
export function dot(g, x, y, r, fill = INK) { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
export function line(g, pts, color = INK, lw = 5, k = 1) { if (pts.length < 2) return; g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (k < 1) g.setLineDash([Math.max(0.01, L * k), L * 2]); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); }
/** An app window filling the canvas: a title bar 64 px tall, then your space. Returns the space `{ x, y, w, h }`. */
export function win(g, W, H, { title = '', dark = false, tone = '' } = {}) { g.fillStyle = dark ? NIGHT : PAPER; g.fillRect(0, 0, W, H); g.fillStyle = tone || (dark ? '#1c2433' : '#eef2f7'); g.fillRect(0, 0, W, 64); ['#ff6b5e', '#ffc53d', '#3ecf7a'].forEach((c, i) => dot(g, 34 + i * 30, 32, 9.5, c)); if (title) text(g, title, W / 2, 33, { size: 28, weight: 700, color: dark || tone ? '#ffffff' : INK, align: 'center' }); return { x: 32, y: 88, w: W - 64, h: H - 112 }; }
/** The part of a string typed after `t` seconds. */
export const typed = (s, t, cps = 28) => s.slice(0, Math.max(0, Math.floor(t * cps)));
export function caret(g, x, y, t, { h = 40, color = INK } = {}) { if ((t * 2.4) % 1 < 0.6) { g.fillStyle = color; g.fillRect(x + 3, y - h / 2, 4, h); } }
/** A pointer with its tip at x, y; `name` hangs a label on it. */
export function pointer(g, x, y, { color = INK, s = 1.5, name = '' } = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); [[0, 0], [0, 27], [7, 21], [12, 32], [17, 30], [12, 19], [21, 19]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = color; g.fill(); if (name) { g.font = `700 17px ${SANS}`; const w = g.measureText(name).width; box(g, 16, 32, w + 18, 27, 8, color); text(g, name, 25, 46, { size: 17, weight: 700, color: '#fff' }); } g.restore(); }
export function check(g, x, y, r, { color = '#1fb573', k = 1 } = {}) { dot(g, x, y, r * Math.min(1, k * 2), color); if (k > 0.3) line(g, [[x - r * 0.42, y + r * 0.02], [x - r * 0.1, y + r * 0.34], [x + r * 0.45, y - r * 0.34]], '#fff', r * 0.24, Math.min(1, (k - 0.3) / 0.7)); }
export function cross(g, x, y, r, { color = '#e5484d' } = {}) { dot(g, x, y, r, color); const q = r * 0.36; line(g, [[x - q, y - q], [x + q, y + q]], '#fff', r * 0.24); line(g, [[x + q, y - q], [x - q, y + q]], '#fff', r * 0.24); }
export function meter(g, x, y, w, h, k, { fill = '#1fcf8f', back = LINE } = {}) { box(g, x, y, w, h, h / 2, back); box(g, x, y, Math.max(h, w * Math.min(1, Math.max(0, k))), h, h / 2, fill); }
/** A chip with a word in it. Returns its width. */
export function chip(g, s, x, y, { fill = '#e8edf5', color = INK, size = 26, pad = 16 } = {}) { g.font = `700 ${size}px ${SANS}`; const w = g.measureText(s).width + pad * 2; box(g, x, y - size * 0.85, w, size * 1.7, size * 0.6, fill); text(g, s, x + pad, y + 1, { size, weight: 700, color }); return w; }
/** 0 to 1 between two moments, eased. */
export const ramp = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
