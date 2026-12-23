import launches from './launches.json' with { type: 'json' };
import { fireAt, shotTime } from './motion.js';
import { repeatTime, view } from './melee.js';

const { min, max, sin, cos, PI, hypot } = Math;
const tau = 2 * PI;
const clamp = (n) => min(1, max(0, n));

// Project native sprite coordinates into the effects layer. The opposing
// sheet is a different camera AND mirrored by the field.
function point(box, dir, pixel) {
  const [x, y, angle] = pixel;
  return {
    x: box.x + box.width * (dir === 1 ? x / 160 : 1 - x / 160),
    y: box.y + (box.height * y) / 128,
    angle: angle == null ? undefined : dir === 1 ? angle : PI - angle,
  };
}

function contact(box, dir, sources, miss) {
  const { cy, edge } = launches[box.id][view(dir === 1 ? 'player' : 'rival', box.layout)];
  if (miss) {
    // Clear the opposite flank to the defender's dodge.
    const center = point(box, dir, [80, cy]);
    const from = sources[0];
    const vertical = Math.abs(from.y - center.y) > Math.abs(from.x - center.x);
    return {
      x: center.x + (vertical ? dir * box.width * 0.36 : 0),
      y: center.y - (vertical ? 0 : box.height * 0.45),
      nx: 0,
      ny: 0,
      gap: 0,
    };
  }
  // Find the face with the most clearance for the entire volley. A tall
  // attacker may be closer to the underside than the front of a low vehicle.
  let best;
  for (const [i, p] of edge.entries()) {
    const { x, y } = point(box, dir, p);
    const angle = (i * tau) / edge.length,
      nx = dir * cos(angle),
      ny = sin(angle);
    const gap = min(...sources.map((s) => (s.x - x) * nx + (s.y - y) * ny));
    if (!best || gap > best.gap) best = { x, y, nx, ny, gap };
  }
  if (!best) throw Error('Missing silhouette');
  return best;
}

// All times in action milliseconds. A seven-heart effect delivering two hits
// fires in two groups. The loaded joint holds until the last group is clear.
export function volley(a, b, side, recipe, hits = 1, miss = false) {
  const { path } = recipe;
  const dir = side === 'player' ? 1 : -1;
  const { ports } = launches[a.id][view(side, a.layout)];
  const sources = (ports['move:' + recipe.move] || ports[path] || ports.main).map((port) => point(a, dir, port));
  const impact = contact(b, -dir, sources, miss);
  const { nx, ny, gap } = impact;
  // Tall rigs can already overlap in portrait. Ease back into the wind-up,
  // translating the sprite and all its ports together before ignition.
  const draw = miss ? 0 : min(a.width * 0.135, max(0, a.width * 0.19 - gap));
  const brace = { x: nx * draw, y: ny * draw };
  for (const p of sources) {
    p.x += brace.x;
    p.y += brace.y;
  }
  return { ...trajectory(a.width, dir, recipe, hits, miss, sources, impact), brace };
}

// Card art and Arena sprites have different emitters but share the flight paths and hit clock.
export function trajectory(width, dir, recipe, hits, miss, sources, impact) {
  const { path, n } = recipe;
  const { nx, ny } = impact;
  const hold = repeatTime * (hits - 1);
  const first = fireAt * shotTime;
  const shell = recipe.icon === 'shell';
  const flight = shell
    ? 245
    : path === 'rain' || path === 'salvo' || path === 'page'
      ? 345
      : path === 'ballistic' || path === 'network'
        ? 248
        : 302;
  const arrivals = Array.from({ length: hits }, (_, i) => first + flight + i * repeatTime);
  const count = shell || ['pulse', 'network', 'click', 'scan', 'scope'].includes(path) ? hits : max(hits, n);
  const shots = Array.from({ length: count }, (_, i) => {
    const from = sources[i % sources.length];
    const group = Math.floor((i * hits) / count);
    const start = Math.ceil((group * count) / hits);
    const size = Math.ceil(((group + 1) * count) / hits) - start;
    const launch = first + group * repeatTime + ((i - start) * 36) / max(1, size - 1);
    const dx = impact.x - from.x,
      dy = impact.y - from.y;
    const distance = hypot(dx, dy);
    const depth = -dx * nx - dy * ny;
    const unit = min(width / 255, distance / 172, 1.5);
    const angle = from.angle ?? Math.atan2(dy, dx);
    // Preserve the actual bore tangent even on a tall, narrow stage.
    const reach = min(distance, width * 0.58);
    // Keep the round on the barrel axis until its trailing edge clears the
    // rim. Match both position and velocity where the turn starts.
    const straight = shell ? 0.2 : 0;
    const tx = cos(angle) * reach - dx,
      ty = sin(angle) * reach - dy;
    const m = i - (count - 1) / 2,
      phase = (tau * i) / count;
    const columns = Math.ceil(Math.sqrt(count));
    const vertical = Math.abs(dy) > Math.abs(dx);
    function at(t) {
      if (t <= 0) return from;
      if (t >= 1) return impact;
      const bend = max(0, (t - straight) / (1 - straight));
      const tail = (t + 2 * straight * bend) * (1 - bend) ** 2;
      // Fade the spread and its derivative to zero at both ends. Every
      // prop shares its emitter at release and the same edge at contact.
      const spread = (4 * bend * (1 - bend)) ** 2 * unit;
      let x = 0,
        y = 0;
      switch (path) {
        case 'salvo':
        case 'ballistic':
        case 'rain':
        case 'page': {
          const arc = shell
            ? m * 5
            : path === 'rain'
              ? 103 + (i % 4) * 13
              : path === 'page'
                ? 74 + m * 15
                : path === 'salvo'
                  ? 39 + (i * 84) / count
                  : m * 29;
          if (vertical) x = dir * arc * 0.66;
          else y = -arc;
          if (path === 'rain' || path === 'page') {
            x += dir * m * 16;
            y -= 14 * sin(i * 1.7);
          }
          break;
        }
        case 'type':
          x = -dir * m * 27;
          y = 10 * sin(i + t * 9);
          break;
        case 'grid':
          x = ((i % columns) - (columns - 1) / 2) * 32;
          y = (Math.floor(i / columns) - (columns - 1) / 2) * 31;
          break;
        case 'sort':
          x = dir * m * 20;
          y = m * 32;
          break;
        case 'split':
          y = m * 114;
          break;
        case 'braid':
          y = sin(tau * t * 1.5 + phase) * 46;
          break;
        case 'curve':
          y = sin(tau * t) * 60;
          break;
        case 'orbit':
        case 'vortex':
        case 'rainbow':
        case 'rewind': {
          const spin = phase + (path === 'rewind' ? -1 : 1) * t * tau;
          const radius = recipe.icon === 'wordmark' ? 96 - i * 7 : path === 'vortex' ? 92 - 65 * t : 52;
          x = radius * cos(spin);
          y = radius * sin(spin) * (recipe.icon === 'poster' ? 0.52 : 1);
          break;
        }
      }
      x = from.x + dx * t + tx * tail + spread * x;
      y = from.y + dy * t + ty * tail + spread * y;
      // Wide fans and spirals must not slip through the silhouette early.
      // Keep their sideways spread and close the last gap on the hit frame.
      if (!miss && depth > 0) {
        const outside = (x - impact.x) * nx + (y - impact.y) * ny;
        const lift = max(0, (1 - t) * depth * 0.64 - outside);
        x += nx * lift;
        y += ny * lift;
      }
      return { x, y };
    }
    return { i, group, launch, arrival: arrivals[group], from, at, m, straight, reach };
  });
  return { shots, arrivals, first, sources, impact, hold, duration: shotTime + hold };
}

// Clamp crossings to the event frame, including under dropped frames and at
// replay speeds. Never draw a lead projectile before its release.
export function progress(shot, ms) {
  return clamp((ms - shot.launch) / (shot.arrival - shot.launch));
}

// Sample the contact frame even when a dropped frame skips over it. The caller
// paints first and then delivers the hit in the same animation frame.
export function flightFrame(flight, previous, now) {
  const { arrivals, shots = [] } = flight;
  for (let i = arrivals.length - 1; i >= 0; i--) {
    const at = arrivals[i];
    if (previous < at && now >= at) return { ms: at, hit: i };
  }
  for (const { launch } of shots) {
    if (previous < launch && now >= launch) return { ms: launch };
  }
  return { ms: now };
}
