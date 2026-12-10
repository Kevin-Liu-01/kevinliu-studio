// kit.js: bundled 2026-12-01T09:08:03.000Z from r3/battle (engine, runtime, broadcast grammar, effects and card files; each card's scene files a chunk) with esbuild 0.28.2. Minified (esbuild minify, keepNames). Read-only copy; see SOURCES.md. Do not edit.
import{a as mt,b as ft,c as dt,d as re,g as pt,h as ht,j as xt}from"./chunk-XMRZUIMO.js";import{a as de,b as pe,f as Ue,j as je,k as ve,m as Ae,q as ut,u as Pe}from"./chunk-RGZGAOJB.js";import{D as et,E as Le,Ea as me,Fa as Be,I as tt,Ia as Oe,J as Q,K as ge,Ka as He,L as J,La as Ie,M as ot,Ma as st,Pa as W,Qa as ee,Ta as $e,Va as We,Wa as Ge,Xa as N,Za as X,a as B,ab as fe,cb as Re,da as rt,ea as nt,fa as at,ga as it,ha as lt,hb as te,ib as oe,jb as Y,la as Ne,lb as ct,ma as v,na as T,qa as j,sa as Fe,xa as ue,ya as Te}from"./chunk-KAY275KM.js";var gt=`precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uStrength;
uniform float uDetail;
uniform float uFrequency;
uniform float uGrain;
uniform float uAmplitude;
uniform float uDensity;
uniform float uBrightness;
uniform float uRotation;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.52;
  for (int index = 0; index < 5; index++) {
    value += amplitude * noise(p);
    p = mat2(1.62, 1.18, -1.18, 1.62) * p + 0.17;
    amplitude *= 0.5;
  }
  return value;
}

vec2 rot2(vec2 v, float a) {
  return mat2(cos(a), -sin(a), sin(a), cos(a)) * v;
}

vec2 studioUv() {
  vec2 uv = gl_FragCoord.xy / max(uResolution.xy, vec2(1.0));
  vec2 p = uv * 2.0 - 1.0;
  p.x *= uResolution.x / uResolution.y;
  return rot2(p, radians(uRotation));
}

vec3 colorRamp(float t) {
  return t < 0.5 ? mix(uColorA, uColorB, t * 2.0) : mix(uColorB, uColorC, (t - 0.5) * 2.0);
}

vec3 inks(float level) {
  return level < 0.25 ? uColorA : level < 0.75 ? uColorB : uColorC;
}

float toneField(vec2 p, float time) {
  float pigment = fbm(p * max(0.72, uDetail * 0.38) + vec2(time, -time * 0.72));
  pigment += sin((p.x * 0.7 + p.y) * uFrequency + time) * 0.13 * uStrength;
  return smoothstep(0.08, 0.92, pigment);
}

vec3 finishColor(vec3 color) {
  float sparkle = (hash(gl_FragCoord.xy + uTime * 23.0) - 0.5) * (uGrain / 100.0) * 0.26;
  return max(vec3(0.0), color * uBrightness + sparkle);
}
`,ye=[{id:"02",name:"bayer-8x8",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.62,detail:3.6,frequency:5.8,grain:45,amplitude:3.2,density:.8,brightness:1,rotation:18},src:`
float bayer2(vec2 position) {
  vec2 cell = mod(floor(position), 2.0);
  return fract(cell.x * 0.5 + cell.y * 0.75);
}

float bayer8(vec2 position) {
  return bayer2(position * 0.25) * 0.0625 + bayer2(position * 0.5) * 0.25 + bayer2(position);
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.36;
  float flow = 0.5 + 0.5 * sin((p.x + p.y * 0.38 + fbm(p * max(0.8, uDetail) + time) * uStrength) * uFrequency);
  float cellSize = mix(1.0, 4.0, uGrain / 100.0);
  float threshold = bayer8(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(flow + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"07",name:"bayer-chunk",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.6,detail:3,frequency:4.6,grain:60,amplitude:3.2,density:.8,brightness:1,rotation:18},src:`
float bayer2(vec2 position) {
  vec2 cell = mod(floor(position), 2.0);
  return fract(cell.x * 0.5 + cell.y * 0.75);
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.26;
  float flow = 0.5 + 0.5 * sin((p.x * 0.9 + p.y * 0.5 + fbm(p * max(0.7, uDetail * 0.5) + time) * uStrength) * uFrequency);
  float cellSize = mix(8.0, 22.0, uGrain / 100.0);
  float threshold = bayer2(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(flow + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"10",name:"bayer-hot",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[1,1,1],strength:.58,detail:3.4,frequency:5,grain:40,amplitude:3.2,density:.8,brightness:1,rotation:10},src:`
float bayer2(vec2 position) {
  vec2 cell = mod(floor(position), 2.0);
  return fract(cell.x * 0.5 + cell.y * 0.75);
}

float bayer8(vec2 position) {
  return bayer2(position * 0.25) * 0.0625 + bayer2(position * 0.5) * 0.25 + bayer2(position);
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.32;
  float flow = 0.5 + 0.5 * sin((p.x + p.y * 0.38 + fbm(p * max(0.8, uDetail) + time) * uStrength) * uFrequency);
  float cores = fbm(p * max(0.5, uDetail * 0.5) - vec2(time * 0.5, time * 0.3));
  float heat = smoothstep(0.58, 0.86, cores) * smoothstep(0.45, 0.9, flow);
  float tone = clamp(flow * 0.72 + heat * 0.7, 0.0, 1.0);
  float cellSize = mix(1.5, 6.0, uGrain / 100.0);
  float threshold = bayer8(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"03",name:"bayer-contour",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.5,detail:3,frequency:3.2,grain:40,amplitude:3.2,density:.8,brightness:1,rotation:0},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv() * (0.42 + uAmplitude * 0.14);
  float time = uTime * 0.3;
  float elevation = fbm(p * max(0.6, uDetail * 0.34) + vec2(time * 0.5, -time * 0.3));
  elevation += sin(p.x * 2.1 + time * 0.8) * 0.22 + cos(p.y * 2.6 - time * 0.6) * 0.18;
  float bands = fract(elevation * uFrequency - time * 0.45);
  float tone = smoothstep(0.06, 0.92, bands) * (0.5 + 0.5 * smoothstep(0.15, 0.85, elevation));
  float cellSize = mix(2.0, 8.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"01",name:"bayer-flow",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.62,detail:3.6,frequency:5.8,grain:48,amplitude:3.2,density:.8,brightness:1,rotation:18},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.36;
  float flow = 0.5 + 0.5 * sin((p.x + p.y * 0.38 + fbm(p * max(0.8, uDetail) + time) * uStrength) * uFrequency);
  float cellSize = mix(2.0, 10.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(flow + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"04",name:"bayer-radial",params:{colorA:[.016,.024,.04],colorB:[.373,.525,.949],colorC:[.812,.878,1],strength:.45,detail:3,frequency:4.5,grain:44,amplitude:3.4,density:.8,brightness:1,rotation:0},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.3;
  float ax = uResolution.x / max(uResolution.y, 1.0);
  vec2 focusL = vec2(-ax * 0.74, 0.12 + sin(time * 0.7) * 0.14);
  vec2 focusR = vec2(ax * 0.74, -0.16 + cos(time * 0.56) * 0.14);
  float distL = length(p - focusL);
  float distR = length(p - focusR);
  float glow = exp(-distL * (0.6 + uFrequency * 0.09)) + exp(-distR * (0.55 + uFrequency * 0.08));
  float rings = 0.5 + 0.5 * sin(min(distL, distR) * (1.8 + uAmplitude * 0.5) - time * 1.3);
  float tone = smoothstep(0.06, 0.9, glow * (0.62 + rings * 0.5));
  tone += (fbm(p * max(0.7, uDetail * 0.4) + time * 0.4) - 0.5) * uStrength * 0.5;
  float cellSize = mix(2.0, 10.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"05",name:"bayer-sweep",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.55,detail:2.6,frequency:2.3,grain:52,amplitude:3.2,density:.8,brightness:1,rotation:-24},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.3;
  float axis = p.x * 0.86 + p.y * 0.5;
  float sweep = 0.5 + 0.5 * sin(axis * uFrequency - time * 1.7);
  sweep = pow(sweep, 1.7);
  float breakup = (fbm(p * max(0.7, uDetail * 0.3) + vec2(time * 0.22, -time * 0.13)) - 0.5) * uStrength;
  float tone = clamp(sweep + breakup, 0.0, 1.0);
  float cellSize = mix(2.0, 10.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"06",name:"bayer-waves",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.4,detail:2.8,frequency:4,grain:36,amplitude:3.2,density:.8,brightness:1,rotation:0},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.22;
  float ax = uResolution.x / max(uResolution.y, 1.0);
  vec2 sourceA = vec2(-ax * 0.66, 0.6);
  vec2 sourceB = vec2(ax * 0.62, -0.55);
  float waveA = sin(length(p - sourceA) * (2.6 + uFrequency * 0.4) - time * 2.1);
  float waveB = sin(length(p - sourceB) * (2.2 + uFrequency * 0.34) - time * 1.7);
  float tone = smoothstep(-1.4, 1.5, waveA + waveB);
  tone += (fbm(p * max(0.6, uDetail * 0.3) + time * 0.5) - 0.5) * uStrength;
  tone = clamp(tone, 0.0, 1.0);
  float cellSize = mix(2.0, 10.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"08",name:"bayer-pulse",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.616,.725,1],strength:.6,detail:3.4,frequency:5.2,grain:48,amplitude:3.2,density:.8,brightness:1,rotation:0},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.3;
  float breath = 0.5 + 0.5 * sin(uTime * 0.4);
  float clouds = fbm(p * max(0.8, uDetail * (0.72 + breath * 0.4)) + vec2(time * 0.4, -time * 0.26));
  float flow = 0.5 + 0.5 * sin((p.x + p.y * 0.38 + clouds * uStrength) * uFrequency + breath * 1.6);
  float tone = flow * (0.35 + 0.75 * breath);
  float cellSize = mix(2.0, 10.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.5 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`},{id:"09",name:"bayer-ink",params:{colorA:[.016,.024,.04],colorB:[.184,.361,.878],colorC:[.373,.525,.949],strength:.62,detail:3.6,frequency:5.4,grain:46,amplitude:3.2,density:.8,brightness:.92,rotation:18},src:`
float bayer4(vec2 position) {
  vec2 cell = mod(floor(position), 4.0);
  float index = cell.x + cell.y * 4.0;
  if (index < 0.5) return 0.0 / 16.0;
  if (index < 1.5) return 8.0 / 16.0;
  if (index < 2.5) return 2.0 / 16.0;
  if (index < 3.5) return 10.0 / 16.0;
  if (index < 4.5) return 12.0 / 16.0;
  if (index < 5.5) return 4.0 / 16.0;
  if (index < 6.5) return 14.0 / 16.0;
  if (index < 7.5) return 6.0 / 16.0;
  if (index < 8.5) return 3.0 / 16.0;
  if (index < 9.5) return 11.0 / 16.0;
  if (index < 10.5) return 1.0 / 16.0;
  if (index < 11.5) return 9.0 / 16.0;
  if (index < 12.5) return 15.0 / 16.0;
  if (index < 13.5) return 7.0 / 16.0;
  if (index < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  vec2 p = studioUv();
  float time = uTime * 0.3;
  float flow = 0.5 + 0.5 * sin((p.x + p.y * 0.38 + fbm(p * max(0.8, uDetail) + time) * uStrength) * uFrequency);
  float tone = pow(flow, 2.4) * 0.9;
  float cellSize = mix(2.0, 10.0, uGrain / 100.0);
  float threshold = bayer4(gl_FragCoord.xy / cellSize);
  float level = floor(clamp(tone + 0.4 - threshold, 0.0, 1.0) * 2.0) / 2.0;
  gl_FragColor = vec4(max(vec3(0.0), inks(level) * uBrightness), 1.0);
}
`}];var G={dark:"#110F0D",ring:"#FCFDFE",violet:"#5864A9",amber:"#977452",ink:"#E9E6DE"},be={u:.503,v:.52,r:.33};function Gt(e,r,i){let n=Ue(e)?.inverse();return n?[n.a*r+n.c*i+n.e,n.b*r+n.d*i+n.f]:[r,i]}B(Gt,"unCam");function Ut(e,r,i,n,t,l){let o=Be(r),[a,u]=je(o),[p,s]=Gt(r,i,n),d=Ue(r),C=d?Math.hypot(d.a,d.b):1;e.box.style.transformOrigin="50% 50%",e.box.style.transform=`translate3d(${(p-a).toFixed(1)}px,${(s-u).toFixed(1)}px,0) rotate(${l.toFixed(2)}deg) scale(${(t/C).toFixed(4)})`}B(Ut,"place");var jt=B(e=>ut(et(Le(e)?.plate.portrait??Le(e)?.plate.poster)),"portraitOf");ee("prototemplate-horizon",{mount(e){return{o:Oe(e,!1),s:de(e)}},frame(e,r,i,n){let{scene:t,params:l}=n,o=pe(e.s,{camera:n});if(!o)return;let[a,u]=Te(n),p=Number(l.fall??0),s=Number(l.impact??580),d=Number(l.out??1e9),C=ue(n,r),y=Fe(n.scene),b=t.outcome.has("miss"),g=t.outcome.has("crit"),k=t.outcome.has("ko"),[m,F]=ve(n,be.u,be.v),f=Math.abs(ve(n,be.u,be.v+be.r)[1]-F),A=-Math.PI/2+Number(l.rim??.62)*y,z=l.size??[.62,.3],w=Number(l.cap??0)*u,O=[m+Math.cos(A)*f*1.02,F+Math.sin(A)*f*1.02],x=[a/2+y*a*.34,u*.34],h=ge(v(r,p,s)),c=T(x[0],O[0],h)+Math.sin(h*Math.PI)*y*a*.04,I=T(x[1],O[1],h)-Math.sin(h*Math.PI)*u*.06,S=T(z[0],z[1],h),_=T(6,28,h)*y;if(b&&r>s-90){let E=Q(v(r,s-90,s+420)),P=A+E*1.6*y;c=m+Math.cos(P)*f*T(1.02,2.4,E*E),I=F+Math.sin(P)*f*T(1.02,2.4,E*E),S=T(z[1],z[1]+.25,E),_=T(28,-40,E)*y}else if(r>=s){let E=v(r,s,s+900);c=T(O[0],m+Math.cos(A)*f*.98,E),I=T(O[1],F+Math.sin(A)*f*.98,E),S=z[1]*(1-.1*E)}let M=(r>=p?1:0)*(1-v(r,d,d+160));e.o.wrap.style.opacity=M.toFixed(3),Ut(e.o,n,c,I,S,_),He(e.o,n,r,s),e.o.p.ink&&!k&&(e.o.p.ink.style.opacity=(.45*v(r,s,s+600)*(b?0:1)).toFixed(3));let D=jt(t.target??t.card),R=J(v(r,p+(s-p)*.2,s)),q=v(r,s,s+300),V=g?Math.PI*2:b?Math.PI*.62:Math.PI*1.72,H=b?V*Math.sin(Math.PI*Math.min(1,R*.5+q*.5)):V*R,L=M*(1-v(r,s+260,s+620));if(D&&H>.01&&L>0){let E=D.naturalWidth,P=D.naturalHeight,U=96,K=f*T(1.24,1.06,Q(q))*(b?1.1:1),Z=w?f+Math.min(K-f,w):K,ce=Math.min(f*T(.4,.15,R),w?w*1.4*T(1,.5,R):1/0)*(1-q*.6),De=w?f-Math.min(f*.1,w*.4):f*.9;o.globalCompositeOperation="lighter";for(let xe=0;xe<U;xe++){let qe=xe/(U-1),Wt=A+(qe-.5)*H,Se=Z*H/U*1.12,Qe=Math.floor(qe*(E-E/U));o.save(),o.translate(m,F),o.rotate(Wt+Math.PI/2),o.globalAlpha=.85*L*(.5+.5*Math.sin(qe*Math.PI)),o.drawImage(D,Qe,P*.1,Math.max(1,E/U),P*.8,-Se/2,-Z-ce/2,Se,ce),b||(o.rotate(Math.PI),o.globalAlpha=.26*L*R,o.drawImage(D,Qe,P*.1,Math.max(1,E/U),P*.8,-Se*.3,-De-ce*.25,Se*.6,ce*.5)),o.restore()}}let $=b?.35*R*(1-q):tt(R*.6+Math.max(0,1-Math.abs(C-s)/140)*.9)*(1-v(C,s+200,s+700));if($>.01&&M>0){o.globalCompositeOperation="lighter",o.strokeStyle=G.ring;for(let[E,P]of[[f*.07*$,.12],[f*.032*(1+$),.3],[Math.max(1.5,f*.012*(1+$)),.9]])o.globalAlpha=$*P*M,o.lineWidth=Math.max(1,E),o.beginPath(),o.arc(m,F,f,A-H/2-.2,A+H/2+.2),o.stroke()}o.globalCompositeOperation="source-over",o.globalAlpha=1},unmount(e){e.o.wrap.remove(),e.s.el.remove()}});var vt=["01","02","03","04","05","06","07","08","09","10"].map(e=>ye.findIndex(r=>r.id===e)),we=["02","08","03","09","07","01","04","10","05","06"].map(e=>ye.findIndex(r=>r.id===e)),kt=ye.map(e=>gt+`
`+e.src),Mt={mount(e){return{gl:mt(e.host.fx,e,kt,.6),moved:!1,ink:null,inkG:null,veil:null,t:0,hid:[]}},frame(e,r,i,n){let t=e.gl;if(!t||!t.held())return;let{scene:l,params:o}=n;if(e.t=r,!e.moved&&o.into){let x=me(n).target;if(x?.world){for(let[h,c,I]of[[x.world,"opacity","0"],[x.holder,"background","transparent"]])h&&(e.hid.push([h,c,h.style.getPropertyValue(c)]),h.style.setProperty(c,I));e.moved=!0}else r>=Number(o.impact??820)-400&&requestAnimationFrame(()=>{e.gl?.held()&&e.t===r&&!e.moved&&Mt.frame(e,r,i,n)})}let a=t.gl,u=Number(o.impact??820),p=Number(o.stop??180),s=Number(o.every??90),d=B(x=>x===0?u:u+p+x*s,"hitAt"),C=Number(o.wind??3),y=8+(r<u?r/1e3*(1+C*(1-v(r,0,u))):u/1e3+(r-u)/1e3*.33),b=B((x,h=!1)=>{if(!t.use(x,h))return!1;let c=ye[x].params;return a.uniform2f(t.u("uResolution"),t.cv.width,t.cv.height),a.uniform1f(t.u("uTime"),y),a.uniform3f(t.u("uColorA"),c.colorA[0],c.colorA[1],c.colorA[2]),a.uniform3f(t.u("uColorB"),c.colorB[0],c.colorB[1],c.colorB[2]),a.uniform3f(t.u("uColorC"),c.colorC[0],c.colorC[1],c.colorC[2]),a.uniform1f(t.u("uStrength"),c.strength),a.uniform1f(t.u("uDetail"),c.detail),a.uniform1f(t.u("uFrequency"),c.frequency),a.uniform1f(t.u("uGrain"),c.grain),a.uniform1f(t.u("uAmplitude"),c.amplitude),a.uniform1f(t.u("uDensity"),c.density),a.uniform1f(t.u("uBrightness"),c.brightness),a.uniform1f(t.u("uRotation"),c.rotation),t.draw(),!0},"draw"),g=0;if(l.outcome.has("hit"))for(let x=0;x<Math.max(1,l.hits);x++)r>=d(x)&&(g=x+1);let k=we[g%we.length],m=o.split,F=l.side==="rival",f=g>0?r-d(g-1):1e9,A=we[(g+we.length-1)%we.length],z=m&&r<m[3]+200?vt.map((x,h)=>{let c=F?9-h:h,I=m[0]+c/10*(m[1]-m[0]),S=m[2]+(9-c)/10*(m[3]-m[2]);return r>=I&&r<S?x:-1}):f<70?vt.map((x,h)=>(F?9-h:h)<f/70*10?k:A):null;if(a.disable(a.SCISSOR_TEST),!z||z.every(x=>x<0))b(k,!0);else{a.clearColor(0,0,0,1),a.clear(a.COLOR_BUFFER_BIT),a.enable(a.SCISSOR_TEST);let x=t.cv.width,h=t.cv.height,c=Math.max(1,Math.round(x/640));for(let I=0;I<10;I++){let S=Math.round(I/10*x),_=Math.round((I+1)/10*x);a.scissor(S,0,Math.max(1,_-S-(I<9?c:0)),h),b(z[I]>=0?z[I]:k)||b(k,!0)}a.disable(a.SCISSOR_TEST)}let w=me(n).target,O=Number(o.print??u);if(o.into&&w&&r>=O){e.ink||(e.veil=document.createElement("i"),e.veil.style.cssText="position:absolute;inset:0;border-radius:inherit;background:#0A1238;pointer-events:none;opacity:0",w.under(e.veil),e.ink=document.createElement("canvas"),e.ink.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:color;opacity:0",w.under(e.ink),e.inkG=e.ink.getContext("2d"));let x=w.root.getBoundingClientRect(),h=t.cv.getBoundingClientRect(),c=e.inkG;if(c&&x.width>0&&h.width>0){let I=t.cv.width/h.width,S=t.cv.height/h.height,_=Math.max(1,Math.round(x.width*.5)),M=Math.max(1,Math.round(x.height*.5));(e.ink.width!==_||e.ink.height!==M)&&(e.ink.width=_,e.ink.height=M),c.clearRect(0,0,_,M),c.save(),c.beginPath(),c.roundRect?c.roundRect(0,0,_,M,_*.048):c.rect(0,0,_,M),c.clip(),c.drawImage(t.cv,(x.left-h.left)*I,(x.top-h.top)*S,x.width*I,x.height*S,0,0,_,M),c.restore();let D=v(ue(n,r),O,O+60);e.ink.style.opacity=(.92*D).toFixed(3),e.veil&&(e.veil.style.opacity=(.5*D).toFixed(3))}}},unmount(e){for(let[r,i,n]of e.hid)n?r.style.setProperty(i,n):r.style.removeProperty(i);ft(e.gl),e.ink?.remove(),e.veil?.remove()}};ee("prototemplate-presets",Mt);var _e=["a","g","R","k","\u03BB","\u0416","\u044F","\u0639","\u0644","\u05E9","\u05D0","\u0915","\u0939","\u5B57","\u8A9E","\u6587","\uD55C","\uAE00","\xDF","\xF8","\u03A9","\u03B4","\u064A","\u05EA"];function Vt(e){let r=e.host.calloutText,i=e.host.root.getBoundingClientRect(),n=(e.host.root.clientWidth||i.width)/Math.max(1,i.width),t=r.firstChild,l=[];if(t&&t.nodeType===3){let a=document.createRange(),u=t.textContent??"";for(let p=0;p<u.length;p++){if(!u[p].trim())continue;a.setStart(t,p),a.setEnd(t,p+1);let s=a.getBoundingClientRect();s.width&&l.push({x:(s.left-i.left+s.width/2)*n,y:(s.top-i.top+s.height*.55)*n,size:s.height*n*.82})}}let o=null;if(l.length){let a=r.getBoundingClientRect(),u=l.map(s=>s.x),p=l[0].size*.32;o={x:Math.min(...u)-p,y:(a.top-i.top)*n,w:Math.max(...u)-Math.min(...u)+p*2,h:a.height*n}}return{slots:l,box:o}}B(Vt,"measureCallout");ee("prototemplate-condense",{mount(e){return{s:de(e),slots:null,box:null,font:getComputedStyle(e.host.calloutText).fontFamily,jaw:null}},frame(e,r,i,n){let{scene:t,params:l}=n,o=pe(e.s,{camera:n});if(!o)return;let[a,u]=Te(n),p=Number(l.land??700),s=Number(l.measure??760),d=Number(l.aim??900),C=Number(l.impact??1140),y=Number(l.out??1e9),b=Number(l.glow??1),g=1-v(r,y,y+180);if(g<=0)return;if(!e.slots?.length||r<40){let q=Vt(n);e.slots=q.slots,e.box=q.box}let k=e.slots??[],m=Math.max(1,u/600);o.textAlign="center",o.textBaseline="middle";let F=3;k.forEach((q,V)=>{let H=p-160+V/Math.max(1,k.length-1)*160;for(let L=0;L<F;L++){let $=V*F+L;if(r>H)continue;let E=j(23,$,1)*a,P=-.1*u-j(23,$,2)*u*.3,U=v(r,0,H-150),K=P+U*u*(.55+j(23,$,3)*.35),Z=J(v(r,H-190-30*L,H-15*L)),ce=T(E,q.x,Z),De=T(K,q.y,Z),xe=T(q.size*(.4+j(23,$,4)*.25),q.size,Z);o.globalAlpha=g*b*(.75+.25*Z)*(1-v(Z,.85,1)*.8),o.fillStyle=L===0?"#c9b7ff":"#e9e6de",o.font=`500 ${Math.max(6,xe).toFixed(1)}px ${e.font}, system-ui, sans-serif`,o.fillText(_e[Math.floor(j(23,$,5)*_e.length)],ce,De)}}),o.globalAlpha=g;let f=e.box;if(!f)return;let A=Q(v(r,s,s+120));if(A<=0)return;let z=Ae(me(n).target?.root,n.host.root);z&&(e.jaw=z);let w=e.jaw??Be(n),O=J(v(r,d,C-60)),x=t.outcome.has("miss")?0:ot(v(r,C-60,C)),h=t.outcome.has("crit")?.06:0,c=f.y-.06*f.h,I=w.y+w.h*.5,S=T(c,I,O),_=w.w*1.5,M=T(T(f.x,f.x+f.w*(1-A)*.5,0),T(w.x+w.w/2-_/2,w.x+w.w*h,x),O),D=T(f.x+f.w*A,T(w.x+w.w/2+_/2,w.x+w.w*(1-h),x),O),R=T(f.h*.5,w.h*.78,O);for(let[q,V]of[["rgba(17,15,13,.55)",5.5],["rgba(252,253,254,.96)",2.6]]){o.strokeStyle=q,o.lineWidth=V*m,o.beginPath(),o.moveTo(M,S),o.lineTo(D,S),o.moveTo(M,S-R*.15),o.lineTo(M,S+R*.5),o.moveTo(D,S-R*.15),o.lineTo(D,S+R*.5);let H=12;for(let L=1;L<H;L++){let $=T(M,D,L/H);o.moveTo($,S),o.lineTo($,S+(L%3?5:10)*m)}o.stroke()}o.fillStyle=G.ring;for(let q of[M,D])o.fillRect(q-5*m,S-5*m,10*m,10*m);x>.98&&r<C+300&&(o.globalAlpha=g*(1-v(ue(n,r),C,C+300)),o.strokeStyle=G.ring,o.lineWidth=6*m,o.beginPath(),o.moveTo(M,S-R*.15),o.lineTo(M,S+R*.5),o.moveTo(D,S-R*.15),o.lineTo(D,S+R*.5),o.stroke())},unmount(e){e.s.el.remove()}});ee("prototemplate-screen",{mount({host:e}){return e.feature.style.mixBlendMode="screen",e.feature},frame(){},unmount(e){e.style.mixBlendMode=""}});ee("prototemplate-dust",{mount(e){let r=Oe(e,!0);return r.wrap.style.opacity="0",{o:r,s:de(e),font:getComputedStyle(e.host.calloutText).fontFamily}},frame(e,r,i,n){let{scene:t,params:l}=n,o=pe(e.s,{camera:n});if(!o)return;let[a,u]=Te(n),p=Number(l.leave??0),s=Number(l.cut??300),d=Number(l.impact??560),C=ue(n,r),y=Fe(n.scene);e.o.wrap.style.opacity=r>=s?"1":"0";let b=l.build===0?r>=s?1:0:J(v(r,s+20,d)),g=(1-b)*100;e.o.p.root.style.clipPath=b>=1?"":y>0?`inset(0 0 0 ${g.toFixed(2)}%)`:`inset(0 ${g.toFixed(2)}% 0 0)`,He(e.o,n,r,d);let k=Ae(me(n).target?.root??e.o.p.root,n.host.root)??Be(n),m=Math.max(1,u/600);if(t.outcome.has("hit")&&r>=d){let h=ue(n,r),c=v(h,d,d+620);if(c<1){let[I,S]=je(k),_=t.outcome.has("crit")?24:16;o.textAlign="center",o.textBaseline="middle",o.lineJoin="round";for(let M=0;M<_;M++){let D=M/_*Math.PI*2+j(53,M,1)*.4,R=Q(c)*(k.h*(.55+j(53,M,2)*.45)),q=k.h*(.11+j(53,M,3)*.09)*(1-.35*c);o.globalAlpha=1-c*c,o.font=`600 ${q.toFixed(1)}px ${e.font}, system-ui, sans-serif`;let V=_e[(M*7+3)%_e.length],H=I+Math.cos(D)*R,L=S+Math.sin(D)*R*.9;o.strokeStyle="rgba(17,15,13,.8)",o.lineWidth=Math.max(2,q*.12),o.strokeText(V,H,L),o.fillStyle=M%3===0?"#c9b7ff":M%3===1?G.ring:"#e3c79d",o.fillText(V,H,L)}o.globalAlpha=1}}let F=520,f=l.build===0?1-v(r,s-40,s+60):1-v(r,d-40,d+120);if(f<=0)return;let A=Number(l.v??.5),z=Number(l.u0??.14),w=Number(l.u1??.86),O=ve(n,z,A),x=ve(n,w,A);for(let h=0;h<F;h++){let c=j(41,h,1),I=T(O[0],x[0],c),S=T(O[1],x[1],c)+(j(41,h,2)-.5)*.06*u,_=J(v(r,p+c*120,s-60+c*60)),M=y>0?1-c:c,D=s+M*(d-s)*.55,R=J(v(r,D,D+(d-s)*.45)),q=k.x+(y>0?1-M:M)*k.w,V=k.y+j(41,h,3)*k.h,H=T(I,(I+q)/2+(j(41,h,4)-.5)*a*.3,_),L=T(S,S+(j(41,h,5)-.5)*u*.45,_),$=T(H,q,R),E=T(L,V,R);if(r<p)continue;o.globalAlpha=f*(.55+.45*j(41,h,7))*(1-.7*v(R,.9,1));let P=(1.3+j(41,h,8)*1.5)*m;o.fillStyle="rgba(17,15,13,.7)",o.fillRect($-m,E-m,P+m*2,P+m*2),o.fillStyle=R>.9?G.ring:"#e9e6de",o.fillRect($,E,P,P)}},unmount(e){e.o.wrap.remove(),e.s.el.remove()}});var Ve=null;function Yt(e){if(Ve)return Ve;let r=480,i=Math.max(1,Math.round(480*e.naturalHeight/e.naturalWidth)),n=document.createElement("canvas");n.width=r,n.height=i;let t=n.getContext("2d");t.drawImage(e,0,0,r,i);let l=t.getImageData(0,0,r,i),o=l.data,a=[[17,15,13],[88,100,169],[252,253,254]];for(let u=0;u<i;u++)for(let p=0;p<r;p++){let s=(u*r+p)*4,d=(o[s]*.3+o[s+1]*.59+o[s+2]*.11)/255,C=Math.min(2,Math.floor(Math.min(1,d*1.4)*2+Pe[(u&7)*8+(p&7)]/64));o.set([...a[C],255],s)}return t.putImageData(l,0,0),Ve=n,n}B(Yt,"frozenOf");ee("prototemplate-pause",{mount(e){return{s:de(e)}},frame(e,r,i,n){let t=pe(e.s,{camera:n});if(!t)return;let{params:l}=n,o=n.host.root.querySelector(".sd-plate > img");if(!o||!o.naturalWidth)return;let a=e.s.W,u=e.s.H,p=Fe(n.scene),s=Ie(n.host.fx),d=Number(l.pause??400),C=Number(l.from??60),y=Number(l.out??1e9),b=s?d+120:r,g=p>0?a*.05:a*.3,k=p>0?a*.7:a*.95,m=u*.13,F=u*.87,f=p>0?k:g,A=Math.max(a/o.naturalWidth,u/o.naturalHeight)*1.04,z=o.naturalWidth*A,w=o.naturalHeight*A,O=.295*w,x=a/2-p*a*.08,h=B(P=>T(x,f,P),"at"),c=b<d?J(v(b,C,d)):1+.12*Q(v(b,d,d+300)),I=h(c),S=u*.5,_=I-.4954*z,M=S-.5007*w;t.drawImage(o,_,M,z,w),t.save(),t.beginPath(),t.rect(-a,-u,a*3,u*3),t.rect(g,m,k-g,F-m),t.clip("evenodd"),t.imageSmoothingEnabled=!1,t.drawImage(Yt(o),_,M,z,w),t.restore();let D=B(P=>P/520*Math.PI*2,"run"),R=(p>0,-Math.PI/2+p*D(Math.min(b,d))),q=b>=d,V=1.25,H=B((P,U,K)=>{t.strokeStyle=P,t.globalAlpha=K,t.lineWidth=O*U,t.beginPath(),p>0?t.arc(I,S,O,R-V,R):t.arc(I,S,O,R,R+V),t.stroke()},"arc");t.save(),t.beginPath(),t.rect(g,m,k-g,F-m),t.clip(),t.globalCompositeOperation="lighter";for(let[P,U,K]of[[G.amber,.12,.7],[G.violet,.07,.9],[G.ring,.028,1]])H(P,U*(q?1.2:1),K);t.restore(),t.save(),t.beginPath(),t.rect(-a,-u,a*3,u*3),t.rect(g,m,k-g,F-m),t.clip("evenodd"),H(G.violet,.07,1),H(G.ring,.022,1),t.restore();let L=Math.max(1,u/600),$=1-v(b,y,y+160);t.globalCompositeOperation="source-over",t.globalAlpha=.55*$,t.strokeStyle=G.ring,t.lineWidth=L,t.strokeRect(g,m,k-g,F-m),t.globalAlpha=$,t.lineWidth=2*L;let E=14*L;for(let[P,U,K,Z]of[[g,m,1,1],[k,m,-1,1],[k,F,-1,-1],[g,F,1,-1]])t.beginPath(),t.moveTo(P+K*E,U),t.lineTo(P,U),t.lineTo(P,U+Z*E),t.stroke();t.globalAlpha=(.5+.5*v(b,d-80,d))*$,t.beginPath(),t.moveTo(f,m),t.lineTo(f,F),t.stroke(),t.globalAlpha=1},unmount(e){e.s.el.remove()}});ee("prototemplate-ignite",{mount(e){return{s:de(e)}},frame(e,r,i,n){let t=pe(e.s,{camera:n});if(!t)return;let l=Ae(me(n).popup?.root,n.host.root);if(!l)return;let{params:o}=n,a=Number(o.from??260),u=Number(o.to??520),p=J(v(r,a,u)),s=1-v(r,u+60,u+300);if(p<=0||s<=0)return;let d=l.x+l.w/2,C=l.y+l.h*.55,y=Math.min(l.w,l.h)*.3;t.globalCompositeOperation="lighter";for(let[b,g,k]of[[G.amber,.12,.7],[G.violet,.07,.85],[G.ring,.025,1]])t.strokeStyle=b,t.globalAlpha=k*s,t.lineWidth=y*g,t.beginPath(),t.arc(d,C,y,-Math.PI/2,-Math.PI/2+p*Math.PI*2),t.stroke();t.globalCompositeOperation="source-over"},unmount(e){e.s.el.remove()}});var Ee=[[252,253,254],[157,185,255],[47,92,224]],ze="";function Kt(){if(ze||typeof document>"u")return ze;let e=32,r=document.createElement("canvas");r.width=8,r.height=e;let i=r.getContext("2d"),n=i.createImageData(8,e);for(let t=0;t<e;t++)for(let l=0;l<8;l++){let o=t/(e-1)*(Ee.length-1),a=Math.min(Ee.length-2,Math.floor(o)),p=o-a>Pe[(t&7)*8+l]/64?Ee[a+1]:Ee[a];n.data.set([p[0],p[1],p[2],255],(t*8+l)*4)}return i.putImageData(n,0,0),ze=r.toDataURL(),ze}B(Kt,"ringFill");rt("prototemplate",{stroke:"transparent",extrude:"none",render(e){return pt(e,{"background-image":`url(${Kt()})`,"background-size":".256em .86em","background-repeat":"repeat-x","background-position":"0 .14em","-webkit-background-clip":"text","background-clip":"text",color:"transparent","text-shadow":"none","image-rendering":"pixelated",filter:`${ht(G.dark,".018em")} drop-shadow(0 .045em 0 ${G.dark}) drop-shadow(0 .08em .22em rgba(0,0,0,.55))`},.92)}});var yt=new Map;function Zt(e,r){let i=`${e}x${r}`,n=yt.get(i);if(n)return n;let t=B((d,C)=>{let y=Math.sin(d*127.1+C*311.7)*43758.5453123;return y-Math.floor(y)},"hash"),l=B((d,C)=>{let y=Math.floor(d),b=Math.floor(C),g=d-y,k=C-b,m=g*g*(3-2*g),F=k*k*(3-2*k),f=t(y,b),A=t(y+1,b),z=t(y,b+1),w=t(y+1,b+1);return f+(A-f)*m+(z-f)*F+(f-A-z+w)*m*F},"noise"),o=[[4,6,10],[47,92,224],[157,185,255]],a=new ImageData(e,r),u=18*Math.PI/180,p=Math.cos(u),s=Math.sin(u);for(let d=0;d<r;d++)for(let C=0;C<e;C++){let y=C/e*2-1,b=d/r*2-1;y*=e/r;let g=y*p-b*s,k=y*s+b*p,m=0,F=.52,f=g*1.4+8,A=k*1.4-5.8;for(let O=0;O<4;O++){m+=F*l(f,A);let x=1.62*f+1.18*A+.17,h=-1.18*f+1.62*A+.17;f=x,A=h,F*=.5}m+=Math.sin((g*.7+k)*5.8+8)*.13*.62,m=Math.min(1,Math.max(0,(m-.08)/.84)),m=m*m*(3-2*m);let z=m*2+Pe[(d&7)*8+(C&7)]/64-.5,w=o[Math.max(0,Math.min(2,Math.round(z)))];a.data.set([w[0],w[1],w[2],255],(d*e+C)*4)}return yt.set(i,a),a}B(Zt,"field");nt("prototemplate",e=>{dt(kt);let r=document.createElement("canvas");r.className="bc-band-marks",r.style.imageRendering="pixelated",e.append(r);let i=5,n=e.clientWidth||1,t=e.clientHeight||1,l=Math.max(8,Math.round(n*.61/i)),o=Math.max(8,Math.round(t/i));r.width=Math.round(n/i),r.height=o,r.getContext("2d")?.putImageData(Zt(l,o),0,0)});at("prototemplate",(e,r,{open:i})=>{let n=st(e)&&!Ie(e.root)?ge(Ne(r,i,i+260)):0;if(e.face.style.clipPath=n<=0?"":`circle(${(78*(1-n)).toFixed(2)}% at 50% 52%)`,e.face.style.opacity=n>=1?"0":"1",e.object){let t=Q(Ne(r,i+120,i+420));e.object.style.transform=`scale(${(.72+.28*t).toFixed(3)})`,e.object.style.opacity=t.toFixed(3)}});var bt=new WeakMap,wt=.44;lt("prototemplate","low");it("prototemplate",(e,r,{impact:i,side:n})=>{let t=e.root,l=bt.get(t);if(!l){let F=Array.from(t.children),f=document.createElement("i");f.setAttribute("aria-hidden","true"),f.style.cssText=`position:absolute;pointer-events:none;left:50%;top:${wt*100}%;width:62%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;opacity:0;z-index:6;background:radial-gradient(closest-side,transparent 71%,${G.violet} 76%,${G.ring} 80%,${G.amber} 85%,transparent 93%)`,t.append(f),l={ring:f,kids:F},bt.set(t,l)}xt(t);let o=Ie(t)?i+330:r,a=ge(v(o,i+160,i+520)),u=Math.max(.03,1-a),p=a*150*n,s=1+.9*a,d=(.9-wt)*100;a>0&&(t.style.transform+=` translate(0,-${d.toFixed(1)}%) rotate(${p.toFixed(2)}deg) scale(${(u/s).toFixed(4)},${(u*s).toFixed(4)}) translate(0,${d.toFixed(1)}%)`);let C=v(o,i+470,i+530);for(let F of l.kids)F.style.opacity=C>0?(1-C).toFixed(3):"";let y=Q(v(o,i+60,i+200)),b=Math.max(0,1-Math.abs(o-i-520)/70),g=ge(v(o,i+560,i+720)),k=(.7+.3*y)*(1+.18*b)*(1-g);l.ring.style.opacity=(y*(1-v(o,i+680,i+730))).toFixed(3);let m=Math.max(.001,k);l.ring.style.transform=a>0?`scale(${(m*s/u).toFixed(4)},${(m/(u*s)).toFixed(4)}) rotate(${(-p).toFixed(2)}deg)`:`scale(${m.toFixed(4)})`});var Jt=ct().find(e=>e.id==="switch").full,Xt=B(e=>e.map(r=>{let i=r;return i.do==="fx"&&i.name==="popup"?{...i,params:{...i.params,fly:1}}:r}),"placed"),Ct=Y({card:"prototemplate",kind:"switch",hold:900,still:{at:540},full:[...Xt(Jt),W.use("prototemplate-ignite")(0,880,{from:300,to:540},{slot:"above",still:!0})]});var St={v:.5,u0:.243,u1:.78},Ft={u:.51,v:.5,zoom:2.1},Tt=B(e=>e.do==="particles"&&e.preset==="discipline"&&!e.repeat,"burst"),Bt=B(e=>e.do==="damage","theirNumber"),It=B(e=>e.do==="flash","flashes"),{T:Qt,I:Ye,L:eo,at:ne}=re(2400,1400),ke=ne(760),Rt=Y({card:"prototemplate",move:"every-sentence",hold:1300,full:X(te("split",[fe(Ye+60),{at:ne(620),dur:ne(1180)-ne(620),do:"feature",enter:"dissolve",enterDur:140,rate:2,seek:380,view:Ft,from:{scale:1.04},to:{scale:1},ease:"out"},W.use("prototemplate-screen")(ne(620),ne(1180)-ne(620),{},{still:!0}),{at:ke,do:"set",layer:"target",to:{opacity:1}},W.use("prototemplate-dust")(ke,eo-ke,{leave:0,cut:ne(1180)-ke,impact:Ye-ke,...St},{slot:"below",still:!0}),{at:Ye+20,dur:640,do:"damage",place:"top-left",from:{scale:1.5},to:{scale:1}}],N.any(N.verb("feature"),N.fx("contact"),Tt,Bt,It),Qt)),short:X(oe("split",[fe(470),{at:50,dur:300,do:"feature",enter:"cut",rate:2,seek:500,view:Ft},W.use("prototemplate-screen")(50,300),{at:60,do:"set",layer:"target",to:{opacity:1}},W.use("prototemplate-dust")(60,820,{leave:0,cut:140,impact:320,build:0,...St},{slot:"below"}),{at:390,dur:420,do:"damage",place:"top-left",from:{scale:1.4},to:{scale:1}}],N.any(N.verb("feature"),N.fx("contact"),Tt,Bt,It)))});var to=["hit","miss"],oo=B(e=>e.do==="shake"&&e.when==="crit","critShake"),At=B((e,r)=>i=>i.do==="bars"&&i.at>=e&&i.at<r||i.do==="flash"&&i.mode!=="bayer"||i.do==="particles"&&i.preset==="discipline"&&!i.repeat||i.do==="damage","theirs"),{T:ro,I:ae,L:Pt,at:Ze}=re(2400,1500),Et=Ze(620),Me=Ze(860),no={zoom:1,u:.503,v:.52,cover:1},Ke={zoom:2.6,u:.503,v:.17,cover:1},zt={rim:0,size:[.56,.36],cap:.09},_t=Y({card:"prototemplate",move:"horizon-field",hold:1300,params:{cutFrom:1},still:{framing:!0,at:ae+580},full:X(te("split",[{at:Et,dur:Ze(1380)-Et,do:"feature",enter:"dissolve",enterDur:170,from:no,to:Ke,ease:"inOut"},{at:Me,do:"set",layer:"target",to:{opacity:1}},W.use("prototemplate-horizon")(Me,Pt-Me,{fall:0,impact:ae-Me,out:Pt-240-Me,...zt},{slot:"below",still:!0}),{at:ae,dur:70,do:"bars",to:.62,ease:"slam",when:"hit"},{at:ae+220,dur:300,do:"bars",to:$e,ease:"matte",when:"hit"},{at:ae+220,dur:340,do:"push",to:1,ease:"out",when:[...to]},{at:ae+20,dur:640,do:"damage",place:"low",roll:!1,from:{scale:1.1},to:{scale:1}}],N.any(N.verb("feature"),N.fx("contact"),At(ae-40,ae+560),Re,oo),ro)),short:X(oe("split",[{at:50,dur:400,do:"feature",enter:"cut",from:{...Ke,zoom:2.2,v:.2},to:Ke},{at:60,do:"set",layer:"target",to:{opacity:1}},W.use("prototemplate-horizon")(60,800,{fall:0,impact:320,out:620,...zt},{slot:"below"}),{at:380,dur:40,do:"bars",to:.62,ease:"slam",when:"hit"},{at:500,dur:180,do:"bars",to:$e,when:"hit"},{at:380,dur:120,do:"flash",color:"#FCFDFE",peak:.45,when:"hit",unless:"crit"},{at:390,dur:420,do:"damage",place:"low",from:{scale:1.3},to:{scale:1}}],N.any(N.verb("feature"),N.fx("contact"),At(370,690))))});var{T:ao,I:Je,L:io,at:he}=re(2200,1300),ie=he(170),Dt=B(e=>e.do==="flash"||e.do==="damage","frameFlash"),qt=Y({card:"prototemplate",move:"studio-field",hold:1300,full:te("split",[W.use("prototemplate-presets")(ie,io-ie,{impact:Je-ie,stop:We.full,every:Ge.full,split:[he(800)-ie,he(940)-ie,he(1090)-ie,he(1140)-ie],into:!0,wind:1,print:he(1180)+20-ie},{slot:"ground",still:!0}),{at:Je,dur:240,do:"flash",mode:"bayer",peak:.85,color:"#2F5CE0",when:"crit"},{at:Je+20,dur:640,do:"damage",place:"card",from:{scale:1.5},to:{scale:1}}],N.any(Dt,N.verb("feature")),ao),short:oe("split",[W.use("prototemplate-presets")(0,880,{impact:380,stop:We.short,every:Ge.short,into:!0,wind:5,print:190},{slot:"ground"}),{at:380,dur:170,do:"flash",mode:"bayer",peak:.85,color:"#2F5CE0",when:"crit"},{at:390,dur:420,do:"damage",place:"card",from:{scale:1.4},to:{scale:1}}],N.any(Dt,N.verb("feature")))});var Xe=400,Lt=Y({card:"prototemplate",kind:"trait",hold:900,full:[{at:0,dur:160,do:"bars",to:.86,ease:"slam"},{at:0,do:"plate",enter:"cut"},{at:0,do:"set",layer:"cutout",to:{opacity:1}},W.deal(0,820,{slot:"third",from:-1},{still:!0}),W.use("prototemplate-pause")(0,820,{from:40,pause:Xe,out:620},{slot:"below",still:!0}),{at:80,dur:200,do:"callout",from:{reveal:0},to:{reveal:1},ease:"matte",style:"trait"},{at:Xe,do:"impact"},{at:Xe+10,dur:380,do:"damage",roll:!1},{at:0,dur:820,do:"credit"},{at:620,dur:200,do:"bars",to:1,ease:"matte"},{at:640,dur:180,do:"fade"}]});var{T:lo,I:Ce,L:Nt,at:se}=re(2e3,1150),le=se(300),Ot=B(e=>e.do==="particles"&&e.preset==="discipline","burst"),Ht=B(e=>e.do==="flash"&&e.mode!=="bayer","white"),so=B(e=>e.do==="bars"&&e.when==="hit"&&e.at>=Ce&&e.at<Ce+400,"hitBars"),$t=Y({card:"prototemplate",move:"type-field",hold:1200,params:{cutFrom:1},still:{at:Ce+60},full:X(te("close",[fe(Ce+60),{at:le,dur:20,do:"callout",from:{reveal:0,scale:1},to:{reveal:0,scale:1}},{at:se(660),dur:se(940)-se(660),do:"show",layer:"callout",to:{reveal:1},ease:"linear"},W.use("prototemplate-condense")(le,Nt-le,{land:se(920)-le,measure:se(950)-le,aim:se(1100)-le,impact:Ce-le,out:Nt-320-le,glow:.7},{slot:"above",still:!0})],N.any(N.verb("callout"),Ot,Ht,Re,so),lo)),short:X(oe("close",[fe(470),{at:20,dur:20,do:"callout",from:{reveal:0,scale:1},to:{reveal:0,scale:1}},{at:80,dur:140,do:"show",layer:"callout",to:{reveal:1},ease:"linear"},W.use("prototemplate-condense")(20,840,{land:190,measure:200,aim:220,impact:360,out:600},{slot:"above"})],N.any(N.verb("callout"),Ot,Ht)))});var nr=[Ct,Rt,_t,qt,Lt,$t];export{nr as default};
