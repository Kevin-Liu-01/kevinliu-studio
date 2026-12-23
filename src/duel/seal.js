// Seal letters as strokes: each a list of runs on a 12 by 12 board, drawn with one even brush, level, upright and square.
// The seal maker's fighter wears them and its moves carve them.
/** @type {Record<string, number[][][]>} */
export const SEAL = {
  // 印, a seal, and 泥, the paste it is pressed in
  in: [[[5, 1.4], [1.2, 1.4], [1.2, 10.6]], [[1.2, 5.2], [5, 5.2]], [[1.2, 9], [5, 9]], [[7, 10.6], [7, 1.4], [10.8, 1.4], [10.8, 6.6], [9, 6.6]]],
  doro: [[[1.2, 1.4], [1.2, 10.6]], [[2.9, 1.4], [2.9, 10.6]], [[4.7, 10.6], [4.7, 1.4], [10.8, 1.4], [10.8, 4.6], [4.7, 4.6]], [[6.9, 6.6], [6.9, 10.6], [10.8, 10.6], [10.8, 9.2]], [[10.6, 6.8], [6.9, 8.6]]],
  S: [[[10.4, 1.4], [1.6, 1.4], [1.6, 6], [10.4, 6], [10.4, 10.6], [1.6, 10.6]]],
  H: [[[1.6, 1.2], [1.6, 10.8]], [[10.4, 1.2], [10.4, 10.8]], [[1.6, 6], [10.4, 6]]],
  I: [[[1.6, 1.4], [10.4, 1.4]], [[6, 1.4], [6, 10.6]], [[1.6, 10.6], [10.4, 10.6]]],
  R: [[[1.6, 10.8], [1.6, 1.4], [10.4, 1.4], [10.4, 6], [1.6, 6]], [[6, 6], [6, 8.4], [10.4, 8.4], [10.4, 10.8]]],
  U: [[[1.6, 1.2], [1.6, 10.6], [10.4, 10.6], [10.4, 1.2]]],
};
export const NAME = ['S', 'H', 'I', 'R', 'U', 'S', 'H', 'I'];
/** Draw one letter in the box x, y, w, h. `k` 0..1 draws that much of it, stroke after stroke; `lw` is the brush in board units. */
export function seal(/** @type {any} */ c, /** @type {string} */ id, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {string} */ ink, lw = 1.25, k = 1, round = false) {
  const runs = SEAL[id] ?? []; c.save(); c.translate(x, y); c.scale(w / 12, h / 12); c.strokeStyle = ink; c.lineWidth = lw; c.lineCap = round ? 'round' : 'square'; c.lineJoin = round ? 'round' : 'miter';
  runs.forEach((r, i) => { const q = Math.min(1, Math.max(0, k * runs.length - i)); if (q <= 0) return; let L = 0; for (let j = 1; j < r.length; j++) L += Math.hypot((r[j]?.[0] ?? 0) - (r[j - 1]?.[0] ?? 0), (r[j]?.[1] ?? 0) - (r[j - 1]?.[1] ?? 0)); if (q < 1) c.setLineDash([L * q, L * 2]); else c.setLineDash([]); c.beginPath(); for (const [a = 0, b = 0] of r) c.lineTo(a, b); c.stroke(); });
  c.restore();
}
/** Nicks out of an inked edge, the same ones every time. */
export function wear(/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {string} */ paper, n = 60, r = 5) { let s = 7; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647); c.fillStyle = paper; for (let i = 0; i < n; i++) { const e = Math.floor(q() * 5), a = q(), px = e === 0 ? 0 : e === 1 ? w : a * w, py = e === 2 ? 0 : e === 3 ? h : e < 2 ? a * h : q() * h; c.beginPath(); c.ellipse(x + px, y + py, q() * r + 1, q() * r * 0.6 + 1, q() * 3, 0, 7); c.fill(); } }
