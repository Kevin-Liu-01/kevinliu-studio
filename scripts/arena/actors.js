import { stride, directions, restingViews } from '../../src/battle/travel.js';
import { pitch, elevation, facing } from '../../src/battle/facing.js';
import { cells, moveLength, moveStart } from '../../src/battle/motion.js';
import { sheetMoves } from '../../src/battle/attacks.js';
import { gesture } from './gestures.js';
import { project, begin, finish, joint as part, box, rod, orb, ring, drum, tau } from './pixel.js';
export { bearing, pitch } from '../../src/battle/facing.js';
const { sin, cos, max } = Math;
const ink = 0x1a2131,
  steel = 0x697996,
  foil = 0xb7c9d9,
  ice = 0x18affff,
  light = 0x1ffffed,
  gold = 0xffb047,
  flare = 0x1ffb833,
  paper = 0xfff0cb,
  plum = 0x724baf,
  pink = 0xff537a,
  teal = 0x34d6ba,
  red = 0xe24234,
  blue = 0x4380ef,
  coal = 0x343d50;
const sides = [-1, 1];
function arc(n, fn, offset = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n + offset;
    fn(cos(a), sin(a), i, a);
  }
}
function eye(x, y, z, h, glow = ink) {
  orb(glow, x, y, z, 3.6, h, 2, 12);
  if (h > 4) {
    orb(light, x - 1, y + h * 0.51, z + 1.65, 1.25, 1.35, 0.85, 8);
    orb(ice, x + 1.4, y - h * 0.46, z + 1.75, 0.85, 1, 0.6, 8);
  }
}
function stripe(col, a, b, r = 1) {
  rod(col, a, b, r, r, 6);
}
function lens(x, y, z, r, col = ice) {
  for (const [size, d, c] of [
    [1, 0, ink],
    [0.89, 1.6, foil],
    [0.74, 2.1, coal],
    [0.56, 3, col],
  ])
    rod(c, [x, y, z + d], [x, y, z + d + 1.7], r * size);
  orb(light, x - r * 0.23, y + r * 0.24, z + 4.7, r * 0.16);
}
function tank({
  roll,
  port,
  load,
  fire,
  sway,
  guard,
  hit,
  t,
  fall,
  tired,
  turret = 0,
  scan = 0,
  hatch = 0,
  barrel = 0,
  recoil = 0,
}) {
  const olive = 0x79885d,
    armor = 0x9ca374,
    dark = 0x435144,
    tyre = 0x313337;
  box(ink, -10, 14, 0, 67, 13, 40);
  for (const s of sides) {
    const d = s * 21;
    box(tyre, -10, 11, d, 73, 21, 12);
    for (let i = 0; i < 7; i++) {
      const x = -43 + i * 11,
        y = i === 0 || i === 6 ? 14 : 9;
      rod(tyre, [x, y, d - 6], [x, y, d + 6], 9);
      for (const [r, c, f] of [
        [7.5, ink, 6.3],
        [6, olive, 7],
        [4, dark, 7.4],
        [2.5, armor, 8],
      ])
        rod(c, [x, y, d], [x, y, d + f * s], r);
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6 + fire * 0.43 + (roll * tau) / 3;
        orb(foil, x + 4.7 * sin(a), y + 4.7 * cos(a), d + 7.3 * s, 0.68, 0.68, 0.62, 6);
      }
    }
    for (let i = 0; i < 18; i++) {
      const x = -44 + 4 * i + ((roll * 12) % 4);
      box(steel, x, 2 + max(0, Math.abs(i - 8.5) - 7) * 2, d, 3, 2, 13);
      box(ink, x, 21, d, 3, 2, 13);
    }
    box(olive, -11, 23, d, 82, 3, 15);
    for (let i = 0; i < 6; i++) {
      const x = -44 + 13 * i;
      box(i % 2 ? olive : dark, x, 21, d + 7 * s, 12.4, 10, 2, 1.05);
      box(armor, x, 24, d + 8 * s, 10, 1, 1);
      box(ink, x - 3, 21, d + 8 * s, 1.8, 2, 1);
    }
  }
  part(-9 - fire * 2, 25 - guard * 3 - hit * 2, 0, 0, 0, 0.012 * sway - 0.065 * fire, () => {
    box(olive, 0, 4, 0, 81, 10, 52, 0.75);
    box(armor, 0, 10, 0, 57, 3, 41, 0.91);
    for (let i = 0; i < 7; i++) box(ink, -31 + i * 2, 10, 0, 1, 2, 39);
    for (const s of sides) {
      box(dark, -34, 10, s * 21, 16, 7, 10);
      box(ink, -39, 11, s * 26, 5, 4, 1);
      box(0x1ff5430, -39, 11, s * 26, 3, 2, 2);
      box(ink, 32, 8, s * 22, 7, 5, 7);
      box(light, 36, 8, s * 22, 1, 3, 5);
      for (let i = 0; i < 3; i++) box(armor, 10 + i * 5, 9, s * 22, 4, 3, 6);
    }
    drum(dark, 0, 12, 0, 22, 5);
    part(1, 13 + hatch * 0.3, 0, 0, 0.07 * sway + 0.17 * load + turret, 0, () => {
      box(dark, -1, 7, 0, 57, 15, 43, 0.76);
      box(olive, 0, 10, 0, 54, 13, 42, 0.78);
      box(armor, -1, 17, 0, 40, 2, 31, 0.94);
      for (const s of sides) {
        box(olive, -24, 10, s * 16, 15, 10, 10);
        box(dark, -23, 10, s * 21, 11, 6, 2);
        for (let i = 0; i < 3; i++) box(armor, -14 + i * 11, 9, s * 20, 10, 8, 3, 0.93);
        box(0xe8c987, -3, 9, s * 22, 8, 2, 1);
        box(paper, -3, 9, s * 22, 2, 7, 1);
        for (let i = 0; i < 3; i++) rod(ink, [12 + i * 3, 9, s * 17], [14 + i * 3, 17, s * 21], 1.7);
      }
      drum(ink, -10, 18, 5, 10, 3);
      drum(olive, -10, 20, 5, 9, 3 + hatch, 8);
      box(ink, -8, 22, 8, 9, 4, 6);
      box(ice, -8, 22 + scan * 3, 11, 7 + scan * 7, 2 + scan * 6, 1);
      port('scope', [-5, 22 + scan * 3, 11]);
      stripe(ink, [-20, 13, 12], [-23 + 2 * sway, 40, 12], 0.76);
      orb(fire ? light : flare, -23 + 2 * sway, 40, 12, 1.5);
      box(coal, 4, 21, -9, 17, 4, 6);
      rod(ink, [9, 21, -9], [30, 21, -9], 1.2);
      part(18, 9, 0, 0, 0, 0.07 + barrel + 0.09 * load + 0.12 * fire + 0.012 * sway - 0.23 * tired - 0.4 * fall, () => {
        for (const [x, len, r, c] of [
          [-3, 17, 7, olive],
          [6, 42, 3, armor],
          [12, 9, 4, dark],
          [29, 3, 3.7, ink],
          [44, 9, 4.4, dark],
          [46, 2, 4.6, gold],
          [52, 2, 3.1, ink],
        ]) {
          const u = x - 8 * fire - recoil;
          rod(c, [u, 0, 0], [u + len, 0, 0], r);
        }
        port('main', [54 - 8 * fire - recoil, 0, 0], [8 - 8 * fire - recoil, 0, 0]);
      });
    });
  });
  for (let i = 0; i < 4; i++) {
    const p = (t + i / 4) % 1;
    orb(i % 2 ? 0xbbaf91 : 0x73828c, -54 - 12 * p, 19 + 25 * p, 18 + 3 * sin(p * 6), 4 - 3 * p, 3 - p, 3, 8);
  }
}
function jar({ port, rear, load, fire, guard, sway, bob, blink, hit, cheer, t }) {
  const y = 50 + bob * 4 + fire * 5 - guard * 7;
  part(0, y, 0, 0.02 - 0.08 * load, -0.08 * sway, -0.05 * sway + 0.14 * load, () => {
    // A voice bubble with a glass shell, a moving level meter and a studio headset.
    rod(0x2756df, [-6, -18, 0], [-20 + 4 * sway, -42, 0], 18, 2, 16);
    orb(0x2d83ff, 0, 0, 0, 31, 32, 30, 26);
    orb(0x88e6ff, -4, 14, 16, 18, 14, 11, 18);
    orb(0x49afff, 0, 11, 6, 30, 22, 24, 24);
    for (const s of sides) {
      part(s * 10, 3, 28, 0, -s * 0.31, 0, () => {
        eye(0, 0, 1, hit || blink ? 1.2 : 8 + 2 * load);
        orb(0x9472ff, s * 6, -8, -0.7, 4, 1.5, 1.5, 10);
      });
    }
    for (let i = -2; i <= 2; i++)
      box(ice, i * 3, -11, 28.6, 1.7, 1 + (0.7 + sin(t * tau + i) * 0.6) * (3 + fire * 7), 1);
    for (let i = 0; i < 11; i++) {
      const a = (i * Math.PI) / 11,
        b = ((i + 1) * Math.PI) / 11;
      rod(ink, [cos(a) * 34, sin(a) * 36, -1], [cos(b) * 34, sin(b) * 36, -1], 3);
      rod(0x748bc9, [cos(a) * 34, sin(a) * 36, 1], [cos(b) * 34, sin(b) * 36, 1], 1.8);
    }
    for (const s of sides) {
      for (const [x, r, c] of [
        [28, 14, ink],
        [32, 12, coal],
        [36, 10, foil],
        [37, 8, ink],
        [38, 5, ice],
      ]) {
        rod(c, [s * x, 1, 0], [s * (x + 3), 1, 0], r);
      }
      const punch = s === (rear ? -1 : 1) ? fire : 0;
      part(
        s * (38 + fire * 10 - guard * 10),
        -16 + sin(t * tau + s) * 3 + load * 11 + cheer * 20 + punch * 7,
        14 + guard * 19 + punch * 14,
        0,
        0,
        0.6 * s,
        () => {
          orb(0x2e82f9, 0, 0, 0, 7, 10, 8);
          orb(ice, 0, 5, 3, 4, 4, 5);
        },
      );
    }
    stripe(ink, [-36, -3, 6], [-31, -15, 22], 1.7);
    stripe(ink, [-31, -15, 22], [-14, -14, 32], 1.5);
    orb(coal, -14, -14, 32, 6, 4, 3);
    orb(flare, -11, -14, 35, 1.5);
    orb(light, -6, 20, 24, 5, 2, 1);
    orb(light, -13, 16, 25, 2);
    if (load || fire) for (const s of sides) ring(ice, s * 40, 0, 0, 13 + 3 * fire, 1);
    port('main', rear ? [-41, 1, 0] : [-11, -14, 35]);
  });
}

// Each rig's drawing and its size in the cell. A long vehicle seen end on
// reaches further down its cell, so it may be a touch smaller there.
const models = {
  ashsong: [otter, .94, .88],
  emberfold: [roadster, .96],
  entropic: [entropy, .91],
  fieldwork: [inspector, .94],
  redline: [scanner, 0.97],
  shirushi: [sealLion, 0.97],
  aurematica: [camera, 0.94],
  'lootbox-simulator': [mimic, 0.96],
  hackprinceton: [hacker, 0.94],
  podium: [laurels],
  elo: [laurels],
  ariadne: [ariadne],
  atlas: [globe],
  prototemplate: [prism],
  'sigil-ui': [prism],
  ommc: [prism],
  glyphfield: [prism],
  ...Object.fromEntries(
    ['cannon', 'station', 'library', 'mortar', 'lab', 'arch', 'club'].map((k) => ['td-' + k, [tower, 1]]),
  ),
  'agent-machines': [walker, 0.78],
  'local-search': [walker, 0.95],
  'dedalus-terminal': [walker, 0.95],
  relay: [walker, 0.95],
  turboslide: [walker, 0.95],
  mailroom: [post, 0.97],
  loop: [clock],
  'kevin-wiki': [book],
  sevenfold: [book],
  katagami: [pen],
  'agent-pets': [cat],
  cotfly: [fly, 1.11],
  'bday-land': [birthday, 0.91],
  powerlifting: [strength, 0.95],
  'sandbox-arena': [racer, 1.04, 0.87],
  'claude-of-tanks': [tank, 1.04, 0.92],
  jarhead: [jar, 1.02],
};
// Ease each joint through anticipation, extension and follow-through. Actions
// have their own phase instead of inheriting a random point in the idle loop.
/** @param {number[]} range */
function ramp(i, range) {
  const [a, b] = range;
  const x = Math.max(0, Math.min(1, (i - a + 1) / (b - a + 1)));
  return x * x * (3 - 2 * x);
}
export function travelFrame(id, cell) {
  const row = Math.floor(cell / stride);
  const step = cell % stride;
  if (row === directions) {
    const { side, layout } = restingViews[step];
    return frame(id, 0, side, undefined, undefined, layout);
  }
  return frame(id, 0, 'rival', undefined, { phase: step / stride, yaw: (row * tau) / directions });
}

// Reserve room for the near tracks, feet and wing tips in the steepest
// projection. Apply the same offset throughout the turn and idle cycles.
const clearance = {
  ashsong: 6,
  emberfold: 10,
  'agent-machines': 5,
  'claude-of-tanks': 7,
  cotfly: -4,
  redline: 9,
  'sandbox-arena': 6,
  'dedalus-terminal': 3,
  'local-search': 3,
  relay: 3,
  turboslide: 3,
  shirushi: 2,
};

export function frame(id, i, side = 'rival', ports, travel, layout = 'wide') {
  const [draw, wide = 1, tall = wide] = models[id] || [];
  if (!draw) throw Error(id);
  const t = travel?.phase ?? (i <= cells.idle[1] ? i / (cells.idle[1] + 1) : 0);
  const step = travel ? sin(t * tau) : 0;
  const roll = travel ? t : 0;
  const sway = sin(t * tau);
  const load = ramp(i, cells.draw) - ramp(i, cells.release);
  const fire = ramp(i, cells.release) - ramp(i, [cells.recover[0], cells.recover[1] + 1]);
  const strength = (range) => (i <= range[1] ? ramp(i, range) : 0);
  const guard = strength(cells.guard);
  const fall = strength(cells.fall);
  const hit = i >= cells.fall[0] && i <= cells.fall[1] ? 1 - fall : strength(cells.hit);
  const tired = strength(cells.tired);
  const cheer = strength(cells.celebrate);
  const blink = i === 11 || tired > 0.97 || fall > 0.35;
  const bob = cos(t * tau) - tired * 2.55;
  const ground = draw === tank || id.startsWith('td-') || id === 'sandbox-arena' || draw === roadster;
  // The vehicles and insect point along +X. Other rigs look down +Z.
  // Turn the camera through the rear quarter, keeping the opposing side
  // looking into the scene after its horizontal facing is applied.
  const rear = side === 'player';
  // Project inside the moving joint, using the same camera as the sprite.
  // Multiple ports of one kind alternate across the shots in a volley.
  const port = (path, tip, base) => {
    if (!ports) return;
    const [x, y] = project(tip);
    const point = [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    if (base) {
      const [u, v] = project(base);
      point.push(Math.round(Math.atan2(y - v, x - u) * 10000) / 10000 || 0);
    }
    (ports[path] ??= []).push(point);
  };
  const alongX = draw === tank || draw === fly || draw === racer;
  const slot = Math.floor((i - moveStart(0)) / moveLength);
  const pose = slot < 0 ? null : gesture(id, sheetMoves(id)[slot], i - moveStart(slot));
  // The rival is drawn facing right too, then mirrored on the field.
  const heading = (alongX ? 0 : -Math.PI / 2) + (travel?.yaw ?? facing(id, side, layout));
  // Open the nearer shoulder to absorb a blow, then turn back into the
  // strike. A win turns the player towards their trainer. Keep tracked
  // vehicles planted so that the hull stays aligned with the bore.
  const brace = 0.18 * guard + 0.23 * hit + 0.09 * tired;
  const salute = (rear ? 0.62 : 0.22) * cheer;
  const twist = ground ? 0 : 0.04 * sway + 0.12 * load - 0.13 * fire + brace + salute;
  const zoom = layout === 'wide' ? wide : layout === 'diagonal' ? (wide + tall) / 2 : tall;
  const depth = travel ? sin(travel.yaw) ** 2 : 0;
  begin(
    heading + twist + (pose?.twist ?? 0),
    travel ? pitch + 0.05 * depth ** 2 : elevation(layout),
    travel ? wide + (tall - wide) * depth : zoom,
    clearance[id],
  );
  const squash = ground ? 0.045 : draw === walker ? 0.22 : 0.36;
  part(
    ground ? 0 : fire * 4 - hit * 7,
    cheer * 7 + fall * 9 + (id === 'agent-machines' ? hit * 5 : 0),
    0,
    0,
    0,
    ground ? 0 : 0.04 * sway + 0.12 * hit - 0.06 * fire,
    () => {
      part(0, 0, 0, 0, 0, fall * squash, () => {
        const joints = { id, t, load, fire, guard, hit, tired, fall, cheer, blink, bob, sway, port, rear, step, roll };
        if (!pose) return draw(joints);
        // Rotate the airborne and wheeled rigs about their own centers.
        // The local forward axis differs for vehicles and the insect.
        const { lift = 0, bank = 0, pitch = 0 } = pose;
        const pivot = ground ? 14 : 49;
        part(0, pivot + lift, 0, alongX ? bank : pitch, 0, alongX ? -pitch : bank, () => {
          part(0, -pivot, 0, 0, 0, 0, () => draw({ ...joints, ...pose }));
        });
      });
    },
  );
  return finish();
}
// A review beetle. Its six legs move in opposing tripods, leaving the
// marked-up wing cases free to open and the two highlighters free to fire.
function scanner({ port, step, sway, bob, blink, load, fire, guard, hit, cheer }) {
  const scarlet = 0xe93545,
    led = 0x1ff4935;
  const y = 36 + 2 * bob - 9 * load - 7 * guard + 7 * fire;
  for (const s of sides) {
    for (let j = -1; j <= 1; j++) {
      const swing = s * (j ? 1 : -1) * step;
      const knee = [s * (37 - 5 * j * j), y - 3 + 4 * swing, 22 * j + 6 * swing];
      const foot = [s * (47 - 6 * j * j), 2 + 10 * max(0, swing), 31 * j + 9 * swing];
      rod(ink, [s * 17, y - 9, j * 12], knee, 6, 4);
      orb(scarlet, ...knee, 6);
      rod(coal, knee, foot, 5, 1.5, 6);
    }
  }
  part(0, y, 0, -0.14 + 0.27 * hit + 0.2 * load, 0.09 * sway, 0, () => {
    orb(ink, 0, 0, -4, 30, 23, 34);
    for (const s of sides) {
      part(s * 3, 19, -13, 0, 0, s * (0.1 + 0.52 * fire + 0.85 * cheer), () => {
        orb(scarlet, s * 13, -6, 0, 16, 15, 24);
        box(paper, s * 12, 6, -4, 17, 3, 23);
        for (let i = 0; i < 4; i++) box(i === 2 ? red : coal, s * 12, 8, -11 + 5 * i, i === 3 ? 7 : 12, 1, 2);
        box(ink, s * 13, -4, -22, 15, 8, 4);
        box(led, s * 13, -4, -25, 10, 3, 2);
      });
      const tip = [s * 19, 34 + 3 * s * sway + cheer * 7, 23 - 6 * load];
      stripe(coal, [s * 11, 12, 15], tip, 2);
      orb(load ? light : led, ...tip, 4);
      part(s * (24 - guard * 9), -3 + guard * 10, 19 - 7 * load + fire * 10, -0.1, s * 0.16, 0, () => {
        box(scarlet, 0, 0, 9, 12, 12, 25);
        box(foil, 0, 0, 20, 12, 12, 5);
        rod(ink, [0, 0, 22], [0, 0, 28], 6, 3, 6);
        orb(led, 0, 0, 28, 3);
        port('type', [0, 0, 30]);
      });
    }
    orb(coal, 0, 5, 23, 23, 16, 14);
    box(ink, 0, 5, 33, 32, 15, 7);
    box(blink ? steel : led, 0, 6, 37, 30, blink ? 1 : 4, 2);
    box(light, sway * 11, 6, 38, 4, 4, 1);
    port('main', [0, 6, 38]);
  });
}

// A stone guardian perched on its seal. Tension in the tassels and
// the height of the entire carved block carry the stamping motion.
function sealLion({ port, bob, step, sway, load, fire, cheer, guard, blink, hit }) {
  const jade = 0x57aa8c,
    dark = 0x286860,
    pale = 0xcce0b5;
  part(0, 5 + 2 * (1 - bob) + 10 * step ** 2 + 14 * load - 4 * fire, 0, 0.14 * fire, 0, 0, () => {
    box(red, 0, 3, 0, 55, 7, 55);
    box(gold, 0, 8, 0, 56, 3, 56);
    box(dark, 0, 17, 0, 55, 17, 55, 0.89);
    box(jade, 0, 26, 0, 51, 4, 51);
    for (let j = 0; j < 4; j++)
      part(0, 0, 0, 0, (j * tau) / 4, 0, () => {
        for (let x = -18; x <= 18; x += 9) {
          box(gold, x, 16, 27, 5, 2, 2);
          box(gold, x - 2, 19, 27, 2, 6, 2);
        }
      });
    orb(jade, 0, 43, -5, 21, 20, 20);
    for (const s of sides) {
      orb(pale, s * 13, 32, 14, 8, 7, 11);
      const end = [s * (33 + 5 * fire), 25 + cheer * 10, -3 + s * sway * 9];
      stripe(red, [s * 19, 57, -5], end, 2);
      orb(gold, ...end, 4);
      rod(red, end, [end[0] + s * 3, end[1] - 14, end[2] - 6 * load], 2, 6);
    }
    part(0, 61 + 2 * bob - 6 * guard - 5 * hit, 5 + 8 * fire, 0.17 * cheer - 0.26 * load, 0.12 * sway, 0, () => {
      arc(11, (x, y, i) => {
        orb(i % 2 ? dark : jade, 24 * x, 21 * y, -7, 11, 11, 15);
        orb(pale, 24 * x, 21 * y, -19, 5);
        orb(gold, 24 * x, 21 * y, -23, 2);
      });
      orb(jade, 0, 0, 4, 26, 22, 21);
      for (const s of sides) {
        orb(dark, s * 20, 17, 1, 9, 10, 6);
        orb(gold, s * 21, 18, 5, 6, 6, 3);
        orb(paper, s * 11, 2, 22, 8, blink ? 2 : 8, 5);
        eye(s * 11, 2, 26, blink ? 1 : 5);
        stripe(pale, [s * 4, 8, 24], [s * 20, 14, 16], 4);
        orb(pale, s * 7, -8, 23, 10, 7, 8);
      }
      orb(ink, 0, -4, 30, 6, 4, 3);
      orb(red, 0, -17, 21, 11, 8, 9);
      orb(load ? light : gold, 0, -17, 29, 5);
      port('main', [0, -17, 33]);
    });
  });
}

// A brass camera with a telescoping lens and a pair of folding contact sheets.
function camera({ port, bob, sway, step, blink, load, fire, guard, cheer, hit }) {
  const brass = 0xc28943,
    leather = 0x48332c;
  part(0, 53 + 4 * bob - 6 * load + 4 * fire, 0, 0.14 * hit, 0.07 * sway, 0, () => {
    box(leather, 0, 0, 0, 60, 42, 26);
    for (const s of sides) {
      box(brass, 0, s * 20, 0, 62, 5, 28);
      box(gold, s * 28, 0, 0, 3, 42, 27);
      drum(ink, s * 21, 25, 0, 6, 5);
      part(
        s * 29,
        6,
        0,
        guard * -1.2,
        -s * (0.58 + 0.22 * sway),
        s * (0.35 + 0.34 * sway + 0.5 * step + 0.45 * cheer - 0.7 * load),
        () => {
          for (let i = 0; i < 3; i++)
            part(0, 0, -i * 4, 0, 0, s * (0.69 - i * 0.63), () => {
              const l = 37 - i * 5;
              box(paper, (s * l) / 2, 0, 0, l, 17, 3);
              box(brass, s * (l - 4), 0, 0, 4, 17, 4);
              for (const z of sides) box(leather, (s * l) / 2, 0, z * 2, l - 13, 2, 1);
            });
        },
      );
    }
    box(ink, 0, 25, 0, 23, 11, 17, 0.7);
    box(load ? light : paper, 0, 27, 9, 13, 6, 2);
    box(ink, 0, 0, -14, 44, 29, 4);
    // Wind the brass spiral on the viewfinder.
    let last = [0, 0, -17];
    for (let j = 1; j <= 27; j++) {
      const a = j * 0.42 + sway * 0.23 + fire;
      const p = [0.6 * j * cos(a), 0.45 * j * sin(a), -17];
      stripe(gold, last, p, 1.25);
      last = p;
    }
    for (let i = 0; i < 5; i++) {
      const d = 12 + i * (3 + 2 * load - fire);
      rod(i % 2 ? ink : brass, [0, 0, d], [0, 0, d + 5], 19 - i * 0.5);
    }
    const tip = 29 + 8 * load - 4 * fire;
    lens(0, 0, tip, 16, load || fire ? light : 0x48c6cc);
    if (blink || guard > 0.5) box(ink, 0, 0, tip + 5, 25, 22, 2);
    port('main', [0, 0, tip + 4]);
    port('sort', [0, 27, 10]);
  });
}

// The chest opens about the back edge. Its jewels and teeth travel
// with the lid while the selected prize rises out of the velvet tray.
function mimic({ port, bob, sway, step, load, fire, cheer, guard, blink }) {
  const violet = 0x7433b0,
    velvet = 0x391962;
  const rise = 21 * load + 34 * fire + 19 * cheer;
  part(0, 31 + 4 * bob + step * 3, 0, 0.07 * sway, 0, 0, () => {
    box(velvet, 0, 0, 0, 62, 29, 46, 1.12);
    box(violet, 0, 0, 0, 63, 22, 47);
    box(velvet, 0, 15, 0, 60, 2, 40);
    for (const s of sides) {
      box(gold, 0, s * 13, 0, 69, 4, 52);
      box(gold, s * 24, 0, 0, 6, 27, 51);
      orb(plum, s * 25, -16, 15, 9, 7, 10);
      rod(paper, [s * 13, 14, 22], [s * 13, 22, 22], 4, 0.5, 5);
      for (const z of sides) orb(light, s * 24, -4, z * 26, 2);
    }
    box(gold, 0, 6, 26, 14, 16, 4);
    orb(ink, 0, 7, 29, 3);
    box(ink, 0, 4, 29, 3, 6, 2);
    part(0, 15, -23, -max(0, 0.27 + 0.09 * bob + 0.68 * load + 0.95 * fire + 0.6 * cheer - 0.32 * guard), 0, 0, () => {
      box(violet, 0, 10, 23, 67, 22, 48, 0.87);
      box(gold, 0, 1, 23, 69, 5, 51);
      box(velvet, 0, -1, 23, 59, 3, 40);
      box(velvet, 0, 10, 45, 41, 14, 5);
      for (const s of sides) {
        box(gold, s * 24, 11, 23, 6, 23, 48);
        orb(ice, s * 10, 10, 48, 3, blink ? 1 : 5, 1.5);
        rod(paper, [s * 7, 0, 44], [s * 7, -7, 44], 3, 0, 5);
        orb(gold, s * 34, 9, 22, 3, 9, 9);
        orb(ice, s * 36, 9, 22, 3, 6, 6);
      }
      box(gold, 0, 11, 0, 14, 14, 5);
      orb(ice, 0, 11, -3, 5);
    });
    const h = 18 + rise;
    part(0, h, 12, 0, sway * 0.7 + fire, 0, () => {
      rod(0x21dfef, [0, -10, 0], [0, 2, 0], 0.1, 10, 5);
      rod(light, [0, 2, 0], [0, 9, 0], 10, 5, 5);
      port('main', [0, 2, 8]);
    });
  });
}

// A sprinting hackathon tiger with a combination wheel on its rucksack.
function hacker({ port, sway, step, bob, load, fire, blink, cheer, guard, hit }) {
  const fur = 0xeb7b23,
    jacket = 0x128886;
  let tail = [0, 24, -11];
  for (let i = 0; i < 10; i++) {
    const a = i * 0.24 - 0.42 + 0.24 * sway;
    const next = [tail[0] + 2 + step, tail[1] + 5 * sin(a), tail[2] - 5 * cos(a)];
    rod(i % 3 === 0 ? ink : fur, tail, next, 4, 4, 8);
    tail = next;
  }
  for (const s of sides) {
    const foot = [s * 11, 7 + max(0, s * step) * 9, 6 + 15 * s * step];
    rod(coal, [s * 11, 26, 0], foot, 8, 6);
    orb(ink, ...foot, 10, 7, 14);
    orb(paper, foot[0], foot[1] - 3, foot[2], 10, 4, 14);
  }
  part(0, 38 + 2 * bob + 4 * fire - 7 * load, 0, 0.12 * hit - 0.1 * step, 0, 0, () => {
    orb(jacket, 0, 0, 0, 20, 21, 16);
    stripe(paper, [0, -13, 13], [0, 12, 14], 2);
    box(coal, 0, 1, -14, 33, 32, 14);
    rod(red, [0, 1, -21], [0, 1, -27], 15);
    ring(ink, 0, 1, -27, 11, 1.5);
    arc(3, (x, y) => stripe(foil, [0, 1, -28], [x * 10, 1 + y * 10, -28], 1.8), sway + load * 2 - fire);
    for (const s of sides) {
      part(
        s * 16,
        9,
        4,
        -0.48 + s * step * 0.95 - load * 0.39 - fire * 1.19 - cheer * 2.12 - guard * 1.7,
        0,
        s * (0.35 - 0.65 * cheer),
        () => {
          rod(jacket, [0, 0, 0], [0, -19, 2], 9, 7);
          rod(paper, [0, -17, 2], [0, -20, 2], 8);
          orb(fur, 0, -24, 3, 8, 8, 9);
        },
      );
    }
    part(0, 32 - guard * 7 + fire * 3, 4 + fire * 5, load * -0.2 + cheer * 0.2, 0.13 * sway, 0, () => {
      orb(fur, 0, 0, 0, 26, 22, 23);
      for (const s of sides) {
        orb(ink, s * 18, 17, 0, 10, 10, 6);
        orb(paper, s * 18, 17, 4, 6, 6, 4);
        orb(paper, s * 8, -7, 18, 12, 8, 9);
        eye(s * 10, 2, 21, blink ? 1 : 5);
        for (let j = 0; j < 3; j++) {
          const y = 10 - 8 * j;
          rod(ink, [s * 22, y, -9], [s * 18, y - 2, 16], 4, 1, 6);
          rod(ink, [s * 17, y, -16], [s * 6, y - 3, -22], 4, 1, 6);
        }
        orb(ink, s * 25, 1, 0, 6, 12, 10);
        orb(teal, s * 29, 1, 0, 4, 9, 8);
        orb(light, s * 32, 1, 0, 2, 4, 4);
      }
      stripe(ink, [0, 20, 5], [0, 11, 20], 3);
      orb(ink, 0, -4, 26, 5, 3, 3);
      stripe(ink, [-25, -3, 4], [-21, -13, 24], 2);
      stripe(ink, [-21, -13, 24], [-9, -13, 27], 2);
      orb(load ? light : ice, -9, -13, 27, 4);
      port('main', [-9, -13, 30]);
    });
  });
}

// The cat, tiger and insect share a rigged spine but have separate silhouettes.
function cat({ port, rear, step, load, fire, bob, sway, guard, blink, cheer, t, hit }) {
  const fur = 0xc6b2a4,
    stripeCol = 0x655467;
  let tail = [-11, 17, -9];
  for (let i = 0; i < 14; i++) {
    const a = i * 0.21 + 0.4 * sway - load * 0.6;
    const p = [tail[0] - cos(a) * 5, tail[1] + sin(a) * 5, tail[2] + sin(i * 0.38) * 2];
    rod(i % 4 < 2 ? stripeCol : fur, tail, p, 5, 5, 10);
    tail = p;
  }
  orb(fur, 0, 27, 0, 20, 23 + bob, 18);
  orb(paper, 4, 23, 11, 14, 19, 11);
  for (const s of sides) {
    const reach = step * s;
    const swipe = s === (rear ? -1 : 1) ? fire : 0;
    const paw = 9 + reach * 15,
      lift = 7 + max(0, reach) * 7;
    orb(paper, s * 15, lift, paw, 9, 6, 12);
    for (let j = -1; j <= 1; j++)
      stripe(fur, [s * 15 + j * 4, lift - 2, paw + 10], [s * 15 + j * 4, lift + 3, paw + 8]);
    part(
      s * 14,
      34,
      10,
      -0.28 + reach * 0.94 - guard * 1.6 - fire * 1.9 + swipe * 0.64 - cheer * 1.8 - load * 0.7,
      0,
      s * (0.17 + bob * 0.11),
      () => {
        const wrist = -20 - 24 * swipe;
        rod(fur, [0, 0, 0], [0, wrist + 2, 5], 6, 7);
        orb(paper, 0, wrist, 5, 7 + swipe, 8 + swipe, 7 + swipe);
        rod(stripeCol, [0, -6, 1], [0, -9, 2], 6.9);
      },
    );
  }
  drum(red, 0, 41, 0, 22, 7, 20);
  orb(gold, 0, 37, 21, 5);
  part(0, 60 + bob * 2 + fire * 6 - guard * 5, 4, 0, 0.08 * sway, -0.08 * sway, () => {
    for (const s of sides) {
      rod(fur, [s * 15, 10, 0], [s * 25, 34, 0], 13, 1, 5);
      rod(pink, [s * 16, 11, 5], [s * 24, 29, 3], 8, 0.6, 5);
    }
    orb(fur, 0, 0, 0, 27, 23, 23, 20);
    for (let j = -1; j <= 1; j++) {
      rod(stripeCol, [j * 8, 18, -13], [j * 8, 6 + Math.abs(j) * 4, -22], 3, 1);
      for (const s of sides) rod(stripeCol, [s * 24, j * 5, -8], [s * 14, j * 5 - 2, -20], 2.6, 0.35);
    }
    for (let j = -1; j <= 1; j++) rod(stripeCol, [j * 7, 21, 9], [j * 6, 8 + Math.abs(j) * 4, 22], 3, 0.5, 6);
    for (const s of sides) {
      orb(paper, s * 5, -7, 20, 7, 6, 5);
      orb(ink, s * 11, 1, 20, 6, blink || hit ? 1 : 7, 3);
      if (!blink && !hit) {
        orb(teal, s * 11, 1, 22, 5, 5, 2);
        eye(s * 11, 1, 23, 5);
      }
      for (let j = 0; j < 3; j++) {
        stripe(stripeCol, [s * 10, -7, 24], [s * 33, -10 + j * 4, 24], 0.6);
        rod(stripeCol, [s * 25, j * 6 - 5, 7], [s * 17, j * 4 - 4, 18], 2.6, 0.2, 5);
      }
    }
    orb(0xf08485, 0, -4, 25, 3, 2, 1);
  });
  // A floating agent activity light.
  const dx = 32 + 3 * sin(t * tau);
  box(ink, dx, 79, 2, 20, 13, 6);
  port('main', [dx, 79, rear ? -2 : 5]);
  for (let j = -1; j <= 1; j++) box(ice, dx + j * 5, 79 + sin(j * 2 + t * tau) * 2, -2, 3, 3, 2);
  for (let j = -1; j <= 1; j++) box(fire ? flare : ice, dx + j * 5, 79 + sin(j * 2 + t * tau) * 2, 5, 3, 3, 2);
}
function fly({ port, rear, load, fire, t, bob, hit, sway }) {
  part(0, 48 + bob * 6 - fire * 3, 0, 0, 0.08 * sway, 0.18 * load - 0.11 * fire, () => {
    orb(0x8d583a, -7, 0, 0, 24, 14, 15);
    for (let i = 0; i < 4; i++)
      rod(i % 2 ? gold : coal, [-39 + i * 6, 1, 0], [-33 + i * 6, 1, 0], 5 + i * 2, 7 + i * 2);
    for (const s of sides) {
      for (let j = -1; j <= 1; j++) {
        const knee = [j * 16, -10, 19 * s];
        stripe(ink, [j * 9, -3, s * 6], knee, 2);
        stripe(ink, knee, [j * 20 + 4 * sway, -28 + 3 * j, 24 * s], 1.4);
      }
      const q = sin(5 * tau * t) * 0.52;
      part(0, 8, 0, -s * (0.44 + q), s * 0.63, -0.55 - 0.36 * q, () => {
        orb(0xb0e1f7, -22, 0, 0, 27, 2.5, 11);
        for (let j = -1; j <= 1; j++) stripe(steel, [0, 2, 0], [-41, 2, j * 6], 0.9);
        for (let j = 0; j < 3; j++) stripe(foil, [-16 - j * 8, 2, -7], [-20 - j * 8, 2, 7], 0.9);
      });
    }
    orb(coal, 17, 3, 0, 19, 17, 18);
    for (const s of sides) {
      orb(hit ? paper : 0xdc2d36, 23, 6, s * 12, 13, 14, 11, 16);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          orb(i === j ? 0xff7b56 : 0xc7193c, 29 + i * 3, 8 + j * 4, s * (20 - i * 2), 2, 2, 2, 6);
      stripe(ink, [21, 16, s * 7], [30, 29 + 4 * sway, s * 13], 1.3);
      orb(flare, 30, 29 + 4 * sway, s * 13, 2.5);
      if (s === (rear ? 1 : -1)) port('network', [30, 29 + 4 * sway, s * 13]);
    }
    rod(foil, [31, -4, 0], [46 + fire * 10, -12, 0], 3, 0.8);
    port('main', [46 + fire * 10, -12, 0], [31, -4, 0]);
  });
}
function racer({ roll, load, fire, t, hit, fin = 0 }) {
  const c = 0xeb3528;
  for (const s of sides) {
    for (const x of [-34, 32]) {
      const y = 14;
      for (const [r, d, color] of [
        [14, 28, ink],
        [12.6, 29, red],
        [11.2, 30, coal],
        [8, 31, ink],
        [4, 32, gold],
      ])
        rod(color, [x, y, 16 * s], [x, y, d * s], r, r, 20);
      arc(
        7,
        (a, b) => stripe(foil, [x, y, s * 31], [x + a * 8, y + b * 8, s * 31], 1),
        (roll ? (-roll * tau) / 7 : t) + fire,
      );
    }
    box(ink, -40, 30, s * 11, 4, 24, 3);
    box(c, -43, 42, s * 22, 16, 10, 2);
    box(c, -4, 13, s * 20, 46, 17, 10, 0.82);
    box(paper, -3, 15, s * 25, 27, 4, 1);
    box(c, 50, 6, s * 12, 11, 5, 26);
    rod(gold, [-34, 24, s * 7], [-47, 25, s * 8], 4);
    rod(ice, [-47, 25, s * 8], [-55 - fire * 13, 26, s * 8], 3 + load, 0.1);
  }
  box(ink, 0, 6, 0, 101, 5, 44);
  box(c, -8, 20, 0, 65, 23, 34, 0.55);
  part(-42, 41, 0, 0, 0, fin, () => box(ink, 0, 0, 0, 16, 3, 49));
  part(15, 20, 0, 0, 0, -0.22, () => {
    box(c, 8, 0, 0, 60, 10, 16);
    box(paper, 9, 5, 0, 56, 1, 4);
    box(gold, 28, 5, 0, 7, 2, 8);
  });
  orb(ink, -7, 33, 0, 17, 7, 13);
  orb(gold, -6, 38 - hit * 3, 0, 10);
  orb(0x244673, 0, 39 - hit * 3, 0, 7, 6, 10);
  stripe(ice, [5, 42, 0], [0, 42, 8], 1);
  box(c, -24, 34, 0, 12, 19, 16, 0.67);
  box(ink, -23, 42, 0, 15, 7, 10);
}
function birthday({ port, rear, t, bob, sway, guard, load, fire, blink }) {
  drum(0x68b36a, 0, 14, 0, 22, 15, 35, 13);
  drum(0xbdeb71, 0, 22, 0, 35, 4, 34);
  drum(0xf18188, 0, 28, 0, 24, 12);
  drum(paper, 0, 34, 0, 25, 4);
  arc(13, (a, b, i) => orb(i % 2 ? paper : red, 22 * a, 36, 22 * b, 4));
  part(0, 52 + bob, 0, 0, 0, sway * 0.08, () => {
    orb(0xffca37, 0, 0, 0, 19, 18, 16);
    orb(paper, 0, -5, 12, 6, 4, 5);
    for (const s of sides) {
      eye(s * 7, 1, 15, blink ? 1 : 4);
      orb(gold, s * (18 + fire * 5), -6 + load * 7, 6, 5);
      const x = s * (35 + 4 * cos(t * tau + s) - guard * 12);
      const y = 27 + s * 6 + 4 * sin(t * tau + s);
      stripe(foil, [s * 18, -4, 6], [x, y - 11, -9], 0.72);
      orb(s === 1 ? pink : 0x49bff7, x, y, -9, 12, 15, 12, 16);
      orb(light, x - 3, y + 6, 1, 2, 3, 1);
      port('main', [x, y, -9]);
      if (s === (rear ? -1 : 1)) port('page', [s * (18 + fire * 5), -6 + load * 7, 6]);
    }
    drum(red, 0, 22, 0, 2.5, 8);
    orb(flare, 0, 30, 0, 3, 5 + sway, 3);
  });
}
function strength({ port, rear, step, load, bob, sway, fire, guard, blink, cheer, bar = 0 }) {
  const y = 42 - fire * 8 + load * 32 + bob * 2 + cheer * 31;
  for (const s of sides) {
    box(coal, s * 13, 10, 1, 15, 18, 14);
    box(ink, s * 13, 5 + max(0, s * step) * 8, 6 + s * step * 16, 17, 8, 20);
    if (step) rod(coal, [s * 13, 15, 1], [s * 13, 6 + max(0, s * step) * 8, 6 + s * step * 14], 6);
    rod(gold, [s * 13, 37, 0], [s * 23 * cos(bar), y + s * 23 * sin(bar), 18], 8, 6);
  }
  part(0, y, 0, 0, 0, bar, () => {
    const y = 0;
    for (const s of sides) {
      orb(0xe88629, s * 22, y, 18, 7);
      if (s === (rear ? -1 : 1)) port('main', [s * 50, y, 18]);
      for (let j = 0; j < 3; j++) {
        rod([gold, red, ink][j], [s * (32 + j * 6), y, 18], [s * (38 + j * 6), y, 18], 21 - j * 1.5, 21 - j * 1.5, 18);
      }
    }
    rod(foil, [-56, y, 18], [56, y, 18], 2.5);
  });
  orb(ink, 0, 32, 0, 20, 21, 16);
  drum(red, 0, 23, 0, 18, 5);
  part(0, 61 - guard * 5 + bob, 0, 0, 0.06 * sway, 0, () => {
    for (const s of sides) {
      orb(ink, s * 16, 14, 0, 8);
      orb(paper, s * 16, 14, 2, 6);
    }
    orb(0xed862c, 0, 0, 0, 24, 21, 19);
    for (let j = -1; j <= 1; j++) {
      rod(ink, [j * 7, 18, -9], [j * 7, 4, -19], 3, 0.4);
      for (const s of sides) rod(ink, [s * 21, j * 6, -7], [s * 12, j * 6 - 2, -17], 3, 0.3);
    }
    for (const s of sides) {
      for (let j = 0; j < 3; j++) rod(ink, [s * 23, 8 - j * 7, 3], [s * 14, 5 - j * 6, 16], 3, 0.3);
      orb(paper, s * 6, -6, 17, 8, 6, 5);
      eye(s * 9, 2, 17, blink ? 1 : 4);
      stripe(ink, [s * 4, 6, 19], [s * 14, 9, 15], 1.6);
    }
    for (let j = -1; j <= 1; j++) rod(ink, [j * 7, 19, 7], [j * 6, 10, 17], 3, 0);
    orb(ink, 0, -3, 22, 4, 3, 2);
  });
}

function walker({ port, step, rear, id, fire, guard, t, load, bob, blink, cheer, lid = 0, head = 0 }) {
  const server = id === 'agent-machines',
    search = id === 'local-search',
    crt = id === 'dedalus-terminal',
    slides = id === 'turboslide';
  const c = server ? steel : search ? teal : crt ? 0xc4b7a1 : slides ? 0x5d86ee : plum;
  const n = server ? 3 : 2;
  const height = (crt ? 37 : 44) + bob * 2 - load * 6 + fire * 4 + lid;
  for (const s of sides) {
    for (let i = 0; i < n; i++) {
      const x = s * (server ? 37 : 21),
        z = (i - (n - 1) / 2) * 21;
      const reach = step * s * (i % 2 ? -1 : 1);
      const foot = [x + 3 * s, 6 + max(0, reach) * 11, z * 1.45 + reach * 11],
        knee = [x, 24 + 3 * sin(t * tau + i + s) + max(0, reach) * 5, z + reach * 6];
      rod(ink, [s * 12, height - 10, z], knee, 6);
      rod(c, knee, foot, 6, 3);
      orb(gold, ...knee, 5);
      box(coal, foot[0], foot[1] - 1, foot[2], 10, 8, 14, 0.6);
    }
  }
  part(0, height, 0, fire * 0.15, head + 0.13 * sin(t * tau), 0, () => {
    // Service panel on the reverse of the CRT, slide projector and server rack.
    if (rear && !search) {
      const d = slides ? -22 : -19;
      box(ink, 0, 0, d, 42, slides ? 15 : 30, 3);
      for (const s of sides) {
        for (let j = 0; j < 5; j++) box(steel, s * (4 + j * 3), slides ? 1 : 6, d - 2, 1.4, 8, 2);
        if (!slides) {
          box(coal, s * 10, -7, d - 2, 16, 8, 2);
          for (let k = 0; k < 3; k++)
            box((k + Math.round(t * 6)) % 3 ? teal : flare, s * (5 + k * 4), -7, d - 4, 2, 3, 1);
        }
      }
    }
    if (server) {
      for (let i = -1; i < 2; i++) {
        const y = i * 14;
        box(ink, 0, y, 0, 55, 13, 37);
        box(coal, 0, y, 18, 52, 11, 3);
        for (let j = 0; j < 8; j++) box(steel, j * 3 - 21, y, 20, 1, 7, 2);
        for (let j = 0; j < 3; j++) box((i + j + Math.round(t * 6)) % 3 ? teal : light, 8 + j * 5, y, 21, 3, 4, 2);
        for (const s of sides) box(c, s * 27, y, -12, 4, 12, 7);
      }
      part(0, 22, 0, 0, 0, 0.15 * bob, () => {
        drum(steel, 0, 5, 0, 8, 11);
        orb(foil, 0, 10, 3, 21, 10, 13);
        orb(paper, 0, 12, 6, 19, 10, 11);
        stripe(ink, [0, 10, 10], [0, 17, 25 + fire * 8], 2);
        orb(ice, 0, 17, 25 + fire * 8, 4);
        port('main', [0, 17, 25 + fire * 8]);
      });
    } else if (search) {
      orb(0x255b62, 0, 0, 0, 25, 24, 25);
      for (let j = 0; j < 4; j++)
        rod([steel, teal, ink, gold][j], [0, 0, 10 + j * 7], [0, 0, 17 + j * 7 + fire * 4], 18 - j);
      lens(0, 0, 37 + fire * 4, 16);
      port('main', [0, 0, 40 + fire * 4], [0, 0, 10]);
      part(-8, 25, 5, 0, 0.6 * bob, 0, () => {
        ring(gold, 0, 7, 0, 12, 2.5);
        stripe(gold, [-8, 0, 0], [-20, -12, 0], 3);
      });
      for (const s of sides) box(ice, s * 23, 3, 0, 6, 7, 11);
    } else if (slides) {
      box(ink, 0, 0, 0, 54, 23, 41);
      box(c, 0, 4, 0, 56, 11, 43);
      lens(10, 0, 22, 12);
      port('main', [10, 0, 25], [10, 0, 0]);
      for (let i = 0; i < 3; i++) box(paper, -18 + i * 4, 0, 23, 2, 8, 2);
      for (const s of [-1, 1, 0])
        part(s * (9 + load * 11), 26 + s * 3, 3 - s * s * 6, 0, 0, -s * (0.22 + fire * 0.48), () => {
          box(foil, 0, 0, 0, 39, 28, 3);
          box(paper, 0, 0, 1, 37, 26, 3);
          box(s ? gold : blue, 0, 6, 3, 31, 7, 1);
          for (let j = 0; j < 3; j++) box(steel, -5, j * 3 - 7, 3, 20 - j * 4, 1, 1);
          box(red, 11, -3, 3, 6, 8, 1);
          if (s === (rear ? -1 : 1)) port('page', [0, 13, 1]);
        });
    } else {
      box(c, 0, 0, 0, 57, 43, 37, 0.97);
      box(ink, 0, 2, 19, 48, 32, 4);
      box(0x193641, 0, 2, 21, 43, 28, 2);
      if (crt) {
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++)
            box((i + j) % 2 ? ice : teal, -15 + j * 11, 11 - i * 4, 22.4, 5 + sin(t * tau + i + j) * 4, 2, 1);
        box(ice, -15, -8, 22, 5, 3, 1);
        port('main', rear ? [-21, -15, 32] : [-15, -8, 22]);
        box(paper, 0, -18, 27, 55, 4, 17);
        for (let i = -5; i <= 5; i++)
          for (let j = 0; j < 3; j++)
            box(i === 5 ? red : foil, i * 4.6, -15 + Number((i + j) % 4 === Math.round(t * 6)), 23 + j * 4, 4, 2, 3);
        for (let j = 0; j < 4; j++) {
          const x = j * 10 - 15;
          drum(j % 2 ? pink : teal, x, 27, 3, 2.7, 12);
          orb(flare, x, 35, 3, 2, 4 + sin(t * tau + j), 2);
          port('salvo', [x, 35, 3]);
        }
      } else {
        for (const s of sides) eye(s * 9, 4, 23, blink ? 1 : 6, ice);
        box(ice, 0, -7, 23, 7, 2, 1);
        for (const s of sides) {
          part(s * 26, 26 + s * 7 + bob * 3, 1, 0, 0, 0.1 * s, () => {
            box(s === 1 ? pink : blue, 0, 0, 0, 32, 17, 6);
            box(s === 1 ? pink : blue, s * 8, -8, 0, 6, 7, 5);
            if (s === (rear ? -1 : 1)) port('main', [s * 15, 0, 0]);
            for (let j = -1; j < 2; j++) orb(paper, j * 7, cos(t * tau + j) * 2, 3, 2);
          });
        }
      }
      for (const s of sides) {
        const p = [s * (37 - guard * 16), -1 + cheer * 18 + load * 8, 14 + fire * 20 + guard * 18];
        stripe(coal, [s * 20, 0, 0], p, 4);
        orb(c, ...p, 8);
      }
    }
  });
}
function post({ port, sway, bob, fire, load, guard, blink }) {
  part(0, 51 + bob * 6, 0, 0, 0.12 * sway, 0.055 * sway, () => {
    for (const s of sides) {
      part(s * 24, 2, 0, 0.2, s * 0.3, s * (0.2 + sway * 0.43 + fire * 0.88), () => {
        for (let j = 0; j < 4; j++) rod(j % 2 ? foil : paper, [0, 0, 0], [s * (35 - 4 * j), 18 - j * 10, 2], 6, 1);
      });
    }
    box(0xe2bc86, 0, -5, 0, 54, 37, 23);
    box(paper, 0, -6, 11, 54, 34, 4);
    box(paper, -9, -7, -12, 23, 9, 1);
    box(red, 17, 4, -12, 9, 11, 1);
    for (let i = 0; i < 3; i++) box(steel, -9, -5 - i * 2, -13, 17 - i * 2, 1, 1);
    for (const s of sides) {
      stripe(0xa76242, [s * 26, 9, 14], [0, -9, 14], 1.4);
      stripe(0xc2865d, [s * 26, -21, 14], [0, -6, 14], 1);
      eye(s * 14, 0, 14, blink ? 1 : 4);
      orb(0x25394f, s * 14, -27, 0, 8, 6, 9);
    }
    lens(0, -9, 13, 7, red);
    part(0, 15 + load * 3, 0, 0, 0, -0.09, () => {
      drum(ink, 0, 1, 0, 19, 7);
      drum(blue, 0, 8, 0, 19, 10, 23);
      drum(0x334167, 0, 14, 0, 23, 3);
      orb(ink, 0, 0, 15, 19, 2, 13);
      orb(gold, 0, 7, 22, 4, 4, 2);
      port('main', [0, 7, 24]);
    });
    if (guard) box(gold, 0, 0, 27, 64, 2, 9);
  });
}
function clock({ port, t, load, fire, bob, guard }) {
  part(0, 48 + bob * 3, 0, 0, 0.15 * bob, (t + fire * 0.21) * tau, () => {
    ring(0x9d4723, 0, 0, 0, 26, 9, 18);
    ring(gold, 0, 0, 7, 24, 3, 18);
    arc(12, (a, b, i, ang) => {
      part(32 * a, 32 * b, 0, 0, 0, ang, () => {
        box(i === 0 ? paper : 0xeb7723, 0, 0, 0, 14 + 5 * load, 11, 14);
        box(gold, 3, 0, 7, 4, 8, 1);
        orb(ink, -3, 0, 9, 2);
        if (i % 3 === 0) box(steel, -13, 0, 0, 24, 6, 6);
      });
    });
    lens(0, 0, 4, 16, guard ? gold : ice);
    port('main', [0, 0, 7]);
  });
  for (const s of sides)
    part(s * 41, 49 + bob * 3, 0, 0, 0, -t * tau, () => {
      ring(foil, 0, 0, 0, 9, 3, 10);
      arc(7, (a, b, i, ang) => part(11 * a, 11 * b, 0, 0, 0, ang, () => box(foil, 0, 0, 0, 6, 4, 5)));
    });
}
function book({ port, id, t, bob, sway, load, guard, fire }) {
  const wiki = id === 'kevin-wiki',
    cover = wiki ? 0x45537b : 0x9c335b;
  part(0, 39 + 4 * bob + fire * 7, 0, 0.29 + 0.11 * load, 0.1 * sway, 0, () => {
    rod(gold, [0, -25, 0], [0, 25, 0], 4);
    for (const s of sides)
      part(0, 0, 0, 0, s * (0.44 - guard * 0.78 + load * 0.43), 0, () => {
        box(cover, 15 * s, 0, 0, 31, 52, 8);
        box(paper, 15 * s, 1, 4, 29, 47, 5);
        for (const j of sides) {
          box(gold, s * 16, 21 * j, -4, 24, 1, 1);
          box(gold, s * (16 + 11 * j), 0, -4, 1, 42, 1);
        }
        part(16 * s, 0, -5, 0, 0, Math.PI / 4, () => {
          box(gold, 0, 0, 0, 11, 11, 1);
          box(cover, 0, 0, -1, 8, 8, 1);
          box(wiki ? ice : paper, 0, 0, -2, 4, 4, 1);
        });
        for (let i = 0; i < 7; i++) box(steel, 16 * s, 10 - i * 4, 7, i % 3 ? 20 : 14, 1, 1);
        box(0x964539, s * 16, 17, 7, 21, 4, 1);
        if (!wiki) port('page', [s * 28, 23, 1]);
        for (const j of sides) box(gold, s * 28, 23 * j, 1, 6, 6, 9);
        if (wiki) box(red, s * 20, -23, 7, 4, 17, 1);
      });
    if (!wiki)
      for (let j = 0; j < 5; j++) {
        const a = (j / 5 + t) % 1;
        part(0, 1, 6, 0, (a - 0.5) * 2.7, 0, () => box(0xfff3d6, 13, 0, 0, 26, 46, 1));
      }
  });
  if (wiki) {
    const p = [0, 86 + 3 * bob, 1];
    arc(
      5,
      (a, b, i) => {
        const q = [a * (36 + fire * 11), 74 + 10 * b, b * 19];
        stripe(ice, p, q, 0.84);
        orb(i % 2 ? teal : blue, ...q, 5.5);
      },
      t * tau,
    );
    orb(flare, ...p, 7);
    port('main', p);
  } else
    part(-28, 72 + 3 * bob, 6, 0, 0, 0.42 + sway * 0.1, () => {
      rod(gold, [0, -21, 0], [0, 21, 0], 1);
      port('main', [0, 21, 0]);
      for (let j = 0; j < 7; j++) for (const s of sides) rod(foil, [0, j * 4 - 10, 0], [s * (10 - j), j * 4, 0], 3, 1);
    });
}
function pen({ port, rear, sway, t, bob, load, fire, guard, width = 0 }) {
  drum(ink, 0, 17, 0, 21, 25, 25, 8);
  drum(0x90304d, 0, 20, 0, 26, 12, 25, 8);
  drum(foil, 0, 32, 0, 21, 6, 16);
  drum(ink, 0, 36, 0, 16, 4);
  part(0, 64 + 4 * bob - guard * 12, 0, 0, 0.14 * sway, 0.3 - 0.36 * fire, () => {
    rod(gold, [0, -29, 0], [0, 6, 0], 1, 20 * (1 + width), 6);
    rod(paper, [0, 6, 0], [0, 18, 0], 20 * (1 + width), 12, 6);
    drum(0x892846, 0, 21, 0, 13, 9, 12);
    stripe(ink, [0, -23, -5], [0, 7, -19], 1);
    orb(gold, 0, 5, -18, 4);
    stripe(ink, [0, -23, 5], [0, 7, 19], 1);
    lens(0, 5, 17, 5, pink);
    port('main', [0, 5, rear ? -18 : 19]);
  });
  let p;
  for (let i = 0; i < 10; i++) {
    const u = i / 9,
      x = -44 + i * 10,
      y = 54 + 25 * sin(u * 5 + t * tau) + fire * 8;
    const q = [x, y, -6];
    if (p) stripe(0xe479a8, p, q, 1);
    if (i % 3 === 0) box(light, x, y, -6, 5 + load * 4, 5 + load * 4, 4);
    p = q;
  }
}

function laurels({ port, id, sway, t, bob, load, fire, guard, cheer, head = 0 }) {
  const trophy = id === 'podium';
  for (const [r, y, h, c] of [
    [26, 6, 10, ink],
    [22, 13, 5, gold],
    [18, 17, 4, coal],
    [10, 29, 24, gold],
  ])
    drum(c, 0, y, 0, r, h);
  part(0, 42, 0, head, 0, 0, () =>
    part(0, -42, 0, 0, 0, 0, () => {
      if (trophy) {
        drum(0xcb7629, 0, 45, 0, 9, 16, 24);
        drum(gold, 0, 61, 0, 24, 17, 28);
        drum(paper, 0, 70, 0, 28, 3);
        drum(0xb76c25, 0, 72, 0, 25, 2);
        for (const s of sides) ring(gold, s * 24, 54, 0, 12, 3);
        lens(0, 60, 24, 8, blue);
        port('main', [0, 72, 24]);
        arc(
          5,
          (a, b, i) =>
            orb(i % 2 ? light : flare, a * (28 + fire * 18), 82 + 3 * sway + cheer * 6, b * 16, 3 + load * 2),
          t * tau,
        );
      } else {
        drum(foil, 0, 44, 0, 13, 29, 19, 8);
        drum(ink, 0, 52, 0, 20, 12, 20, 8);
        for (const s of sides) eye(7 * s, 51, 18, 3, ice);
        arc(8, (a, b) => box(paper, 14 * a, 61, 14 * b, 8, 11, 8));
        part(0, 76 + bob * 4, 0, 0, 0, 0.19 * sway + 0.37 * fire, () => {
          stripe(gold, [-42, 0, 0], [42, 0, 0], 2);
          orb(flare, 0, 0, 0, 7);
          port('main', [0, 0, 0]);
          for (const s of sides) {
            for (const u of sides) stripe(foil, [40 * s, 0, 0], [40 * s + 12 * u, -22, 0], 1);
            drum(gold, 40 * s, -24, 0, 8, 5, 15);
            orb(s === 1 ? pink : blue, 40 * s, -16 + guard * 6, 0, 6);
            port('split', [40 * s, -16 + guard * 6, 0]);
          }
        });
      }
    }),
  );
}
function ariadne({ port, sway, bob, fire, load, blink, t }) {
  const y = 63 + 5 * bob;
  arc(
    8,
    (a, b, i) => {
      let q = [a * 17, y - 10, b * 17];
      for (let j = 0; j < 8; j++) {
        const r = 18 + j * 2 + fire * j * 1.8;
        const p = [a * r + sin(t * tau + j * 0.65 + i) * 8, y - 12 - j * 5 + load * j * 2, b * r];
        rod(i % 2 ? plum : 0xe986e3, q, p, 4 - j * 0.35, 3.8 - j * 0.4);
        if (j === 7) orb(ice, ...p, 2);
        q = p;
      }
    },
    sway * 0.18,
  );
  orb(0xaa72eb, 0, y, 0, 30, 25, 28, 20);
  drum(0x60429e, 0, y - 6, 0, 32, 7, 30);
  arc(14, (a, b, i) => orb(i % 2 ? pink : ice, 31 * a, y - 7, 31 * b, 3));
  for (const s of sides) eye(9 * s, y + 3, 26, blink ? 1 : 6);
  for (let j = -2; j <= 2; j++) rod(gold, [j * 6, y + 17, 4], [j * 7, y + 29 - Math.abs(j) * 2, 5], 5, 0.1, 6);
  orb(flare, 0, y + 29, 5, 3);
  port('main', [0, y + 29, 5]);
}
function globe({ port, bob, load, t, fire }) {
  part(0, 52 + bob * 4, 0, 0, 0, 0.32, () => {
    ring(gold, 0, 0, 0, 39, 2);
    port('main', [0, 39, 0]);
    for (const s of sides) orb(gold, 0, 39 * s, 0, 4);
    orb(0x2058c8, 0, 0, 0, 29, 29, 29, 20);
    for (let j = -4; j <= 4; j++) {
      const y = j * 5.9,
        r = Math.sqrt(30 ** 2 - y ** 2);
      arc(
        26,
        (a, b, i) => {
          const land = Math.sin(i * 0.9 + j * 0.6) + Math.sin(i * 0.4 - j) + Math.cos(i * 0.27 - j * 0.8) > 0.44;
          orb(land ? 0x89f2b7 : 0x689bff, r * a, y, r * b, land ? 2.6 : 1);
        },
        t * tau,
      );
    }
    arc(
      5,
      (a, b, i, ang) =>
        part(a * 48, 0, b * 48, 0, ang - 1.57, 0.1, () => {
          box(i % 2 ? paper : foil, 0, 0, 0, 13, 20 + load * 6, 2);
          if (i === 0 || i === 2) port('page', [0, 8, 0]);
          box(i % 2 ? 0x3569cd : 0xdd6845, 0, 4, 1, 10, 7, 1);
          for (let j = 0; j < 3; j++) box(ink, 0, -2 - j * 2, 1, 7, 1, 1);
        }),
      t * tau + fire,
    );
  });
}
function prism({ port, rear, step, id, sway, bob, t, guard, fire, load }) {
  const y = 48 + bob * 5;
  if (id === 'prototemplate') {
    orb(0x100c27, 0, y, 0, 28, 28, 28, 24);
    ring(0xff9681, 0, y, 0, 29, 2);
    port('main', [rear ? -28 : 28, y, 0]);
    for (let i = 0; i < 3; i++)
      part(0, y, 0, 1.31 - i * 0.05 + 0.27 * fire, 0, sway * 0.16, () => {
        ring([ice, plum, paper][i], 0, 0, 0, 33 + i * 8 + load * 5, 1.4, 30);
        arc(6, (a, b) => orb(light, a * 43, b * 43, 0, 1.8), t * tau + i);
      });
  } else if (id === 'sigil-ui') {
    for (const s of sides) {
      box(steel, s * 13, 13, 0, 13, 22, 12);
      box(ink, s * 13, 6 + max(0, s * step) * 9, 4 + s * step * 11, 19, 10, 20);
      part(s * (33 - guard * 17), 48 + bob * 3, 10 - step * s * 13 + fire * 18 + guard * 12, 0, 0, 0.2 * s, () => {
        box(ink, 0, 0, 0, 18, 26, 24);
        box(foil, 0, 0, 2, 16, 23, 23);
        lens(0, 0, 14, 7, s === 1 ? ice : flare);
        if (s === (rear ? -1 : 1)) port('main', [0, 0, 17], [0, 0, 0]);
      });
      for (const q of sides) box(q === s ? 0x727cfd : paper, s * 12, y + q * 12, 0, 21, 21, 27);
    }
    box(ink, 0, 81 + bob * 2, 0, 38, 19, 28, 0.85);
    for (const s of sides) eye(s * 7, 81 + bob * 2, 14, 4, ice);
    box(gold, 0, y, 14, 7, 7, 6);
    for (const s of sides) stripe(gold, [-s * 17, y + 18, -14], [s * 17, y - 16, -14], 2);
  } else if (id === 'ommc') {
    part(0, y, 0, 0.52, 0.3 + sway * 0.24 + load, 0.34, () => {
      box(red, 0, 0, 0, 47, 47, 47);
      for (const s of sides)
        for (const q of sides) {
          box(paper, 0, s * 23, q * 23, 49, 2, 2);
          box(paper, s * 23, 0, q * 23, 2, 49, 2);
          box(paper, s * 23, q * 23, 0, 2, 2, 49);
        }
      ring(paper, 0, 0, 24, 15, 1.4);
      port('main', [0, 23, -23]);
      for (const s of sides) stripe(paper, [0, 14, 24], [s * 12, -9, 24], 1.5);
      stripe(paper, [-12, -9, 24], [12, -9, 24], 1.5);
    });
    arc(4, (a, b) => orb(0xefd39d, a * 48, y + b * 40, b * 11, 5 + 3 * fire), t * tau);
  } else {
    part(0, y, 0, 0.19, sway * 0.35, t * tau, () => {
      drum(0x82efcd, 0, 12, 0, 24, 26, 1, 5);
      port('main', [0, 25, 0]);
      drum(0x967afa, 0, -12, 0, 1, 26, 24, 5);
    });
    arc(
      8,
      (a, b, i, angle) =>
        part(a * (40 - guard * 8), y + b * (35 + fire * 7), b * 16, 0, t * tau, angle, () => {
          box([pink, gold, teal, plum][i % 4], 0, 0, 0, 13, 19, 15, 0.8);
          box(foil, 0, 0, 0, 15, 3, 18);
        }),
      t * tau,
    );
  }
}
const towers = ['cannon', 'station', 'library', 'mortar', 'lab', 'arch', 'club'];
function tower({ port, id, sway, t, load, fire, bob, rails = 0, lid = 0, barrel = 0, turret = 0, head = 0 }) {
  const n = towers.indexOf(id.slice(3)),
    c = [gold, teal, blue, red, plum, pink, 0xeb7e22][n];
  for (let i = 0; i < 4; i++) {
    drum(i % 2 ? steel : coal, 0, 5 + i * 11, 0, 32 - i * 3, 11, 29 - i * 3, 8);
    drum(i === 2 ? c : foil, 0, 10 + i * 11, 0, 32 - i * 3, 2, 32 - i * 3, 8);
  }
  arc(8, (a, b, i, u) => {
    part(a * 24, 24, b * 24, 0, u, 0, () => {
      box(coal, 0, rails / 2, 0, 6, 34 + rails, 8);
      box(c, 3, rails / 2, 0, 2, 15 + load * 10 + rails, 4);
      box(foil, 0, 24 + rails, 0, 8, 12, 9);
    });
  });
  drum(ink, 0, 47, 0, 27, 4, 27, 8);
  part(0, 54 + lid, 0, head, 0.18 * sway + turret, 0, () => {
    if (n === 0 || n === 3) {
      orb(c, 0, 9, 0, 17, 17, 17);
      part(0, 12, 0, -(n === 3 ? 0.74 : 0.21) - load * 0.18 - barrel, 0, 0, () => {
        for (const [z, r, l, color] of [
          [6, 9, 27, steel],
          [25, 11, 9, ink],
          [30, 11, 3, gold],
          [34, 6, 2, coal],
        ])
          rod(color, [0, 0, z - fire * 7], [0, 0, z + l - fire * 7], r);
        port('main', [0, 0, 36 - fire * 7], [0, 0, 0]);
      });
    } else if (n === 4) {
      drum(steel, 0, 11, 0, 6, 32);
      for (let j = 0; j < 4; j++) drum(c, 0, j * 6, 0, 14, 3);
      orb(ice, 0, 31 + 2 * bob, 0, 10 + load * 4);
      port('main', [0, 31 + 2 * bob, 0]);
      arc(
        5,
        (a, b, i) => stripe(ice, [0, 30, 0], [a * (18 + fire * 9), 24 + sin(t * tau + i) * 8, b * 18], 1),
        t * tau,
      );
    } else {
      for (const s of sides) box(paper, s * 13, 12, 0, 8, 27, 25);
      box(c, 0, 24, 0, 39, 7, 33);
      drum(coal, 0, 33, 0, 24, 15, 2, 4);
      if (n === 1) lens(0, 14, 10, 10, gold);
      if (n === 2) for (let j = -2; j <= 2; j++) box(j % 2 ? c : paper, j * 4, 7, 0, 4, 18, 12);
      if (n === 5) ring(gold, 0, 10, 10, 10 + bob, 2);
      if (n === 6) orb(c, 0, 11, 10, 9);
      orb(flare, 0, 41, 0, 3);
      port('main', [0, 41, 0]);
    }
  });
}

// A sea otter under an upturned wooden boat. Forepaws lift the bell clear
// of the hull, so every echo starts at its lip even during a dive.
function otter({ port, step, bob, sway, guard, hit, cheer, load, fire, blink, tap = 0 }) {
  const fur = 0xa85a34, sand = 0xffcf8b, oak = 0x6a3432;
  part(0, 30 + 2 * bob - 6 * guard, 0, .12 * step, .08 * sway, .09 * hit, () => {
    rod(fur, [0, -5, -20], [9 * sway, -15 + 7 * step, -54], 11, 3);
    orb(fur, 0, 0, -3, 28, 23, 34);
    orb(sand, 0, -5, 13, 23, 17, 17);
    for (const s of sides) {
      orb(oak, s * 19, -21 + max(0, step * s * 9), -9 + s * step * 12, 10, 9, 16);
      orb(fur, s * 22, -11 + 14 * tap + 17 * cheer, 20 + 6 * fire, 9, 9, 15);
    }
    part(0, 18 + 5 * guard, -10, -.22 + .2 * load, 0, 0, () => {
      for (let j = 0; j < 4; j++) box(j % 2 ? oak : 0x9d4532, 0, j * 7, 0, 61 - 6 * j, 7, 58 - j * 3, .91);
      for (const x of [-18, 18]) box(0x342934, x, 13, 0, 4, 30, 57);
      box(gold, 0, 0, 0, 64, 3, 61);
    });
    part(0, 20 + 6 * fire - 6 * load, 23 - 6 * guard, -.21 * fire, .12 * sway, .18 * tap, () => {
      orb(fur, 0, 0, 0, 25, 21, 21);
      for (const s of sides) {
        orb(oak, s * 21, 10, -4, 6, 6, 5);
        orb(sand, s * 7, -6, 18, 11, 8, 6);
        eye(s * 13, 5, 16, blink ? 1 : 5);
        for (const j of [-1, 1]) stripe(ink, [s * 12, -6, 22], [s * 26, -7 + j * 4, 18]);
      }
      orb(ink, 0, 0, 23, 5, 3, 3);
      drum(red, 0, -15, -1, 21, 7);
    });
    part(0, -5 + tap * 10 + 6 * fire, 33, -.1 - tap * .4, 0, 0, () => {
      drum(gold, 0, 1, 0, 10, 11, 5);
      ring(flare, 0, -4, 0, 10, 2);
      orb(light, 0, -6, 0, 3);
      port('main', [0, -4, 9]);
    });
  });
}

// Twin wheels hinge apart as the chassis unfolds. Brake lights and the
// illuminated wheel hubs keep the silhouette legible from behind.
function roadster({ port, load, fire, guard, roll, bob, cheer, blink, fold = 0, spin = 0 }) {
  const copper = 0xe4541f;
  for (const s of sides) {
    const x = s * (26 + 8 * fold);
    part(x, 21, 6 * s * fold, tau * (roll + spin), 0, 0, () => {
      rod(ink, [-8, 0, 0], [8, 0, 0], 21);
      rod(copper, [-9, 0, 0], [9, 0, 0], 16);
      rod(ink, [-10, 0, 0], [10, 0, 0], 12);
      arc(5, (u, v) => stripe(flare, [10 * s, 0, 0], [10 * s, 12 * u, 12 * v], 1.6));
      orb(gold, 11 * s, 0, 0, 4);
    });
  }
  part(0, 32 + bob - 7 * guard - 4 * load, 0, .18 * fire, 0, 0, () => {
    box(ink, 0, 0, 0, 40, 26, 64, .7);
    for (const s of sides) {
      box(red, s * 10, 4, -32, 13, 4, 3);
      part(s * 15, 8, -8, -.48 + .54 * fold - .39 * cheer, .2 * s, s * (.2 + fold), () => {
        box(copper, 0, 5, 0, 13, 17, 56, .69);
        box(flare, 0, 14, 0, 4, 2, 50);
        rod(coal, [0, 6, -19], [0, 6, -36], 6);
        orb(flare, 0, 6, -36, 4, 4, 4 + 7 * fire);
      });
    }
    part(0, 24 + 13 * fold + 8 * cheer, 10, .16 * load, 0, 0, () => {
      box(copper, 0, 0, 0, 32, 24, 29, .76);
      box(ink, 0, 0, 6, 33, 12, 22);
      box(flare, 0, 1, 17, 27, blink ? 1 : 5, 2);
      box(gold, 0, 12, -4, 6, 5, 27);
    });
    lens(0, 0, 31, 10, flare);
    port('main', [0, 0, 36]);
  });
}

// The top corner of the lab mark breaks loose around a hot glass core.
function entropy({ port, bob, sway, t, load, fire, guard, cheer, blink, scatter = 0 }) {
  part(0, 49 + 4 * bob + 5 * cheer, 0, .12 * sway, .24 * sway, -.08, () => {
    orb(0xe54b19, 0, 0, 0, 24);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      if (!i && !j) continue;
      const lift = (i + j + 2) * (2 + sway + scatter * 3 - guard);
      part(i * (19 + lift), j * (19 + lift), 0, 0, .08 * lift, .03 * lift, () => {
        box(j < 0 ? gold : paper, 0, 0, 0, 17, 17, 32);
        box(ink, 0, 0, -16, 13, 13, 3);
        box(i > j ? flare : gold, 0, 0, -18, 6, 6, 2);
      });
    }
    arc(4, (u, v) => {
      const r = 38 + 6 * fire - 8 * load;
      orb(flare, r * u, 14 * v, r * v, 5);
    }, tau * t);
    orb(ink, 0, 1, 18, 19, 13, 8);
    for (const s of sides) eye(s * 8, 1, 25, blink ? 1 : 5, flare);
    orb(light, 0, -10, 24, 4);
    port('main', [0, -10, 26]);
  });
}

// A flying selection tool. The four resize handles stretch around the
// cursor independently of the wing stroke.
function inspector({ port, t, bob, load, fire, guard, blink, cheer, select = 0 }) {
  part(0, 48 + 4 * bob, 0, 0, 0, 0, () => {
    for (const s of sides) {
      part(16 * s, 5, -6, 0, .36 * s, s * (.37 + .49 * sin(tau * t) + .63 * cheer - .52 * guard), () => {
        for (let i = 0; i < 3; i++) {
          box(i === 1 ? ice : blue, (17 - 3 * i) * s, 7 - 8 * i, 0, 34 - i * 6, 6, 13, .86);
        }
      });
      const x = s * (24 + 10 * select), y = 23 + 9 * select;
      stripe(ice, [x, -y, 0], [x, y, 0], 1.4);
      stripe(ice, [-x, y * s, 0], [x, y * s, 0], 1.4);
      for (const j of sides) box(light, x, y * j, 0, 7, 7, 7);
    }
    orb(coal, 0, 0, 0, 22, 21, 21);
    orb(blue, 0, 0, -8, 20, 18, 16);
    lens(0, 0, -23, 12);
    for (const s of sides) eye(s * 8, 7, 17, blink ? 1 : 5, ice);
    part(0, -7, 22 - 6 * load + 6 * fire, -.19, 0, 0, () => {
      box(blue, 0, 0, 0, 13, 11, 19);
      rod(light, [0, 0, 7], [0, 0, 26], 12, 1, 4);
      port('main', [0, 0, 25]);
    });
  });
}
