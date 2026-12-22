// Body plan determines both the baked gait and the route over the floor.
export const gaits = {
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
export const travelRows = 3;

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

// Feet follow one of two bowed lanes. Wings, steps and jumps lift the body
// above the moving ground shadow, keeping the two fighters apart as they pass.
export function crossing({ lead, bench, height, arriving, gait, other, side }) {
  const drive = gait === 'drive';
  const turns = !arriving && !drive && gait !== 'down';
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
    poses = [];
  const cycles = gait === 'scuttle' || gait === 'run' ? 2 : 1;
  const start = arriving ? 0.18 : turns ? 0.145 : 0.035;
  const end = arriving ? 0.96 : turns ? 0.82 : 0.86;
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
      (arriving ? 1 : -1) *
      (side === 'player' ? 1 : -1) *
      (air(gait) ? 8 * Math.cos(Math.PI * u) : drive ? 0 : gait === 'down' ? 0 : 4) *
      arc;
    const translate = (h) =>
      `translate3d(${(x - lead.width / 2).toFixed(2)}px,${(y - lead.width * 0.7 - h).toFixed(2)}px,0)`;
    focus.push({ offset, x, y: y - width * 0.3 - (air(gait) ? lift : 0) });
    body.push({
      offset,
      transform: `${translate(lift)} scale(${scale}) rotate(${tilt}deg) scaleX(${side === 'player' ? 1 : -1})`,
    });
    ground.push({
      offset,
      transform: `${translate(0)} scale(${scale * (1 - lift / width)})`,
      opacity: 1 - (lift / width) * 2,
    });
    let cell = (arriving ? 0 : stride) + (Math.round(u * cycles * stride) % stride);
    if (turns && (offset < start || offset > end)) {
      const f = clamp(offset < start ? offset / start : (1 - offset) / (1 - end));
      cell = stride * 2 + Math.round(ease(f) * (stride - 1));
    }
    if (poses.at(-1)?.cell !== cell) poses.push({ offset, cell });
  }
  return { body, ground, poses, high, focus };
}
