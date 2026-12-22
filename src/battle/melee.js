import contacts from './contacts.json' with { type: 'json' };
import { cells, path, span, toNeutral } from './motion.js';
import { stride, gaitOf } from './travel.js';

// All times are on the same clock as the step, contact flash and HP update.
export const contactTime = 560;
export const repeatTime = 155;
const returnTime = 785;
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => n * n * (3 - 2 * n);
// The bake measures each of a fighter's four views.
export const view = (side, layout) => (layout === 'tall' ? side + '-tall' : side);

// Measure from the planted foot, not the transparent edge of a sprite cell.
// Reach is the forward edge of the release pose. The other anchor is the
// defender's torso at rest. Rival frames are mirrored on the field.
export function approach(a, b, dir, box, recipe, hits = 1) {
  const gait = gaitOf(a.id);
  const flying = gait === 'fly' || gait === 'float';
  const leap = gait === 'bound' || recipe.path === 'slam';
  const strides = gait === 'scuttle' || gait === 'run' ? 2 : 1;
  const [, , ax, ay] = contacts[a.id][view(dir === 1 ? 'player' : 'rival', a.layout)];
  const [bx, by] = contacts[b.id][view(dir === 1 ? 'rival' : 'player', b.layout)];
  const impact = { x: b.x - (dir * (bx - 80) * b.width) / 160, y: b.y - ((112 - by) * b.width) / 160 };
  const narrow = Math.abs(b.x - a.x) < Math.abs(b.y - a.y);
  // Approach from an open flank on upright phones. Keep the sprite within
  // the floor even when a broad vehicle meets another broad fighter.
  const width = Math.min(
    b.width * 0.92,
    a.width * 1.12,
    ((dir === 1 ? impact.x : box.width - impact.x) * 160) / (ax + 4),
  );
  const dx = impact.x - (dir * (ax - 80) * width) / 160 - a.x;
  const dy = impact.y + ((112 - ay) * width) / 160 - a.y;
  const extra = (hits - 1) * repeatTime;
  const duration = contactTime + extra + returnTime;
  const arrivals = Array.from({ length: hits }, (_, i) => contactTime + i * repeatTime);
  const last = contactTime + extra;
  const approachEnd = 375;
  const back = last + 320;
  const home = duration - 120;
  const reach = width * (narrow ? 0.095 : 0.1);
  const arcHeight = width * (flying ? 0.19 : leap ? 0.135 : 0);
  const poses = [];
  // Travel frames use the same advancing, reversed and turning rows as a switch.
  const gaitFrames = (from, to, row) => {
    const count = stride * strides;
    for (let step = 0; step <= count; step++)
      poses.push([from + ((to - from) * step) / count, row * stride + (step % stride), true]);
  };
  gaitFrames(80, approachEnd, 0);
  poses.push(...span(path(...cells.draw), approachEnd + 8, contactTime - 92));
  for (let i = 0; i < hits; i++) {
    const at = contactTime + i * repeatTime;
    if (i) poses.push(...span(path(cells.release[1], cells.release[0]), at - 107, at - 77));
    poses.push(...span(path(...cells.release), at - 66, at));
  }
  poses.push(...span([...path(...cells.recover), 0], last + 55, last + 192));
  const turn = path(2 * stride, 3 * stride - 1);
  if (gait !== 'drive') poses.push(...span(turn, last + 195, back - 1).map((step) => [...step, true]));
  gaitFrames(back, home, 1);
  if (gait !== 'drive') poses.push(...span(turn.reverse(), home + 1, duration).map((step) => [...step, true]));
  poses.push([duration, 0]);
  const ground = [],
    body = [];
  function sample(ms) {
    if (ms <= 0 || ms >= home) return { x: 0, y: 0, scale: 1, lift: 0, tilt: 0 };
    const t = ms < back ? clamp((ms - 65) / (approachEnd - 65)) : 1 - clamp((ms - back) / (home - back));
    const u = smooth(t);
    const arc = t === 1 ? 0 : Math.sin(t * Math.PI);
    const returning = ms >= back;
    const wind = returning ? 0 : smooth(clamp(ms / 65)) * (1 - u);
    const hit =
      ms < contactTime
        ? smooth(clamp((ms - contactTime + 110) / 110))
        : ms < last
          ? 1 - 0.55 * Math.sin(Math.PI * clamp((((ms - contactTime) % repeatTime) - 35) / (repeatTime - 35))) ** 2
          : 1 - smooth(clamp((ms - last - 52) / 142));
    const x =
      (dx - dir * reach) * u + dir * (reach * hit - arc * width * (narrow ? 0.04 : 0.022) - wind * a.width * 0.044);
    const y = dy * u;
    const scale = 1 + (width / a.width - 1) * u;
    const step =
      t < 1 && (gait === 'scuttle' || gait === 'run') ? Math.abs(Math.sin(2 * Math.PI * strides * t)) * width * 0.032 : 0;
    const lift = arc * arcHeight + step + (u - hit) * width * (leap ? 0.125 : flying ? 0.055 : 0);
    const tilt = (returning ? -1 : 1) * arc * (flying ? 10 : 5) - wind * 5 - (u - hit) * (leap ? 9 : 4);
    return { x, y, scale, lift, tilt };
  }
  // Preserve the precise contact frame even at 2× or for multi-hit attacks.
  const instants = new Set([0, duration, approachEnd, back, home]);
  for (let i = 0; i < duration; i += 20) instants.add(i);
  for (let i = 0; i < hits; i++) {
    instants.add(contactTime + i * repeatTime);
    instants.add(contactTime + i * repeatTime + 35);
  }
  for (const ms of [...instants].sort((x, y) => x - y)) {
    const { x, y, scale, lift, tilt } = sample(ms);
    const offset = ms / duration;
    ground.push({ offset, transform: `translate3d(${x}px,${y}px,0) scale(${scale})` });
    body.push({ offset, transform: `translateY(${-lift / scale}px) rotate(${tilt}deg)` });
  }
  return { ground, body, poses, impact, dir, duration, hits, arrivals, back, home, sample };
}

export function meleeSteps(plan, from, loaded) {
  return [...span(toNeutral(from), 0, 78), ...plan.poses].map(([ms, cell, travel]) =>
    travel && !loaded ? [ms / plan.duration, (cell % stride) * 2] : [ms / plan.duration, cell, travel],
  );
}
