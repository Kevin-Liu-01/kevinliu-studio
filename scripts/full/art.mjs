// Prints each card's 3D printing (src/lib/full.ts): its foil (src/full/foil/<id>.avif, under everything), its figure
// (src/full/figure/<id>.webp, on nothing, over the foil and past the card's edge) with the light and the shadow it casts
// there, and where the figure stands (src/full/figures.json: hundredths of the card's width).
//   PLAYWRIGHT_CORE=<dir> node scripts/full/art.mjs <dir from figures.mjs> [fighter,…|all]
// The foil is a drawing, not a texture: a burst in the card's own colours, over a tunnel of its discipline's marks, in an
// edge whose metal says what the card costs (silver, chrome, prism, gold). It is baked, so a card at rest is two pictures.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';

const [dir = 'heroes', want = 'all'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? 'playwright-core');
const ROOT = new URL('../../', import.meta.url).pathname, EX = path.join(ROOT, 'public/ex');
const load = (/** @type {string} */ f) => { const module = { exports: /** @type {any} */ ({}) }; vm.runInNewContext(fs.readFileSync(path.join(EX, f), 'utf8'), { module, exports: module.exports, globalThis: {}, console, require: () => ({}) }); return module.exports; };
const { FACE } = load('face.gen.js'), { FIGHTERS } = load('fighters.js'), { DISC } = await import('../../src/duel/palette.js');
const W = 1008, H = 1408;
/** Where a hero stands, in hundredths of the card's width: how wide and how tall it may be, and where its feet are. */
const BOX = { w: 104, h: 76, foot: 86 }, PAD = 5;
const KINDS = ['Game', 'Shader', 'Type', 'Interface', 'Agent', 'Infra', 'Data'];
for (const d of ['foil', 'figure']) fs.mkdirSync(path.join(ROOT, 'src/full', d), { recursive: true });

const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform vec3 E, D, G, B; uniform float K, T, Z; uniform vec2 C;
float h1(float n){return fract(sin(n*127.1+Z*3.7)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+Z)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
// one mark of a discipline in its cell (-1 to 1), as a distance
float mark(vec2 q,float s,float k){
  if(k<.5){return min(box(q,vec2(.2,.56),.05),box(q,vec2(.56,.2),.05));}                                             // Game: a pad
  if(k<1.5){return abs(length(q+vec2(sin(q.y*4.+s*6.)*.16,0.))-.44)-.11;}                                             // Shader: a lens
  if(k<2.5){return min(abs(length(q-vec2(-.05,-.08))-.34)-.1,box(q-vec2(.34,.02),vec2(.09,.48),.04));}                // Type: a letter
  if(k<3.5){return s<.5?max(box(q,vec2(.66,.42),.18),-box(q,vec2(.52,.28),.1)):min(max(box(q,vec2(.62,.3),.3),-box(q,vec2(.5,.18),.18)),length(q-vec2(.32,0.))-.12);} // Interface: a panel, a switch
  if(k<4.5){return min(min(length(q-vec2(-.42,.3))-.17,length(q-vec2(.44,.36))-.13),min(length(q-vec2(.05,-.4))-.21,min(seg(q,vec2(-.42,.3),vec2(.05,-.4)),seg(q,vec2(.44,.36),vec2(.05,-.4)))-.05));} // Agent: a graph
  if(k<5.5){vec2 a=abs(q);float d=max(a.x*.866+a.y*.5,a.y)-.56;return max(d,-min(d+.13,min(min(seg(q,vec2(0),vec2(0,-.6)),seg(q,vec2(0),vec2(.5,.3))),seg(q,vec2(0),vec2(-.5,.3)))-.05));} // Infra: a box
  float d=9.;for(int i=0;i<4;i++){float x=-.48+float(i)*.32,v=.2+.42*fract(s*7.3+float(i)*.37);d=min(d,box(q-vec2(x,.6-v),vec2(.1,v),.03));}return d;                                   // Data: bars
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;vec2 q=uv*vec2(100.,139.683),p=(q-C)/100.;float r=length(p),a=atan(p.y,p.x);
  vec2 dir=p/max(r,1e-4);float w=fbm(dir*2.2+vec2(r*3.,Z)),lr=log(r+.03);
  // the ground: hot at the heart, the card's energy, then its second light, then deep
  float swirl=fbm(p*2.6+vec2(w*1.6,-w)+Z)+.0;vec3 deep=D*.42,mid=mix(E,B,smoothstep(.42,.66,swirl)*.85);
  vec3 c=mix(mix(vec3(1.),G,.35),mix(E,vec3(1.),.18),smoothstep(.02,.24,r));c=mix(c,mid,smoothstep(.16,.42,r+.12*(w-.5)));c=mix(c,mix(D,mid,.32),smoothstep(.36,.72,r+.26*(swirl-.5)));c=mix(c,deep,smoothstep(.62,1.05,r));
  // the tunnel of marks, running to the heart
  float rings=3.1,cells=14.;vec2 g=vec2(a/6.28318*cells,-lr*rings);g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),f=(fract(g)-.5)*2.;id.x=mod(id.x,cells);float s=h2(id+3.),on=step(.36,s);
  float ca=1.5707963,m=mark(vec2(f.x,f.y)*1.22,fract(s*9.7),K),px=.9/ (R.x*max(r,.05)*.42);
  float body=smoothstep(px*2.,-px*2.,m)*on*smoothstep(.13,.34,r),edge=smoothstep(px*3.+.05,0.,abs(m))*on*smoothstep(.13,.34,r);
  vec3 lit=mix(mix(E,vec3(1.),.45),B,step(.8,s));c=mix(c,mix(c*.62,lit,step(.7,fract(s*5.3))*.8),body*.55);c+=lit*edge*.34*(1.-smoothstep(.6,1.,r));
  // the burst: broad beams, then hard light
  float beams=0.;for(int i=0;i<3;i++){float fi=float(i),nn=9.+fi*13.,x=(a/6.28318+.5)*nn+fi*.37,j=floor(x),k=h1(mod(j,nn)+fi*31.),ww=.12+.36*h1(mod(j,nn)+fi*77.);float d=abs(fract(x)-.5);beams+=smoothstep(ww*.5,ww*.5-.03-.012/max(r,.04),d)*step(.45,k)*(.5-.13*fi);}
  c+=mix(E,vec3(1.),.4)*beams*.36*smoothstep(.05,.2,r)*(1.-smoothstep(.3,.95,r));
  float hard=0.;for(int i=0;i<2;i++){float nn=61.+float(i)*46.,x=(a/6.28318+.5)*nn,j=mod(floor(x),nn),k=h1(j+float(i)*191.),r0=.14+.42*h1(j+7.),r1=r0+.1+.4*h1(j+13.);float d=abs(fract(x)-.5)*r*6.28318/nn;hard+=step(.72,k)*smoothstep(.0032,.0006,d*(1.+3.*smoothstep(r0,r1,r)))*smoothstep(r0-.02,r0+.05,r)*smoothstep(r1,r0,r);}
  c+=mix(G,vec3(1.),.6)*hard*.95;
  // two turning ribbons of light
  float t1=a+lr*2.1+w*1.4,rb=pow(abs(sin(t1*1.)),26.)*.9+pow(abs(sin(t1*1.5+1.3)),60.)*.8;c+=mix(E,vec3(1.),.55)*rb*smoothstep(.1,.3,r)*(1.-smoothstep(.45,.9,r))*.5;
  // the prism: every card has a breath of it, the dear ones a full sheet
  vec3 pr=hue(fract(a/6.28318*2.+r*1.6+w*.7+uv.y*.4));float amt=.07+.075*(T-1.);c=mix(c,c*(.55+pr*1.1),amt*2.);c+=pr*pow(.5+.5*sin((uv.x*1.3+uv.y)*21.+w*7.),7.)*amt*.8;
  // the etch: fine lines that turn with the burst, as on a pressed card
  c*=1.+.035*sin((r*330.+a*3.+w*9.))*smoothstep(.12,.3,r);
  // glints
  for(int i=0;i<26;i++){float fi=float(i);vec2 s0=vec2(h1(fi+300.),h1(fi+400.)*.74)*vec2(100.,139.683),d=(q-s0)/100.;float sz=.004+.016*pow(h1(fi+500.),3.),l=length(d);c+=vec3(1.)*(sz*sz*.35/(l*l+sz*sz*.05)*.05+exp(-abs(d.x)/sz*2.6-abs(d.y)/sz*26.)+exp(-abs(d.y)/sz*2.6-abs(d.x)/sz*26.))*.9;}
  // the floor under the words
  float fl=smoothstep(82.,103.,q.y);vec3 night=mix(D*.30,vec3(.035,.045,.09),.42);c=mix(c,night+c*.13,fl*.94);
  c=max(c,0.);c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.)*.7);
  // the edge: metal by cost, struck with hard bands of light, an ink line inside it
  float e=-box(q-vec2(50.,69.84),vec2(50.,69.84),4.8),ang=(q.x+q.y*.72)*.052;float bands=.55+.3*sin(ang*1.35+Z)+.22*sin(ang*2.9+1.3+Z);bands=clamp(bands,0.,1.);bands=bands*bands*(3.-2.*bands);
  vec3 lo,hi;if(T<1.5){lo=vec3(.47,.52,.62);hi=vec3(.98,.99,1.);}else if(T<2.5){lo=E*.55+.02;hi=mix(E,vec3(1.),.78);}else if(T<3.5){vec3 pq=hue(fract(ang*.33+uv.x*.25));lo=mix(pq,vec3(.62,.6,.75),.45)*.92;hi=mix(pq,vec3(1.),.76);}else{lo=vec3(.70,.43,.08);hi=vec3(1.,.95,.70);}
  vec3 metal=mix(lo,hi,bands);metal+=vec3(.5)*(smoothstep(.985,1.,sin(ang*1.35+Z))+.7*smoothstep(.99,1.,sin(ang*2.1+2.+Z)));metal=mix(metal,vec3(1.),smoothstep(.55,0.,e)*.55);metal*=1.-.25*smoothstep(1.7,2.35,e);
  float in1=smoothstep(2.35,2.5,e);c=mix(metal,c,in1);c=mix(c,D*.22,smoothstep(2.3,2.42,e)*smoothstep(3.,2.86,e));c+=mix(E,vec3(1.),.6)*smoothstep(2.9,3.02,e)*smoothstep(3.3,3.1,e)*.35*(1.-fl*.7);
  o=vec4(c,1.);
}`;

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage(); await pg.setContent('<canvas id="g"></canvas>');
const rgb = (/** @type {string} */ h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const file = path.join(ROOT, 'src/full/figures.json'), at = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
for (const f of FIGHTERS) {
  if (want !== 'all' && !want.split(',').includes(f.id)) continue;
  const src = path.join(dir, `${f.id}.png`);
  const hero = await sharp(src).trim({ threshold: 10 }).resize(1240, 1240, { fit: 'inside', withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = hero.info, k = Math.min(BOX.w / w, BOX.h / h), hw = w * k, hh = h * k, foot = BOX.foot, x = 50 - hw / 2, y = foot - hh;
  const hues = FACE[f.id].hue, seed = [...f.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 10, [d1, d2] = f.disciplines;
  const png = await pg.evaluate(async ({ FRAG, W, H, u, img, x, y, hw, hh, pad }) => {
    const S = 2, g = /** @type {HTMLCanvasElement} */ (document.querySelector('#g')); g.width = W * S; g.height = H * S; const w = /** @type {any} */ (window), gl = w.gl ??= g.getContext('webgl2', { preserveDrawingBuffer: true }); if (!gl) throw new Error('no WebGL');
    if (!w.pr) { const pr = w.pr = gl.createProgram(), sh = (/** @type {number} */ t, /** @type {string} */ s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(pr, q); }; sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'); sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(pr); }
    gl.useProgram(w.pr); gl.viewport(0, 0, g.width, g.height); gl.uniform2f(gl.getUniformLocation(w.pr, 'R'), g.width, g.height);
    for (const [n, v] of Object.entries(u)) { const l = gl.getUniformLocation(w.pr, n); if (Array.isArray(v)) { if (v.length === 3) gl.uniform3fv(l, v); else gl.uniform2fv(l, v); } else gl.uniform1f(l, v); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const o = new OffscreenCanvas(W, H), c = /** @type {OffscreenCanvasRenderingContext2D} */ (o.getContext('2d')); c.imageSmoothingQuality = 'high'; c.drawImage(g, 0, 0, W, H);
    // the hero's halo stays in the foil; the thin white rim round it and the shade under it are the hero's own, so they move with it
    const i = await createImageBitmap(await (await fetch(img)).blob()), q = W / 100, col = (/** @type {number[]} */ v) => `rgb(${v.map((n) => Math.round(n * 255)).join(' ')})`;
    const sil = (/** @type {OffscreenCanvas} */ on, /** @type {string} */ fill, /** @type {number[]} */ [dx, dy, dw, dh]) => { const s = new OffscreenCanvas(on.width, on.height), z = /** @type {OffscreenCanvasRenderingContext2D} */ (s.getContext('2d')); z.drawImage(i, dx, dy, dw, dh); z.globalCompositeOperation = 'source-in'; z.fillStyle = fill; z.fillRect(0, 0, s.width, s.height); return s; };
    const b64 = async (/** @type {OffscreenCanvas} */ cv) => { const buf = new Uint8Array(await (await cv.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (let j = 0; j < buf.length; j += 32768) s += String.fromCharCode(...buf.subarray(j, j + 32768)); return btoa(s); };
    const clip = new Path2D(); clip.roundRect(3 * q, 3 * q, W - 6 * q, H - 6 * q, 2.4 * q); c.save(); c.clip(clip); c.globalCompositeOperation = 'screen';
    for (const [fill, blur, al] of /** @type {[string, number, number][]} */ ([[col(u.E), 10, 0.8], ['#fff', 5, 0.5]])) { c.globalAlpha = al; c.filter = `blur(${blur * q}px)`; c.drawImage(sil(o, fill, [x * q, y * q, hw * q, hh * q]), 0, 0); } c.restore();
    // k: the hero's px to a hundredth of the card
    const k = i.width / hw, P = Math.round(pad * k), h = new OffscreenCanvas(i.width + 2 * P, i.height + 2 * P), z = /** @type {OffscreenCanvasRenderingContext2D} */ (h.getContext('2d')), at = [P, P, i.width, i.height];
    for (const [fill, blur, al, dx, dy] of /** @type {[string, number, number, number, number][]} */ ([['#070a18', 1.5, 0.5, 0.9, 2.2], ['#fff', 0.34, 0.95, 0, 0], ['#fff', 0.34, 0.95, 0, 0]])) { z.globalAlpha = al; z.filter = `blur(${blur * k}px)`; z.drawImage(sil(h, fill, at), dx * k, dy * k); }
    z.globalAlpha = 1; z.filter = 'none'; z.drawImage(i, P, P); return { art: await b64(o), hero: await b64(h) };
  }, { FRAG, W, H, x, y, hw, hh, pad: PAD, img: `data:image/png;base64,${hero.data.toString('base64')}`, u: { E: rgb(hues.energy), D: rgb(hues.deep), G: rgb(hues.glint ?? '#ffffff'), B: rgb((/** @type {any} */ (DISC)[d2 ?? d1] ?? DISC.Agent).hue), K: KINDS.indexOf(d1), T: f.cost, Z: seed, C: [50, y + hh * 0.46] } });
  const art = Buffer.from(png.art, 'base64'), full = await sharp(Buffer.from(png.hero, 'base64')).resize(1240, 1240, { fit: 'inside', withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true }), { width: fw, height: fh } = full.info;
  const out = (/** @type {string} */ d, /** @type {string} */ n) => path.join(ROOT, 'src/full', d, n), webp = (/** @type {number} */ to, /** @type {string} */ n, q = 80) => sharp(full.data).resize(Math.round(fw * to)).webp({ quality: q, alphaQuality: 86, effort: 5 }).toFile(out('figure', n));
  await Promise.all([sharp(art).avif({ quality: 56, effort: 5 }).toFile(out('foil', `${f.id}.avif`)), sharp(art).resize(W / 2).avif({ quality: 52, effort: 5 }).toFile(out('foil', `${f.id}@s.avif`)),
    webp(1, `${f.id}.webp`, 82), webp(0.5, `${f.id}@s.webp`), sharp(full.data).resize({ width: 168, height: 120, fit: 'inside' }).webp({ quality: 78, alphaQuality: 86, effort: 5 }).toFile(out('figure', `${f.id}@t.webp`))]);
  at[f.id] = { w: fw, h: fh, x: +(x - PAD).toFixed(2), y: +(y - PAD).toFixed(2), s: +(hw + 2 * PAD).toFixed(2) };
  console.log(f.id, fw, fh, `${Math.round(fs.statSync(out('foil', `${f.id}@s.avif`)).size / 1024)}+${Math.round(fs.statSync(out('figure', `${f.id}@s.webp`)).size / 1024)} KB`);
}
fs.writeFileSync(file, `${JSON.stringify(Object.fromEntries(FIGHTERS.filter((/** @type {any} */ f) => at[f.id]).map((/** @type {any} */ f) => [f.id, at[f.id]])), null, 1)}\n`);
await b.close();
