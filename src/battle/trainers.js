import { watch } from './gaze.js';

// The launch cel contains the orb at the fingertips. Its crossfade ends
// on release, and the empty-handed follow-through begins immediately.
export const windup = 350;
export const throwTime = 1000;
export const cheerTime = 1540;

// Trainer sheets are eight cels wide. Twelve poses face the camera and four
// face the field, then each side has a row for its stance (scripts/arena/people.js).
// Each cue is [time, cell]. A player turning to the camera still looks right.
export function gesture(rear, name, hold = 0) {
  const idle = rear ? 12 : 0,
    brace = rear ? 14 : 7;
  switch (name) {
    case 'throw':
      return [
        [0, idle],
        [0.085, rear ? 14 : 5],
        [(windup - 45) / throwTime, rear ? 15 : 6],
        [windup / throwTime, rear ? 13 : 4],
        [0.76, idle],
      ];
    case 'hurt':
      return [
        [0, idle],
        [15 / (430 + hold), brace],
        [(230 + hold) / (430 + hold), idle],
      ];
    case 'out':
      return [
        [0, idle],
        [0.025, brace],
        [0.32, 11],
        [0.7, 1],
        [0.9, idle],
      ];
    case 'crit':
      return [
        [0, rear ? 13 : 4],
        [0.045, rear ? 14 : 10],
        [0.19, 8],
        [0.61, 10],
        [0.84, idle],
      ];
    case 'win':
      return [
        [0, idle],
        [0.06, 1],
        [0.16, 10],
        [0.255, 8],
        [0.52, 10],
        [0.625, 8],
      ];
    case 'lose':
      return [
        [0, idle],
        [0.07, 7],
        [0.27, 11],
        [0.49, 9],
      ];
    case 'draw':
      return [
        [0, idle],
        [0.15, 1],
        [0.4, 11],
      ];
    default:
      return (
        rear ? [12, 14, 15, 13, 12] : name === 'enter' || name === 'cast' ? [0, 5, 6, 4, 0] : [0, 10, 11, 1, 0]
      ).map((cell, i) => [[0, 0.1, 0.235, 0.405, 0.655][i], cell]);
  }
}

// Offsets, horizontal/vertical travel in percent of the cel, lean, compression.
// Both feet leave the ground on the upswing, then absorb the landing.
const motion = {
  throw: [
    [0.12, -2, 0, -3, 0.98],
    [0.26, -4, 0, -7, 0.93],
    [windup / throwTime, 0, 0, 0, 1],
    [0.44, 4, 0, 7, 0.99],
    [0.68, 1, 0, 2, 1.01],
  ],
  hurt: [
    [0.12, -4, 0, -9, 0.91],
    [0.34, -2, 0, -5, 1.02],
    [0.66, 1, 0, 2, 0.98],
  ],
  out: [
    [0.1, -5, 0, -10, 0.95],
    [0.28, -3, 0, -3, 1],
    [0.51, 2, 0, 6, 0.89],
    [0.69, 1, 0, 4, 0.95],
    [0.88, 0, 0, 1, 0.95],
  ],
  crit: [
    [0.11, 0, 0, 5, 0.9],
    [0.33, 2, -10, -5, 1.06],
    [0.54, 2, 0, -2, 0.94],
    [0.72, 0, 0, 2, 1.02],
  ],
  win: [
    [0.16, 0, 0, 4, 0.91],
    [0.33, 3, -16, -5, 1.03],
    [0.46, 4, 0, 1, 0.91],
    [0.55, 4, 0, 3, 1],
    [0.66, 2, -7, -4, 1.04],
    [0.77, 0, 0, 0, 0.96],
    [0.88, 0, 0, -1, 1.02],
  ],
  lose: [
    [0.12, -4, 0, -8, 0.97],
    [0.28, -2, 0, -1, 1],
    [0.44, 0, 0, 6, 0.94],
    [0.55, 0, 0, 5, 0.88],
    [0.64, 0, 0, 3, 0.99],
    [0.82, 0, 0, 2, 0.96],
  ],
  draw: [[0.36, 0, 0, 2, 0.96]],
  command: [
    [0.19, 0, 0, -3, 0.972],
    [0.36, 0, 0, 4, 1],
    [0.86, 0, 0, 0, 1],
  ],
};

function cel(cell, rear) {
  const turn = rear && cell < 12;
  const column = cell % 8;
  return {
    top: -100 * Math.floor(cell / 8) + '%',
    left: -100 * (turn ? 7 - column : column) + '%',
    scale: turn ? '-1 1' : '1 1',
  };
}

export function coach(el, rear, name, duration, animate, hold = 0, tracking) {
  if (!el) return;
  // Crossfade the two clipped images only while a limb is moving. Change
  // the hidden image in a single step, never scrolling through adjacent cels.
  /** @type {Keyframe[][]} */
  const keys = [[], []];
  let previous;
  for (const [i, [start, cell]] of gesture(rear, name, hold).entries()) {
    const end = start + (i ? Math.min(0.08, 45 / duration) : 0);
    const here = keys[i % 2],
      other = keys[1 - (i % 2)];
    const frame = { ...cel(cell, rear), cell };
    if (i) {
      other.push(
        { ...previous, offset: start, opacity: 1 },
        { ...previous, offset: end, opacity: 0, easing: 'step-end' },
      );
      here.push({ ...frame, offset: start, opacity: 0 });
    } else {
      other.push({ ...frame, offset: 0, opacity: 0, easing: 'step-end' });
    }
    here.push({ ...frame, offset: end, opacity: 1 });
    previous = frame;
  }
  for (const [i, frames] of keys.entries()) {
    frames.push({ ...frames.at(-1), offset: 1 });
    animate(el.firstElementChild.children[i], frames.map(({ cell: _cell, ...key }) => key), duration, 'linear');
  }
  if (tracking && el.dataset.gaze) watch(el, rear, duration, animate, keys, tracking);
  else if (el.querySelector('.tracking')) {
    // Let a crit interrupt the command, then resume following the return leg.
    for (const [node, opacity] of [[el.firstElementChild, 1], [el.querySelector('.tracking'), 0]])
      animate(node, [{ opacity }, { opacity }], duration, 'linear');
  }
  const dir = rear ? 1 : -1;
  const moves = motion[name] || motion.command;
  animate(
    el,
    [
      { offset: 0, transform: 'none', easing: 'ease-out' },
      ...moves.map(([offset, x, y, r, s]) => ({
        offset,
        transform: `translate(${x * dir}%,${y}%) rotate(${r * dir}deg) scaleY(${s})`,
        easing: 'ease-in-out',
      })),
      { offset: 1, transform: 'none' },
    ],
    duration,
    'linear',
  );

  const cue = el.querySelector('i');
  if (!cue || !['out', 'crit', 'win', 'hurt'].includes(name)) return;
  cue.className = name;
  animate(
    cue,
    [
      { opacity: 0, transform: 'translateY(25%) scale(.4)' },
      { opacity: 1, transform: 'translateY(-18%) scale(1.15)', offset: 0.18 },
      { opacity: 1, transform: 'scale(1)', offset: 0.56 },
      { opacity: 0, transform: 'translateY(-38%) scale(.8)' },
    ],
    duration * 0.81,
    'linear',
  );
}

export function respond(side, name, animate, hold = 0) {
  const trainer = document.querySelector(`.side[data-side="${side}"] .trainer`);
  if (!trainer?.firstElementChild) return;
  // Let each following hit jolt the shoulders without replaying the
  // gesture or flashing the surprise mark a second time.
  if (name === 'stagger') {
    const dir = side === 'player' ? -1 : 1;
    animate(
      trainer.firstElementChild,
      [
        { transform: 'none' },
        { offset: 0.31, transform: `translateX(${dir * 4}%) rotate(${dir * 4}deg)` },
        { transform: 'none' },
      ],
      135,
      'ease-out',
    );
    return;
  }
  coach(
    trainer,
    side === 'player',
    name,
    { hurt: 430 + hold, out: 710, crit: 550, win: cheerTime, lose: 1480, draw: 1020 }[name],
    animate,
    hold,
  );
}
