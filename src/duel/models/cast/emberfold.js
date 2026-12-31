// The lead rig of the convoy: steel plate, a black visor inside a gold ring, a six-petalled fire in its chest and a cannon for
// a forearm. Its back is a car's roof: on `go` it lies down on its four wheels, visor for a nose, and drives.
import { THREE, TAU, rbox, cyl, ball, tor, rod, lathe, slab, poly, fuse, sm } from '../kit.js';
import { at, dye, print, decal, pad, word, sheet, MONO } from '../print.js';

const STEEL = '#7180b2', PALE = '#c6d1f2', COAL = '#1b2030', TAR = '#12141c', ORANGE = '#ff7a1f', GOLD = '#f0b440', HOT = '#ffd27a';
/** The fire's mark: six petals round a bud. */
export function flower(/** @type {any} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, petal = ORANGE, bud = '#fff3c4') {
  c.save(); c.translate(x, y); c.fillStyle = petal; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.ellipse(0, -r * 0.6, r * 0.29, r * 0.4, 0, 0, 7); c.fill(); } c.fillStyle = bud; c.beginPath(); c.arc(0, 0, r * 0.27, 0, 7); c.fill(); c.restore();
}
function paint(/** @type {any} */ c) {
  // the visor: black glass, a cold star, a line of light under it
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#46536f'); g.addColorStop(0.3, '#141a28'); g.addColorStop(0.75, '#090c14'); g.addColorStop(1, '#2b3550'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  c.fillStyle = 'rgba(150,175,225,.35)'; c.beginPath(); c.ellipse(170, 130, 96, 40, -0.5, 0, 7); c.fill(); c.strokeStyle = '#2f9fc4'; c.lineWidth = 7; c.beginPath(); c.arc(256, 210, 190, 0.5, Math.PI - 0.5); c.stroke();
  // the canopy: two panes of the same glass and the sky in them
  const h = c.createLinearGradient(512, 0, 1024, 300); h.addColorStop(0, '#0d1220'); h.addColorStop(0.45, '#24324f'); h.addColorStop(0.5, '#6d8cc0'); h.addColorStop(0.56, '#22304c'); h.addColorStop(1, '#0b0f1a'); c.fillStyle = h; c.fillRect(512, 0, 512, 320);
  // a bonnet, striped
  c.fillStyle = STEEL; c.fillRect(512, 320, 512, 320); c.fillStyle = ORANGE; c.fillRect(696, 320, 144, 320); c.fillStyle = PALE; c.fillRect(676, 320, 10, 320); c.fillRect(850, 320, 10, 320); word(c, '07', 768, 530, 130, '#1b2030', 800, 'center'); c.strokeStyle = '#4d5a86'; c.lineWidth = 6; c.strokeRect(530, 338, 476, 284);
  // hazard stripes
  c.save(); c.beginPath(); c.rect(0, 512, 512, 96); c.clip(); c.fillStyle = '#ffb02e'; c.fillRect(0, 512, 512, 96); c.fillStyle = TAR; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 72, 608); c.lineTo(i * 72 + 36, 608); c.lineTo(i * 72 + 92, 512); c.lineTo(i * 72 + 56, 512); c.fill(); } c.restore();
  // a door plate, a maker's plate
  pad(c, 0, 640, 256, 256, 0, PALE); c.strokeStyle = '#7f8db8'; c.lineWidth = 7; c.strokeRect(16, 656, 224, 224); flower(c, 128, 768, 78, '#e8641a', '#fff0c8');
  pad(c, 256, 640, 256, 128, 0, TAR); word(c, 'FOLD', 384, 716, 62, HOT, 800, 'center'); word(c, 'KEEP ROLLING', 384, 750, 24, '#8fa0cc', 700, 'center', MONO);
}
/** A plate: an outline with thickness. */
const plate = (/** @type {number[][]} */ pts, d = 0.2, bevel = 0.05) => slab(poly(pts), d, bevel, 2, 5);
const flip = (/** @type {number[][]} */ pts, /** @type {number} */ s) => pts.map(([x = 0, y = 0, r = 0]) => [x * s, y, r]);

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), map = sheet(k, paint), on = { vertexColors: true, map }, paintwork = k.mat('#ffffff', { ...on, rough: 0.3, metal: 0.25, coat: 0.7 }), rubber = k.mat('#ffffff', { ...on, rough: 0.66 }), metal = k.mat('#ffffff', { vertexColors: true, rough: 0.26, metal: 0.9 }), lit = k.lit('#ffffff', 1.25, on), fire = k.lit('#ffffff', 1.7, { vertexColors: true }), glint = k.lit('#ffffff', 1.4, { vertexColors: true });
  const put = (/** @type {any} */ to, /** @type {any} */ m, /** @type {any[]} */ ...gs) => { const o = k.mesh(fuse(gs), m, 0, 0, 0, to); if (m === lit || m === fire || m === glint) o.castShadow = false; return o; };
  const X = Math.PI / 2, base = k.group(0, 1.26, 0, g), b = k.group(0, 0, 0, base); b.scale.setScalar(1.13);
  // a wheel: tyre, blocks, a dished rim of five spokes, a ring of light. It turns about x
  const wheel = (/** @type {any} */ to, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ r, /** @type {number} */ s) => {
    const q = k.group(x, y, z, to), w = r * 0.6;
    put(q, rubber, dye(at(lathe([[r * 0.6, -w / 2], [r * 0.9, -w / 2], [r * 0.97, -w * 0.36], [r * 0.97, w * 0.36], [r * 0.9, w / 2], [r * 0.6, w / 2], [r * 0.6, -w / 2]], 32), 0, 0, 0, 0, 0, X), TAR, 1), ...Array.from({ length: 14 }, (_, i) => dye(at(new THREE.BoxGeometry(w * 0.86, r * 0.1, r * 0.2), 0, r * 0.96, 0, (i / 14) * TAU), '#232735', 1)));
    put(q, metal, dye(at(cyl(r * 0.62, w * 0.5, 28), 0, 0, 0, 0, 0, X), '#4a5578', 1), dye(at(tor(r * 0.6, r * 0.055, 28), s * w * 0.5, 0, 0, 0, X), '#dfe6f8', 1), ...Array.from({ length: 5 }, (_, i) => dye(at(rbox(0.05, r * 0.56, r * 0.17, 0.02, 1).translate(0, r * 0.3, 0), s * w * 0.4, 0, 0, (i / 5) * TAU), '#cfd8f0', 1)), dye(at(cyl(r * 0.17, 0.07, 18), s * w * 0.44, 0, 0, 0, 0, X), ORANGE, 1), dye(at(tor(r * 0.45, r * 0.035, 28), s * w * 0.34, 0, 0, 0, X), ORANGE, 1)); return { q, r };
  };
  // ------------------------------------------------ the trunk
  const ribs = [0, 1, 2].map((i) => dye(at(cyl(0.31 - i * 0.012, 0.075, 28), 0, 0.02 + i * 0.1, 0), COAL));
  put(b, rubber, ...ribs, dye(at(rbox(0.66, 0.3, 0.5, 0.09, 3), 0, -0.1, 0), COAL), dye(at(cyl(0.19, 0.2, 24), 0, 1.24, 0), TAR), ...[-1, 1].flatMap((s) => [dye(at(rbox(0.3, 0.46, 0.44, 0.06, 2), s * 0.73, 0.62, 0), COAL), dye(at(plate(flip([[0.42, 0.66, 0.03], [0.72, 0.66, 0.03], [0.72, 0.78, 0.02], [0.42, 0.82, 0.02]], s), 0.05, 0.015), 0, 0, 0.455), TAR, 1), ...[0, 1, 2].map((i) => dye(at(rbox(0.2, 0.05, 0.06, 0.02, 1), s * 0.44, 0.36 + i * 0.075, 0.335 + i * 0.012), TAR))]), dye(at(cyl(0.33, 0.12, 6), 0, 0.84, 0.36, X), TAR, 1));
  const pec = [[0.31, 1.13, 0.03], [0.74, 1.09, 0.05], [0.84, 0.74, 0.05], [0.5, 0.42, 0.05], [0.2, 0.42, 0.04], [0.36, 0.7, 0.02], [0.4, 0.92, 0.02]];
  put(b, paintwork,
    dye(at(plate([[-0.38, 0.24, 0.05], [0.38, 0.24, 0.05], [0.84, 0.7, 0.06], [0.8, 1.12, 0.08], [0.34, 1.24, 0.05], [-0.34, 1.24, 0.05], [-0.8, 1.12, 0.08], [-0.84, 0.7, 0.06]], 0.66, 0.1), 0, 0, 0), STEEL, 0.62),
    ...[-1, 1].flatMap((s) => [dye(at(plate(flip(pec, s), 0.17, 0.045), 0, 0, 0.36), PALE, 0.72), dye(at(plate(flip([[0.4, 1.24, 0.02], [0.68, 1.2, 0.03], [0.6, 1.46, 0.03], [0.48, 1.5, 0.02]], s), 0.2, 0.04), 0, 0, 0.08, 0.1), STEEL, 0.7),
      dye(at(plate(flip([[0.42, 0.98, 0.02], [0.74, 0.95, 0.02], [0.73, 1.0, 0.02], [0.42, 1.03, 0.02]], s), 0.05, 0.015), 0, 0, 0.455), ORANGE, 1), dye(at(plate(flip([[0.06, 0.16, 0.02], [0.27, 0.16, 0.03], [0.32, 0.38, 0.03], [0.06, 0.38, 0.02]], s), 0.12, 0.03), 0, 0, 0.32), STEEL, 0.8), dye(at(plate(flip([[0.05, -0.24, 0.03], [0.3, -0.12, 0.03], [0.36, 0.03, 0.03], [0.05, 0.03, 0.02]], s), 0.14, 0.035), 0, 0, 0.27), PALE, 0.7)]),
    dye(at(plate([[-0.11, 1.16, 0.02], [0.11, 1.16, 0.02], [0.17, 1.28, 0.02], [-0.17, 1.28, 0.02]], 0.24, 0.03), 0, 0, 0.26), ORANGE));
  // the core
  const core = k.group(0, 0.84, 0.44, b), bloom = k.group(0, 0, 0.02, core); put(core, metal, dye(at(tor(0.29, 0.04, 40), 0, 0, 0), GOLD, 1), ...Array.from({ length: 6 }, (_, i) => dye(at(cyl(0.028, 0.05, 6), Math.cos((i / 6) * TAU) * 0.29, Math.sin((i / 6) * TAU) * 0.29, 0.035, X), '#fff0c0', 1)));
  put(bloom, fire, ...Array.from({ length: 6 }, (_, i) => dye(ball(0.085, 14).scale(0.86, 1.18, 0.42).translate(0, 0.155, 0).rotateZ((i / 6) * TAU), '#ff6a12', 1)), ...Array.from({ length: 6 }, (_, i) => dye(ball(0.045, 10).scale(0.8, 1.4, 0.5).translate(0, 0.14, 0.03).rotateZ((i / 6) * TAU), '#ffb347', 1)), dye(ball(0.078, 16).scale(1, 1, 0.7), '#fff1b8', 1));
  // ------------------------------------------------ its back, which is the car's roof
  put(b, paintwork, dye(at(plate([[-0.36, 0.42, 0.05], [0.36, 0.42, 0.05], [0.5, 0.62, 0.05], [0.44, 1.16, 0.08], [-0.44, 1.16, 0.08], [-0.5, 0.62, 0.05]], 0.24, 0.07), 0, 0, -0.4), STEEL, 0.75), at(decal(0.62, 0.36, [512, 320, 512, 320]), 0, 0.99, -0.523, 0.0, Math.PI), at(print(ball(1, 26).scale(0.33, 0.25, 0.16), [512, 0, 512, 320], 0.7, 0.52), 0, 0.68, -0.5),
    ...[-1, 1].flatMap((s) => [dye(at(plate(flip([[0.5, 0.56, 0.04], [0.84, 0.72, 0.04], [0.82, 1.1, 0.05], [0.5, 1.18, 0.04]], s), 0.12, 0.035), 0, 0, -0.38, 0, s * 0.18), PALE, 0.75), dye(at(plate(flip([[0.34, 0.5, 0.02], [0.4, 0.52, 0.02], [0.4, 0.86, 0.02], [0.33, 0.9, 0.02]], s), 0.1, 0.02), 0, 0, -0.55), PALE)]));
  put(b, metal, ...[0, 1, 2, 3].map((i) => dye(at(rbox(0.17 - i * 0.012, 0.062, 0.13, 0.025, 2), 0, 0.36 - i * 0.1, -0.33 + i * 0.014), '#8d99bd', 1)), ...[-1, 1].flatMap((s) => [dye(at(lathe([[0.05, 0.1], [0.1, 0.08], [0.1, -0.04], [0.15, -0.2], [0.17, -0.24], [0.13, -0.24], [0.08, -0.06], [0, -0.04]], 26), s * 0.32, 0.28, -0.44, 0.55), '#aab4d2', 0.6), dye(rod([s * 0.32, 0.36, -0.44], [s * 0.42, 0.62, -0.5], 0.045, 10), GOLD, 1)]));
  put(b, lit, ...[-1, 1].flatMap((s) => [dye(at(rbox(0.22, 0.045, 0.04, 0.018, 2), s * 0.62, 0.68, -0.455, 0, s * 0.18), '#ff3b1e', 1), dye(at(cyl(0.085, 0.02, 20), s * 0.32, 0.17, -0.505, 0.55), '#ff8a2a', 1), dye(at(rbox(0.05, 0.17, 0.02, 0.01, 1), s * 0.62, 0.86, 0.452), ORANGE, 1)]));
  const jets = [-1, 1].map((s) => { const j = k.group(s * 0.32, 0.12, -0.53, b); j.rotation.x = 0.55; put(j, fire, dye(at(cyl(0.012, 0.5, 14, 0.1), 0, -0.25, 0), '#ff5a10', 1), dye(at(cyl(0.008, 0.3, 12, 0.06), 0, -0.14, 0.05), '#ffd98a', 1)); return j; });
  // ------------------------------------------------ shoulders: a wheel each under a wing
  const wheels = [-1, 1].map((s) => wheel(b, s * 1.17, 0.98, 0.16, 0.4, s));
  put(b, paintwork, ...[-1, 1].flatMap((s) => [dye(at(rbox(0.36, 0.4, 0.5, 0.09, 3), s * 0.88, 1.02, 0.08), STEEL, 0.75), dye(new THREE.TorusGeometry(0.485, 0.05, 8, 26, Math.PI * 1.02).scale(1, 1, 3.1).rotateY(X).translate(s * 1.12, 0.99, 0.16), STEEL, 0.8), dye(new THREE.TorusGeometry(0.5, 0.028, 8, 26, Math.PI * 1.02).scale(1, 1, 1.4).rotateY(X).translate(s * 1.25, 0.99, 0.16), ORANGE, 1), dye(at(plate(flip([[0.74, 1.2, 0.03], [1.04, 1.4, 0.04], [0.98, 1.54, 0.03], [0.74, 1.36, 0.03]], s), 0.34, 0.05), 0, 0, 0.06), PALE, 0.8)]));
  put(b, metal, ...[-1, 1].map((s) => dye(rod([s * 0.7, 0.98, 0.16], [s * 1.2, 0.98, 0.16], 0.07, 12), '#7b86a8', 1)), ...[-1, 1].map((s) => dye(rod([s * 0.62, 1.2, -0.3], [s * 0.7, 1.62, -0.44], 0.02, 8), '#aab4d2', 1)), ...[-1, 1].map((s) => dye(rod([s * 0.62, 1.2, -0.3], [s * 0.665, 1.43, -0.375], 0.045, 10), GOLD, 1)));
  // ------------------------------------------------ the head
  const h = k.group(0, 1.34, 0.03, b), halo = k.group(0, 0.36, -0.04, h); put(h, paintwork, at(print(ball(0.335, 40), [0, 0, 512, 512], 0.68, 0.68), 0, 0.35, 0.03), dye(new THREE.SphereGeometry(0.365, 30, 16, 0, TAU, 0, 1.55).rotateX(-0.95).translate(0, 0.35, 0), '#8291c4', 0.7), dye(at(plate([[-0.2, -0.05, 0.03], [0.2, -0.05, 0.03], [0.27, 0.09, 0.03], [0.12, 0.05, 0.02], [-0.12, 0.05, 0.02], [-0.27, 0.09, 0.03]], 0.24, 0.04), 0, 0.06, 0.2, -0.12), PALE, 0.8), dye(at(plate([[-0.05, 0, 0.02], [0.05, 0, 0.02], [0.03, 0.42, 0.02], [-0.03, 0.42, 0.02]], 0.09, 0.025), 0, 0.42, 0.24, -1.0), ORANGE), ...[-1, 0, 1].map((i) => dye(new THREE.TorusGeometry(0.372, i ? 0.016 : 0.03, 6, 16, 1.7).rotateY(-X).rotateX(-1.15).translate(i * 0.13, 0.35, 0).scale(1, 1, i ? 0.95 : 1), i ? COAL : ORANGE, 1)), dye(at(rbox(0.24, 0.12, 0.09, 0.03, 2), 0, 0.09, -0.3, 0.3), PALE, 0.8), ...[-1, 1].map((s) => dye(at(cyl(0.13, 0.1, 24), s * 0.34, 0.33, 0.0, 0, 0, X), STEEL, 0.8)));
  put(h, lit, ...[-1, 1].map((s) => dye(at(tor(0.08, 0.017, 22), s * 0.396, 0.33, 0, 0, X), ORANGE, 1)));
  const star = k.group(0, 0.36, 0.362, h); put(star, glint, ...[0, 1].map((i) => dye(plate(i ? [[-0.24, 0], [0, 0.024], [0.24, 0], [0, -0.024]] : [[0, -0.15], [0.022, 0], [0, 0.15], [-0.022, 0]], 0.012, 0), '#bff4ff', 1)), dye(ball(0.04, 12).scale(1, 1, 0.4), '#ffffff', 1));
  put(halo, metal, dye(tor(0.51, 0.024, 48), GOLD, 1), ...Array.from({ length: 6 }, (_, i) => dye(at(rbox(0.05, 0.11, 0.05, 0.015, 1).translate(0, 0.51, 0), 0, 0, 0, 0, 0, (i / 6) * TAU), '#ffe2a0', 1))); put(halo, lit, dye(at(tor(0.475, 0.008, 40), 0, 0, 0), HOT, 1));
  // ------------------------------------------------ arms
  const arm = (/** @type {number} */ s) => { const p = k.group(s * 0.93, 0.78, 0.04, b), e = k.group(s * 0.05, -0.43, 0, p); put(p, paintwork, dye(at(ball(0.16, 18), 0, 0, 0), ORANGE), dye(at(rbox(0.25, 0.27, 0.3, 0.06, 2), s * 0.04, -0.2, 0), STEEL, 0.8)); put(p, rubber, dye(rod([0, 0, 0], [s * 0.05, -0.43, 0], 0.1, 16), COAL, 1)); put(e, paintwork, dye(at(cyl(0.135, 0.3, 22), 0, 0, 0, 0, 0, X), ORANGE)); return { p, e }; };
  const L = arm(-1), R = arm(1);
  put(L.e, paintwork, dye(at(plate([[-0.14, -0.1, 0.03], [0.14, -0.1, 0.03], [0.2, -0.34, 0.03], [0.16, -0.56, 0.03], [-0.16, -0.56, 0.03], [-0.2, -0.34, 0.03]], 0.36, 0.06), 0, 0, 0), STEEL, 0.75), at(decal(0.24, 0.24, [0, 640, 256, 256]), 0, -0.33, 0.183), dye(at(rbox(0.1, 0.34, 0.12, 0.03, 2), -0.2, -0.33, 0), PALE)); const fist = k.group(0, -0.62, 0, L.e);
  put(fist, rubber, dye(at(cyl(0.09, 0.1, 16), 0, 0.02, 0), COAL, 1), dye(at(rbox(0.25, 0.22, 0.24, 0.06, 3), 0, -0.12, -0.02), TAR, 1), ...[0, 1, 2, 3].map((i) => dye(at(rbox(0.062, 0.12, 0.13, 0.025, 2), -0.105 + i * 0.07, -0.2, 0.08), COAL, 1)), dye(at(rbox(0.07, 0.15, 0.09, 0.03, 2), 0.15, -0.12, 0.08, 0.4), COAL, 1)); put(fist, metal, ...[0, 1, 2, 3].map((i) => dye(at(rbox(0.055, 0.03, 0.1, 0.012, 1), -0.105 + i * 0.07, -0.125, 0.125), '#c3cce4', 1)));
  // the cannon: a sleeve, a waist, a barrel with a fire at the bottom of it
  const gun = k.group(0, -0.06, 0, R.e);
  put(gun, paintwork, dye(at(cyl(0.29, 0.4, 8, 0.24), 0, -0.22, 0, 0, TAU / 16), STEEL, 0.8), dye(at(cyl(0.305, 0.09, 8), 0, -0.4, 0, 0, TAU / 16), PALE), ...[-1, 1].map((s) => dye(at(rbox(0.09, 0.62, 0.2, 0.03, 2), s * 0.29, -0.44, 0), PALE, 0.85)), at(print(new THREE.PlaneGeometry(0.3, 0.13).rotateZ(X), [0, 512, 512, 96], 0.14, 0.32), 0, -0.21, 0.262, -0.12), dye(at(cyl(0.315, 0.12, 30), 0, -0.86, 0), STEEL), at(decal(0.2, 0.1, [256, 640, 256, 128]), 0.3365, -0.42, 0, 0, X, X));
  put(gun, rubber, dye(at(cyl(0.235, 0.4, 28), 0, -0.6, 0), TAR, 1), ...[0, 1, 2].map((i) => dye(at(tor(0.245, 0.026, 28), 0, -0.52 - i * 0.09, 0, X), '#2c3347', 1)), dye(lathe([[0.31, -0.92], [0.33, -0.98], [0.3, -1.02], [0.22, -1.02], [0.2, -0.86], [0, -0.84]], 30), TAR, 1)); put(gun, metal, dye(at(tor(0.265, 0.03, 34), 0, -1.02, 0, X), GOLD, 1)); const muzzle = put(gun, fire, dye(at(tor(0.17, 0.028, 26), 0, -0.93, 0, X), '#ff7a1f', 1), dye(at(ball(0.115, 16).scale(1, 0.5, 1), 0, -0.88, 0), '#ffd98a', 1));
  // ------------------------------------------------ legs
  const legs = [-1, 1].map((s) => { const p = k.group(s * 0.4, -0.1, 0, base), n = k.group(s * 0.03, -0.44, 0.02, p), f = k.group(0, -0.62, 0, n);
    put(p, rubber, dye(rod([0, 0, 0], [s * 0.03, -0.44, 0.02], 0.13, 16), COAL, 1), dye(at(cyl(0.1, 0.4, 18), s * 0.03, -0.44, 0.02, 0, 0, X), TAR, 1)); put(p, paintwork, dye(at(ball(0.18, 18), 0, 0, 0), ORANGE), dye(at(plate([[-0.2, -0.05, 0.04], [0.2, -0.05, 0.04], [0.22, -0.36, 0.04], [-0.22, -0.36, 0.04]], 0.42, 0.06), s * 0.02, 0, 0.02), STEEL, 0.75));
    put(n, paintwork, dye(at(cyl(0.125, 0.37, 20), 0, 0, 0, 0, 0, X), ORANGE), dye(at(plate([[-0.13, 0.12, 0.03], [0.13, 0.12, 0.03], [0.15, -0.06, 0.03], [0, -0.16, 0.03], [-0.15, -0.06, 0.03]], 0.12, 0.04), 0, 0, 0.17, -0.1), PALE), dye(at(plate([[-0.19, -0.08, 0.04], [0.19, -0.08, 0.04], [0.28, -0.36, 0.05], [0.24, -0.58, 0.04], [-0.24, -0.58, 0.04], [-0.28, -0.36, 0.05]], 0.48, 0.08), 0, 0, 0), STEEL, 0.7), dye(at(plate([[-0.09, -0.2, 0.02], [0.09, -0.2, 0.02], [0.13, -0.5, 0.02], [-0.13, -0.5, 0.02]], 0.06, 0.02), 0, 0, 0.245), PALE)); put(n, lit, dye(at(rbox(0.13, 0.035, 0.03, 0.012, 1), 0, -0.3, 0.28), ORANGE, 1), dye(at(rbox(0.2, 0.05, 0.03, 0.015, 1), 0, -0.22, -0.242), '#ff3b1e', 1)); put(n, metal, ...[-1, 1].map((q) => dye(rod([q * 0.09, -0.3, -0.25], [q * 0.09, -0.54, -0.28], 0.035, 10), '#aab4d2', 1)), dye(rod([0, -0.34, 0], [s * 0.36, -0.34, 0], 0.05, 10), '#7b86a8', 1));
    put(f, paintwork, dye(at(rbox(0.5, 0.19, 0.66, 0.07, 3), 0, -0.02, 0.1), STEEL, 0.7), dye(at(rbox(0.44, 0.15, 0.22, 0.06, 3), 0, -0.02, 0.36), PALE, 0.8), dye(at(rbox(0.12, 0.05, 0.4, 0.02, 2), 0, 0.075, 0.14), ORANGE)); put(f, rubber, dye(at(rbox(0.53, 0.07, 0.74, 0.03, 2), 0, -0.1, 0.11), TAR, 1));
    wheels.push(wheel(n, s * 0.41, -0.34, 0, 0.33, s)); return { p, n, f, s }; });

  let turn = 0, last = 0, fold = 0;
  return { g, tick(t, a) {
    const dt = Math.min(0.1, Math.max(0, t - last)); fold += (Math.min(1, Math.max(0, a.go)) - fold) * (1 - Math.exp(-dt * 26));
    const f = sm(0, 1, fold), up = 1 - f, j = a.hurt * Math.sin(t * 58), breath = Math.sin(t * 1.9), c = a.charge * up, hit = a.strike * up, mid = Math.sin(f * Math.PI); last = t;
    // standing on two feet, or lying on four wheels
    base.position.set(j * 0.04, 1.26 * up + 0.7 * f + breath * 0.012 * up - c * 0.13 - a.hurt * 0.08 * up + mid * 0.22, f * -0.25 + hit * 0.14); base.rotation.set(0, 0, 0);
    b.rotation.set((0.03 + c * 0.13 + hit * 0.2 - a.hurt * 0.2) * up + f * 1.66, (Math.sin(t * 0.6) * 0.05 + c * 0.5 - hit * 0.45) * up, j * 0.05); b.position.y = breath * 0.014 * up;
    for (const { p, n, f: q, s } of legs) { p.rotation.set((s > 0 ? 0.12 + c * 0.24 - hit * 0.1 : -0.16 - c * 0.42 - hit * 0.36) * up + f * 1.2, s * 0.16 * up, s * 0.13 * up); n.rotation.x = (0.1 + c * (s > 0 ? 0.1 : 0.3) + (s > 0 ? 0.1 : 0.12) * hit) * up; q.rotation.set((s > 0 ? -0.24 - c * 0.34 : 0.06 + c * 0.12 + hit * 0.24) * up + f * 1.35, 0, -s * 0.13 * up); }
    // the head: a nose when it drives
    h.position.set(0, 1.34 - f * 0.2, 0.03 - f * 0.02); h.rotation.set((-0.03 - c * 0.12 - hit * 0.16 + a.hurt * 0.26 + breath * 0.012) * up - f * 1.6, (Math.sin(t * 0.6 + 0.6) * 0.14 - c * 0.42 + hit * 0.4) * up, j * 0.06); halo.rotation.set(-0.12 * up, 0, t * 0.35 + a.charge * 2.4 + f * 3); halo.scale.setScalar(1 - f * 0.12 + a.charge * 0.06); halo.position.y = 0.36 + Math.sin(t * 1.9 + 0.7) * 0.012;
    const flick = a.hurt > 0.05 ? (Math.sin(t * 70) > 0 ? 1 : 0.15) : Math.sin(t * 0.9) > 0.985 ? 0.25 : 1; star.scale.set((0.94 + Math.sin(t * 2.3) * 0.08 + a.charge * 0.35) * flick, (1 + Math.sin(t * 2.3) * 0.12 + a.charge * 0.4) * flick, 1);
    // arms: one guards, one aims; folded, the fist lies along the sill and the cannon over the wing
    L.p.rotation.set((0.1 - breath * 0.03 - c * 0.5 + hit * 0.7 - a.hurt * 0.4) * up + f * 0.12, 0, (-0.2 - a.hurt * 0.3) * up); L.e.rotation.set((-0.95 + breath * 0.04 - c * 0.5 + hit * 0.3) * up, 0.35 * up, 0); fist.rotation.x = -0.15 * up;
    R.p.rotation.set((0.3 + breath * 0.03 + c * 0.5 - hit * 1.72 + a.hurt * 0.2) * up + f * 1.25, (-0.42 + c * 0.2 + hit * 0.42) * up, (0.16 + c * 0.1 - hit * 0.1) * up); R.e.rotation.set((-1.62 - c * 0.15 + hit * 1.5) * up - f * 4.3, 0, 0); gun.position.y = -0.06 + c * 0.05 - hit * 0.02;
    const glow = 1.35 + Math.sin(t * 3.1) * 0.18 + a.charge * 1.3 + a.strike * 0.9 + f * 0.3 - a.hurt * 0.7; fire.color.setScalar(Math.max(0.35, glow)); bloom.rotation.z = t * 0.5 + a.charge * 3; bloom.scale.setScalar(1 + Math.sin(t * 3.1) * 0.03 + a.charge * 0.16 + a.strike * 0.1); muzzle.scale.setScalar(1);
    const burn = Math.max(0.001, a.charge * 0.55 + f * 1.1 + hit * 0.7), lick = 0.86 + Math.sin(t * 41) * 0.14; for (const q of jets) { q.visible = burn > 0.02; q.scale.set(0.8 + burn * 0.35, burn * lick, 0.8 + burn * 0.35); }
    // a wheel idles on two feet, winds up with a blow, and runs when it drives
    turn += dt * (0.25 + a.charge * 16 + f * 24); for (const { q, r } of wheels) q.rotation.x = turn * (0.4 / r);
  } };
}
