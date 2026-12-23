// Small orthographic renderer for the Arena's offline sprite bake. Units are native pixels.
// Y is height off the stage, Z points towards the viewer. The runtime only sees WebP.
export const W = 160,
  H = 128,
  tau = 2 * Math.PI;
const { min, max, floor, sin, cos, hypot } = Math;
const z = new Float32Array(W * H),
  paint = new Uint32Array(W * H),
  normal = new Float32Array(W * H);
/** @typedef {number[]} Vec */
/** @type {(a: Vec, b: Vec) => Vec} */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** @type {(a: Vec, b: Vec) => Vec} */
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
/** @type {(v: Vec) => Vec} */
const unit = ([x, y, z]) => {
  const d = hypot(x, y, z) || 1;
  return [x / d, y / d, z / d];
};
/** @type {(p: Vec, axis: Vec, scale?: number) => Vec} */
const at = ([x, y, z], [u, v, w], s = 1) => [x + s * u, y + s * v, z + s * w];
let transform;
export const project = (point) => transform(point);
export function begin(yaw = 0.44, pitch = 0.235, zoom = 1, clearance = 0) {
  z.fill(-1e6);
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(pitch),
    d = sin(pitch);
  transform = ([x, y, v]) => [
    W / 2 + zoom * (a * x - b * v),
    H - 16 - clearance - zoom * (c * y - d * (a * v + b * x)),
    zoom * (d * y + c * (a * v + b * x)),
  ];
}
export function joint(x, y, v, rx, ry, rz, draw) {
  const outer = transform,
    a = cos(rx),
    b = sin(rx),
    c = cos(ry),
    d = sin(ry),
    e = cos(rz),
    f = sin(rz);
  transform = ([i, j, k]) => {
    const l = a * j - b * k,
      m = b * j + a * k,
      n = c * i - d * m;
    return outer([x + e * n - f * l, y + e * l + f * n, v + d * i + c * m]);
  };
  draw();
  transform = outer;
}
function tri(color, A, B, C) {
  const [x, y, h] = A,
    [u, v, w] = sub(B, A),
    [r, s, t] = sub(C, A);
  const det = u * s - v * r;
  if (Math.abs(det) < 0.005) return;
  const [nx, ny, nz] = unit(cross([u, v, w], [r, s, t]).map((n) => n * Math.sign(det)));
  const dot = -nx * 0.45 - ny * 0.77 + nz * 0.45;
  const spec = max(0, -nx * 0.28 - ny * 0.45 + nz * 0.846);
  const value =
    color > 0xffffff
      ? 2
      : Math.round((0.35 + 0.65 * max(0, dot) + 0.16 * max(0, -nx) + 0.22 * (1 - nz) ** 3 + 0.36 * spec ** 18) * 10) / 10;
  const l = max(0, Math.ceil(min(x, x + u, x + r))),
    top = max(0, Math.ceil(min(y, y + v, y + s)));
  const right = min(W - 1, floor(max(x, x + u, x + r))),
    bottom = min(H - 1, floor(max(y, y + v, y + s)));
  for (let j = top; j <= bottom; j++)
    for (let i = l; i <= right; i++) {
      const b = ((i - x) * s - (j - y) * r) / det,
        c = ((j - y) * u - (i - x) * v) / det;
      if (b < -0.0001 || c < -0.0001 || b + c > 1.0001) continue;
      const depth = h + w * b + t * c,
        k = i + j * W;
      if (depth >= z[k]) {
        z[k] = depth;
        paint[k] = color;
        normal[k] = value;
      }
    }
}
const patch = (col, a, b, c, d) => {
  tri(col, a, b, c);
  tri(col, a, c, d);
};
export function box(col, x, y, v, w, h, d, topScale = 1) {
  const corners = [];
  for (const b of [-1, 1])
    for (const [a, c] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const q = b === 1 ? topScale : 1;
      corners.push(transform([x + (a * w * q) / 2, y + (b * h) / 2, v + (c * d * q) / 2]));
    }
  const [a, b, c, e, f, g, i, j] = corners;
  patch(col, a, b, c, e);
  patch(col, f, g, i, j);
  for (let m = 0; m < 4; m++) {
    const n = (m + 1) % 4;
    patch(col, corners[m], corners[n], corners[n + 4], corners[m + 4]);
  }
}
// Cone, rod or turned part oriented along any segment.
export function rod(col, start, end, radius, r2 = radius, steps = 12) {
  const dir = unit(sub(end, start));
  const a = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
    b = cross(dir, a);
  let prev, prev2;
  const A = transform(start),
    B = transform(end);
  for (let i = 0; i <= steps; i++) {
    const angle = (tau * i) / steps,
      vec = at(
        a.map((n) => n * cos(angle)),
        b,
        sin(angle),
      );
    const p = transform(at(start, vec, radius)),
      q = transform(at(end, vec, r2));
    if (i) {
      patch(col, prev, p, q, prev2);
      tri(col, prev, p, A);
      tri(col, prev2, q, B);
    }
    prev = p;
    prev2 = q;
  }
}
export function drum(col, x, y, v, r, h, r2 = r, n = 16) {
  rod(col, [x, y - h / 2, v], [x, y + h / 2, v], r, r2, n);
}
export function orb(col, x, y, v, r, h = r, d = r, steps = 14) {
  let prev = [];
  for (let j = 0; j <= steps / 2; j++) {
    const row = [],
      a = (j * tau) / steps;
    for (let i = 0; i <= steps; i++) {
      const b = (i * tau) / steps;
      row.push(transform([x + cos(b) * sin(a) * r, y + cos(a) * h, v + sin(b) * sin(a) * d]));
      if (i && j) patch(col, prev[i - 1], prev[i], row[i], row[i - 1]);
    }
    prev = row;
  }
}
export function ring(col, x, y, v, r, size, steps = 16) {
  for (let i = 0; i < steps; i++) {
    const a = (tau * i) / steps,
      b = (tau * (i + 1)) / steps;
    rod(col, [x + cos(a) * r, y + sin(a) * r, v], [x + cos(b) * r, y + sin(b) * r, v], size, size, 6);
  }
}
export function finish() {
  const pixels = Buffer.alloc(W * H * 4);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const k = x + y * W,
        h = z[k],
        neighbors = [z[k - 1], z[k + 1], z[k - W], z[k + W]];
      const hi = max(...neighbors),
        lo = min(...neighbors);
      if (hi < -1e5 && h < -1e5) continue;
      const i = k * 4;
      pixels[i + 3] = 255;
      if (h < -1e5) {
        pixels[i] = 17;
        pixels[i + 1] = 21;
        pixels[i + 2] = 37;
        continue;
      }
      const light = normal[k],
        col = paint[k],
        glow = light === 2;
      const edge = hi - h > 5,
        rim = h - lo > 8 && (z[k - W] < h - 8 || z[k - 1] < h - 8);
      const shadow = max(0, min(1, (z[k - 2 * W - 1] - h - 3) / 12));
      const key = glow ? 1 : light * (edge ? 0.64 : 1) * (1 - 0.31 * shadow);
      const glint = glow ? 0 : max(0, light - 1.08) * 88 + (rim ? 29 : 0);
      const noise = light < 0.65 && (x + y) & 1 ? -2 : 0;
      const channel = (n, c) => min(255, max(0, Math.round(((n & 255) * key + glint + noise + (1 - key) * c) / 7) * 7));
      pixels[i] = channel(col >> 16, 9);
      pixels[i + 1] = channel(col >> 8, 15);
      pixels[i + 2] = channel(col, 36);
    }
  return pixels;
}
