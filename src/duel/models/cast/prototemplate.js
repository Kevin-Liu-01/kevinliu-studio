// The eclipse: a black sphere, and the light that gets round it
import { THREE, ball, tor } from '../kit.js';
import { OUT, NOISE } from '../../gfx.js';

/** @param {any} k @returns {{ g: any, tick?: (t: number, a: any) => void }} */
export default function build(k) {
  const g = k.group(), c = k.group(0, 1.35, 0, g), core = k.mesh(ball(0.86, 64), k.mat('#050507', { rough: 0.08, coat: 1, envMapIntensity: 0.45 }), 0, 0, 0, c);
  const u = { uT: { value: 0 }, uC: { value: 0 }, uGone: k.u.uGone };
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; vec4 mv = modelViewMatrix*vec4(0.,0.,0.,1.); mv.xy += position.xy; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `uniform float uT, uC, uGone; varying vec2 vP; ${NOISE}
      void main(){ float r = length(vP), a = atan(vP.y, vP.x); float n = fbm(vec2(cos(a), sin(a))*2.2 + uT*.25 + r*.8); float e = r - .86;
        vec3 hue = .55 + .45*cos(6.2831*(vec3(0., .33, .67) + a/6.2831*2. + n*.7 + r*.5 - uT*.06));
        float rim = exp(-pow(abs(e - .02)*22., 1.6)), cor = exp(-max(e, 0.)*(4.6 - uC*2.4))*(.3 + n*.9), ray = pow(max(0., vn(vec2(a*7., uT*.4))*.6 + vn(vec2(a*17. + 3., uT*.7))*.5), 3.)*exp(-max(e, 0.)*2.4);
        float al = clamp(rim + cor*.75 + ray*.7*(1. + uC), 0., 1.)*smoothstep(2.15, 1.5, r)*step(.8, r)*(1. - uGone);
        vec3 col = mix(hue*1.5, vec3(1.9), clamp(rim*.8, 0., 1.)) + hue*ray*(.8 + uC*2.); gl_FragColor = vec4(col, al); ${OUT} }` }));
  halo.renderOrder = 3; c.add(halo);
  const rings = [0, 1, 2].map((i) => { const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520, transparent: true, opacity: 0.85, clearcoat: 1 }); const o = k.mesh(tor(1.12 + i * 0.13, 0.018 + (2 - i) * 0.007, 100), k.alive(m), 0, 0, 0, c); o.rotation.set(1.25 + i * 0.16, i * 0.35, 0); return o; });
  const bits = Array.from({ length: 14 }, (_, i) => k.mesh(new THREE.TetrahedronGeometry(0.05 + (i % 3) * 0.02), k.lit(['#9ad8ff', '#ffb3e0', '#fff0a8', '#b8ffd9'][i % 4], 1.6), 0, 0, 0, c));
  return { g, tick(t, a) { u.uT.value = t; u.uC.value = a.charge + a.strike * 1.5; c.position.y = 1.35 + Math.sin(t * 1.1) * 0.06; core.scale.setScalar(1 - a.charge * 0.1 + a.strike * 0.08); rings.forEach((r, i) => { r.rotation.z = t * (0.3 + i * 0.1); r.rotation.x = 1.25 + i * 0.16 + Math.sin(t * 0.6 + i) * 0.12 + a.charge * 1.4; }); bits.forEach((b, i) => { const q = t * (0.5 + a.charge * 3) + i * 0.449, r = 1.35 - a.charge * 0.4 + (i % 4) * 0.08; b.position.set(Math.cos(q) * r, Math.sin(q * 0.7 + i) * 0.5, Math.sin(q) * r); b.rotation.set(q * 2, q, 0); }); } };
}
