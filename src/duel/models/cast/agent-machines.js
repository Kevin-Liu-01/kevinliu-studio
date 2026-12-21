// The worker and its four parts: five gears that mesh, three small ones behind
import { THREE, TAU, FACE, rbox, cyl, ball, tor, rod, slab, gearShape, fuse } from '../kit.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), white = k.mat('#f4f5f7', { rough: 0.32, coat: 0.5 }), steel = k.mat('#8d97a3', { rough: 0.35, metal: 0.8 }), dark = k.mat('#343b45', { rough: 0.4, metal: 0.6 });
  const gears = [];
  const gear = (x, y, z, r, n, m, name, big) => {
    const o = k.group(x, y, z, g), w = k.group(0, 0, 0, o);
    k.mesh(slab(gearShape(n, r * 0.92, r * 1.03, 0), 0.3, 0.025, 2, 4), m, 0, 0, 0, w);
    k.mesh(tor(r * 0.8, 0.022, 56), steel, 0, 0, 0.15, w);
    for (let i = 0; i < 6; i++) k.mesh(cyl(0.03, 0.05, 12).rotateX(Math.PI / 2), dark, Math.cos((i / 6) * TAU) * r * 0.86, Math.sin((i / 6) * TAU) * r * 0.86, 0.15, w);
    if (name) {
      const t = k.tex(512, 512, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(256, 256, 254, 0, TAU); c.fill(); c.strokeStyle = '#d3d9e0'; c.lineWidth = 3; c.setLineDash([4, 10]); c.beginPath(); c.arc(256, 256, 226, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#14181f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${big ? 78 : 62}px ${FACE}`; const l = name.split('|'); l.forEach((s, i) => c.fillText(s, 256, 256 + (i - (l.length - 1) / 2) * 74 + (big ? 10 : 0))); if (big) for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x * 7 + y * 5 + x * y) % 3) c.fillRect(214 + x * 17, 110 + y * 12, 15, 10); });
      const f = k.mesh(new THREE.CircleGeometry(r * 0.76, 56), k.mat('#ffffff', { map: t, rough: 0.4 }), 0, 0, 0.158, o); f.castShadow = false;
      const b = f.clone(); b.rotation.y = Math.PI; b.position.z = -0.158; o.add(b);
    }
    gears.push([w, n, x, y]);
    return o;
  };
  gear(0, 1.22, 0, 0.86, 48, white, 'Your|Worker', true);
  gear(-1.02, 0.52, 0.06, 0.4, 22, white, 'Sandbox'); gear(1.02, 0.5, 0.06, 0.4, 22, white, 'Tools');
  gear(1.06, 1.94, 0.02, 0.44, 24, white, 'Runtime'); gear(-0.5, 2.36, 0.03, 0.4, 22, white, 'Models');
  gear(-1.13, 1.62, -0.16, 0.3, 16, steel); gear(0.24, 2.52, -0.18, 0.24, 13, steel); gear(0.2, 0.18, -0.16, 0.26, 14, steel);
  // the frame that holds them
  k.mesh(fuse(rod([-1.02, 0.52, -0.22], [0, 1.22, -0.22], 0.05), rod([1.02, 0.5, -0.22], [0, 1.22, -0.22], 0.05), rod([1.06, 1.94, -0.22], [0, 1.22, -0.22], 0.05), rod([-0.5, 2.36, -0.22], [0, 1.22, -0.22], 0.05), rbox(1.5, 0.12, 0.7, 0.05).translate(0, 0.06, -0.2), rod([0, 0.1, -0.24], [0, 1.22, -0.24], 0.08)), dark, 0, 0, 0, g);
  const light = k.lit('#4dff8e', 1.6); const led = k.mesh(ball(0.05, 12), light, 0, 0.09, 0.2, g); void led;
  let spin = 0, last = 0;
  return { g, tick(t, a) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; spin += dt * (0.35 + a.charge * 5 + a.strike * 9); gears.forEach(([w, n], i) => { w.rotation.z = (i ? -1 : 1) * spin * (48 / n) + (i ? TAU / n / 2 : 0); }); } };
}
