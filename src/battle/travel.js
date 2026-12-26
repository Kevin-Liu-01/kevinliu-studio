import { bearing, elevation, facing } from './facing.js';

// Body plan determines both the baked gait and the route over the floor.
export const gaits = {
  ashsong: 'bound',
  emberfold: 'drive',
  entropic: 'float',
  fieldwork: 'fly',
  redline: 'scuttle',
  shirushi: 'bound',
  aurematica: 'fly',
  'lootbox-simulator': 'float',
  hackprinceton: 'run',
  'agent-pets': 'run',
  powerlifting: 'run',
  'sigil-ui': 'run',
  'agent-machines': 'scuttle',
  'local-search': 'scuttle',
  'dedalus-terminal': 'scuttle',
  turboslide: 'scuttle',
  relay: 'scuttle',
  'claude-of-tanks': 'drive',
  'sandbox-arena': 'drive',
  loop: 'roll',
  'princeton-td': 'bound',
  elo: 'bound',
  podium: 'bound',
  katagami: 'bound',
  'bday-land': 'float',
  jarhead: 'fly',
  mailroom: 'fly',
  cotfly: 'fly',
  ariadne: 'fly',
  'kevin-wiki': 'float',
  sevenfold: 'float',
  ommc: 'float',
  atlas: 'float',
  glyphfield: 'float',
  prototemplate: 'float',
};
export const gaitOf = (id) => gaits[id.startsWith('td-') ? 'princeton-td' : id];
export const stride = 8;
// Each heading shares the same stride phase. One extra row holds the
// exact resting poses for a seamless handoff to each layout's idle sheet.
export const directions = 24;
export const travelRows = directions + 1;
export const restingViews = Object.keys(bearing).flatMap((layout) =>
  ['player', 'rival'].map((side) => ({ side, layout })),
);
export const readyCell = (side, layout = 'wide') =>
  directions * stride + restingViews.findIndex((v) => v.side === side && v.layout === layout);

// Preserve the teammate who stayed behind and fill only the vacated position.
export function reserveOrder(count, active, previous) {
  const slots = Array.from({ length: count }, (_, i) => i).filter((i) => i !== active);
  if (previous.length !== slots.length) return slots;
  const next = slots.filter((i) => !previous.includes(i));
  return previous.map((i) => (slots.includes(i) ? i : next.shift()));
}

const clamp = (n) => Math.max(0, Math.min(1, n));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const air = (gait) => gait === 'fly' || gait === 'float';

const tau = 2 * Math.PI;
const turn = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

// Sample the ground track once when planning the action. Undo the camera's
// foreshortening and the rival's mirror before choosing a rig heading.
// Progress clocks the feet independently, so cornering never resets a stride.
export function travelPoses(track, { id, side, layout = 'wide', cycles }) {
  const home = facing(id, side, layout);
  const rest = readyCell(side, layout);
  const depth = Math.sin(elevation(layout));
  const sign = side === 'player' ? 1 : -1;
  const first = track.findIndex((p) => p.progress > 0) - 1;
  const last = track.findIndex((p) => p.progress >= 1);
  const poses = [];
  let yaw = home;
  const rowAt = (angle) => (Math.round((angle / tau) * directions) + directions) % directions;
  const phase = (progress) => Math.round(progress * cycles * stride) % stride;
  let previous = rowAt(home);
  for (let i = 0; i < track.length; i++) {
    const { offset, progress } = track[i];
    // Look a little ahead through bends, including while pivoting in place.
    const j = Math.min(last, Math.max(first, i));
    const a = track[Math.max(first, j - 2)];
    const b = track[Math.min(last, j + 2)];
    if (a.x !== b.x || a.y !== b.y) {
      yaw = Math.atan2((b.y - a.y) / depth, (b.x - a.x) * sign);
    }
    const enter = clamp(i / (first + 2));
    const leave = clamp((track.length - 1 - i) / (track.length + 1 - last));
    const angle = yaw + turn(home - yaw) * (1 - ease(Math.min(enter, leave)));
    const row = rowAt(turn(angle));
    // Fill any headings crossed between samples without increasing the
    // number of transforms for the body, shadow or camera.
    const half = directions / 2;
    const delta = ((row - previous + directions + half) % directions) - half;
    for (let k = 1; k < Math.abs(delta); k++) {
      const prev = track[i - 1];
      const via = (previous + Math.sign(delta) * k + directions) % directions;
      poses.push({
        offset: mix(prev.offset, offset, k / Math.abs(delta)),
        cell: via * stride + phase(prev.progress),
      });
    }
    previous = row;
    const cell = i === 0 || i === track.length - 1 ? rest : row * stride + phase(progress);
    if (poses.at(-1)?.cell !== cell) poses.push({ offset, cell });
  }
  return poses;
}

// Feet follow one of two bowed lanes. Wings, steps and jumps lift the body
// above the moving ground shadow, keeping the two fighters apart as they pass.
export function crossing({ lead, bench, height, arriving, gait, other, side, id = '', layout = 'wide' }) {
  const drive = gait === 'drive';
  const [a, b] = arriving ? [bench, lead] : [lead, bench];
  const high = air(gait) !== air(other) ? air(gait) : arriving === (side === 'player');
  const bend = Math.min(lead.width * 0.19, height * 0.125);
  // On narrow fields the second reserve is almost directly below/above
  // the lead. Open those passing lanes sideways instead of along the route.
  const slope = Math.min(1, Math.abs(lead.y - bench.y) / Math.max(1, Math.abs(lead.x - bench.x)));
  const steer = (side === 'player' ? 1 : -1) * (high ? -1 : 1) * slope ** 2 * Math.min(lead.width * 0.28, height * 0.135);
  const body = [],
    ground = [],
    focus = [],
    track = [];
  const cycles = gait === 'scuttle' || gait === 'run' ? 2 : 1;
  const start = arriving ? 0.18 : gait === 'down' ? 0.035 : 0.15;
  const end = arriving ? 0.88 : gait === 'down' ? 0.86 : 0.82;
  for (let tick = 0; tick <= 48; tick++) {
    const offset = tick / 48;
    const t = clamp((offset - start) / (end - start));
    const u = ease(t);
    const arc = u === 1 ? 0 : Math.sin(Math.PI * u);
    const beat = u === 1 ? 0 : Math.sin(Math.PI * cycles * 2 * u);
    const x = mix(a.x, b.x, u) + arc * steer;
    const dy = (high ? -1 : 1) * arc * bend * (air(gait) ? 0.46 : 0.78) * (1 - slope ** 2 * 0.55);
    const y = mix(a.y, b.y, u) + Math.max(-a.y * 0.19, Math.min(dy, (height - Math.max(a.y, b.y)) * 0.7));
    const width = mix(a.width, b.width, u);
    const scale = width / lead.width;
    const lift = air(gait)
      ? arc * Math.min(height * 0.135, width * (gait === 'fly' ? 0.28 : 0.18))
      : gait === 'bound' && u !== 1
        ? Math.abs(Math.sin(Math.PI * 2 * u)) * width * 0.13
        : gait === 'run' || gait === 'scuttle'
          ? Math.abs(beat) * width * (gait === 'run' ? 0.049 : 0.022)
          : 0;
    const tilt =
      Math.sign(b.x - a.x) *
      (air(gait) ? 8 * Math.cos(Math.PI * u) : drive ? 0 : gait === 'down' ? 0 : 4) *
      arc;
    const translate = (h) =>
      `translate3d(${(x - lead.width / 2).toFixed(2)}px,${(y - lead.width * 0.7 - h).toFixed(2)}px,0)`;
    focus.push({ offset, x, y: y - width * 0.3 - (air(gait) ? lift : 0), floor: y, gazeY: y - width * 0.3 - lift });
    body.push({
      offset,
      transform: `${translate(lift)} scale(${scale}) rotate(${tilt}deg) scaleX(${side === 'player' ? 1 : -1})`,
    });
    ground.push({
      offset,
      transform: `${translate(0)} scale(${scale * (1 - lift / width)})`,
      opacity: 1 - (lift / width) * 2,
    });
    track.push({ offset, x, y, progress: u });
  }
  const poses = gait === 'down' ? [] : travelPoses(track, { id, layout, side, cycles });
  return { body, ground, poses, high, focus };
}
