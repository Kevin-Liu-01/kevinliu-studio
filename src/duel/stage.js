// The stage: a real 3D field in CSS. The world is one preserve-3d box: a floor that recedes, the rival lead's own world
// as the backdrop at its far edge, two platforms, and a card's character standing on each, always turned to the camera.
// The camera is five registered properties on the world (target, distance, yaw, pitch), so a move of the camera is one
// Web Animation on the scene clock. No WebGL: the art stays sharp at any size and the page holds no GPU context.
import { play, settle, wait } from './clock.js';

const $ = (s, e = document) => e.querySelector(s);
export const stage = $('.stage');
const rig = $('.rig'), world = $('.world'), backdrop = $('.backdrop'), floor = $('.floor');

// where things stand, in world units (px at the reference width of 1200)
export const AT = { rival: { x: 300, z: -440, pad: 340 }, player: { x: -250, z: 150, pad: 420 } };
const BOX = { w: 420, h: 330 };

// camera shots: the point looked at (tx, ty, tz), how far back (dist), and the turn (yaw) and tilt (pitch) in degrees
export const SHOT = {
  wide: { tx: 20, ty: -120, tz: -170, dist: -520, yaw: 0, pitch: -11 },
  intro: { tx: 0, ty: -420, tz: -1100, dist: -60, yaw: 0, pitch: -2 },
  rival: { tx: 290, ty: -150, tz: -430, dist: -200, yaw: -7, pitch: -8 },
  player: { tx: -240, ty: -150, tz: 150, dist: -300, yaw: 9, pitch: -9 },
  'from-player': { tx: 70, ty: -140, tz: -190, dist: -440, yaw: 7, pitch: -10 },
  'from-rival': { tx: -10, ty: -130, tz: -130, dist: -470, yaw: -6, pitch: -12 },
  win: { tx: 0, ty: -150, tz: -100, dist: -380, yaw: 0, pitch: -8 },
};
const KEYS = ['tx', 'ty', 'tz', 'dist', 'yaw', 'pitch'];
let cam = { ...SHOT.wide };

function place(el, x, z, w, h) {
  // a flat thing on the floor: its top edge at the far side, laid down by rotateX(90deg) about its top left
  el.style.width = `${w}px`; el.style.height = `${h}px`;
  el.style.transform = `translate3d(${x - w / 2}px, 0, ${z - h / 2}px) rotateX(90deg)`;
}
function layout() {
  const k = Math.min(stage.clientWidth / (stage.clientWidth < 600 ? 980 : 1200), stage.clientHeight / 640);
  stage.style.setProperty('--k', String(k));
  floor.style.transform = 'translate3d(-2400px, 0, -1500px) rotateX(90deg)';
  for (const side of ['rival', 'player']) {
    const a = AT[side];
    place($(`.pad.${side}`, world), a.x, a.z, a.pad, a.pad);
    const m = $(`.mon.${side}`, world);
    m.style.setProperty('--x', `${a.x}px`); m.style.setProperty('--z', `${a.z}px`);
    $(`.act`, m).style.cssText += `;width:${BOX.w}px;height:${BOX.h}px;left:${-BOX.w / 2}px;top:${-BOX.h}px`;
    const t = $(`.throw.${side}`, world);
    t.style.setProperty('--x', `${a.x}px`); t.style.setProperty('--z', `${a.z}px`);
  }
}
layout();
new ResizeObserver(layout).observe(stage);

/** Move the camera to a shot over `ms` of scene time. */
export function shot(name, ms = 600, easing = 'cubic-bezier(.45,0,.15,1)') {
  const to = typeof name === 'string' ? SHOT[name] : name;
  const from = { ...cam };
  cam = { ...to };
  if (ms <= 0) { for (const k of KEYS) world.style.setProperty(`--${k}`, String(to[k])); return Promise.resolve(); }
  const fr = (o) => Object.fromEntries(KEYS.map((k) => [`--${k}`, String(o[k])]));
  return settle(play(world, [fr(from), fr(to)], ms, { easing }));
}
for (const k of KEYS) world.style.setProperty(`--${k}`, String(cam[k]));

/** Shake the rig by `amount` (0..1), decaying over `ms`. */
export function shake(amount = 0.5, ms = 320) {
  const n = 9, frames = [];
  for (let i = 0; i <= n; i++) {
    const d = (1 - i / n) ** 2 * amount * 22, r = (1 - i / n) ** 2 * amount * 0.8;
    frames.push({ transform: i === n ? 'none' : `translate(${(Math.random() * 2 - 1) * d}px, ${(Math.random() * 2 - 1) * d}px) rotate(${(Math.random() * 2 - 1) * r}deg)` });
  }
  return play(rig, frames, ms, { easing: 'linear', fill: 'none' });
}

// ---------------------------------------------------------------- the field: the rival lead's world at the far edge
/** Paint the backdrop from a card's wide picture, softened and graded so the fighters stand out; the floor takes its
 * average colour so the field reads as one place. */
export async function field(src) {
  const img = new Image();
  img.src = src;
  await img.decode().catch(() => {});
  const g = backdrop.getContext('2d'), W = backdrop.width, H = backdrop.height;
  g.clearRect(0, 0, W, H);
  if (img.naturalWidth) {
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    g.filter = 'blur(6px) saturate(1.15) brightness(0.82)';
    g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    g.filter = 'none';
  }
  // the floor's colour: the picture's lower third, averaged, darkened and lifted off black
  const c = document.createElement('canvas'); c.width = 1; c.height = 1;
  const cg = c.getContext('2d');
  if (img.naturalWidth) cg.drawImage(img, 0, img.naturalHeight * 0.66, img.naturalWidth, img.naturalHeight * 0.34, 0, 0, 1, 1);
  const [r, gg, b] = cg.getImageData(0, 0, 1, 1).data;
  const fl = [r, gg, b].map((v) => Math.round(22 + v * 0.5));
  const top = g.createLinearGradient(0, 0, 0, H * 0.5);
  top.addColorStop(0, 'rgba(0,0,0,0.3)'); top.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, H * 0.5);
  const foot = g.createLinearGradient(0, H * 0.6, 0, H);
  foot.addColorStop(0, `rgba(${fl},0)`); foot.addColorStop(0.75, `rgba(${fl},0.85)`); foot.addColorStop(1, `rgb(${fl})`);
  g.fillStyle = foot; g.fillRect(0, H * 0.6, W, H * 0.4);
  stage.style.setProperty('--ground-rgb', fl.join(', '));
  stage.style.setProperty('--glow-rgb', `${r}, ${gg}, ${b}`);
}

// ---------------------------------------------------------------- the fighters
const mon = (side) => $(`.mon.${side}`, world);
const act = (side) => $(`.mon.${side} .act`, world);
const pic = (side) => $(`.mon.${side} img`, world);

/** Put a card on a side, unseen until it enters. */
export async function cast(side, who) {
  const img = pic(side);
  if (img.dataset.src !== who.figure) {
    img.src = who.figure; img.dataset.src = who.figure;
    await img.decode().catch(() => {});
  }
  const m = mon(side), pad = $(`.pad.${side}`, world);
  m.style.setProperty('--e', who.energy); pad.style.setProperty('--e', who.energy);
  m.dataset.on = '';
  delete m.dataset.down;
  act(side).style.opacity = '0';
  const t = $(`.throw.${side}`, world);
  t.src = who.card;
}

/** Where a side's fighter is on screen, relative to the stage: its centre, foot and size. */
export function spot(side) {
  const s = stage.getBoundingClientRect(), r = pic(side).getBoundingClientRect();
  return { x: r.left + r.width / 2 - s.left, y: r.top + r.height * 0.52 - s.top, foot: r.bottom - s.top, w: r.width, h: r.height };
}

/** The card is thrown onto its platform, lands flat, and the character rises out of it. */
export async function enter(side, { onLand } = {}) {
  const t = $(`.throw.${side}`, world), a = act(side), dir = side === 'player' ? -1 : 1;
  t.style.opacity = '1';
  await play(t, [
    { transform: `translate3d(${dir * -520}px, -620px, ${side === 'player' ? 520 : 380}px) rotateZ(${dir * 40}deg) rotateY(160deg)`, opacity: 0.4 },
    { transform: `translate3d(${dir * -160}px, -430px, 120px) rotateZ(${dir * 12}deg) rotateY(40deg)`, opacity: 1, offset: 0.55 },
    { transform: 'translate3d(0, -4px, 0) rotateX(90deg) rotateZ(0deg)', opacity: 1 },
  ], 520, { easing: 'cubic-bezier(.3,.1,.4,1)' });
  onLand?.();
  play(t, [{ opacity: 1, filter: 'brightness(1)' }, { opacity: 1, filter: 'brightness(3)', offset: 0.3 }, { opacity: 0, filter: 'brightness(3)' }], 300);
  a.style.opacity = '';
  await play(a, [
    { transform: 'translateY(30px) scale(0.12, 0.05)', filter: 'brightness(4)', opacity: 0 },
    { transform: 'translateY(-26px) scale(1.06, 1.12)', filter: 'brightness(2)', opacity: 1, offset: 0.55 },
    { transform: 'translateY(6px) scale(1.04, 0.95)', filter: 'brightness(1.15)', offset: 0.8 },
    { transform: 'none', filter: 'none', opacity: 1 },
  ], 480, { fill: 'none' });
  t.style.opacity = '0';
}

/** Called back: the character folds into light and is gone. */
export async function recall(side) {
  const a = act(side);
  await play(a, [
    { transform: 'none', filter: 'none', opacity: 1 },
    { transform: 'translateY(-10px) scale(0.9, 1.1)', filter: 'brightness(3) saturate(0)', opacity: 1, offset: 0.4 },
    { transform: 'translateY(-60px) scale(0.06, 1.3)', filter: 'brightness(5) saturate(0)', opacity: 0 },
  ], 360, { fill: 'none' });
  a.style.opacity = '0';
  delete mon(side).dataset.on;
}

/** The wind-up and strike: a crouch, a lunge at the other side, back home. Resolves at the moment of contact. */
export async function lunge(side, { far = 1 } = {}) {
  const a = act(side), d = side === 'player' ? 1 : -1;
  await play(a, [
    { transform: 'none' },
    { transform: `translate(${-d * 16}px, 10px) scale(1.04, 0.92)` },
  ], 140, { easing: 'cubic-bezier(.3,0,.3,1)' });
  await play(a, [
    { transform: `translate(${-d * 16}px, 10px) scale(1.04, 0.92)` },
    { transform: `translate(${d * 90 * far}px, ${-d * 40 * far}px) scale(1.08, 1.04)` },
  ], 120, { easing: 'cubic-bezier(.5,0,1,.6)' });
  settle(play(a, [
    { transform: `translate(${d * 90 * far}px, ${-d * 40 * far}px) scale(1.08, 1.04)` },
    { transform: 'none' },
  ], 340, { easing: 'cubic-bezier(.2,.8,.2,1)' }));
}

/** A cast without contact: the character rears up and glows (support moves, and the start of a ranged one). */
export function rear(side, ms = 320) {
  return play(act(side), [
    { transform: 'none', filter: 'none' },
    { transform: 'translateY(-18px) scale(0.98, 1.06)', filter: 'brightness(1.35)', offset: 0.45 },
    { transform: 'none', filter: 'none' },
  ], ms, { fill: 'none' });
}

/** Struck: a white flash and a knock-back scaled by how hard. */
export function struck(side, hard = 0.5) {
  const a = act(side), p = pic(side), d = side === 'player' ? -1 : 1, k = 0.6 + hard * 1.4;
  play(p, [{ filter: 'brightness(4) saturate(0)' }, { filter: 'brightness(4) saturate(0)', offset: 0.35 }, { filter: 'none' }], 200, { fill: 'none' });
  return play(a, [
    { transform: 'none' },
    { transform: `translate(${d * 34 * k}px, ${-10 * k}px) rotate(${d * 6 * k}deg) scale(0.95, 1.04)`, offset: 0.18 },
    { transform: `translate(${-d * 10 * k}px, 0) rotate(${-d * 2 * k}deg)`, offset: 0.55 },
    { transform: 'none' },
  ], 420, { easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'none' });
}

/** A dodge: a quick step aside. */
export function sidestep(side) {
  const d = side === 'player' ? -1 : 1;
  return play(act(side), [{ transform: 'none' }, { transform: `translate(${d * 70}px, -8px) skewX(${-d * 8}deg)`, offset: 0.35 }, { transform: 'none' }], 420, { fill: 'none' });
}

/** Down: the colour drains, it sags and sinks into its platform. */
export async function faint(side) {
  const a = act(side), p = pic(side);
  mon(side).dataset.down = '';
  play(p, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(0.7)' }], 300);
  await play(a, [
    { transform: 'none', opacity: 1 },
    { transform: 'translateY(6px) scale(1.04, 0.94) rotate(-2deg)', opacity: 1, offset: 0.3 },
    { transform: 'translateY(120px) scale(0.9, 0.3)', opacity: 0 },
  ], 700, { easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'none' });
  a.style.opacity = '0';
  p.getAnimations().forEach((x) => x.cancel());
  delete mon(side).dataset.on;
}

/** A guard shell: on while the side braces this turn. */
export function guard(side, on) {
  mon(side).toggleAttribute('data-guard', on);
}

/** A little bounce for a stat that rose (up) or fell. */
export function bob(side, up = true) {
  return play(act(side), [{ transform: 'none' }, { transform: up ? 'translateY(-22px) scale(1.03)' : 'translateY(10px) scale(1.02, 0.96)', offset: 0.4 }, { transform: 'none' }], 420, { fill: 'none' });
}

export const sleep = wait;
