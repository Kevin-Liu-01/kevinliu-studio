import contacts from './contacts.json' with { type: 'json' };
import { cells, path, span, toNeutral } from './motion.js';
import { stride, directions, gaitOf, travelPoses } from './travel.js';
import { view } from './facing.js';
export { view };

// All times are on the same clock as the step, contact flash and HP update.
export const contactTime = 560;
// Leave room to recoil and wind up even at 2×. A seven-shot preview
// still completes its final reaction before the next loop.
export const repeatTime = 190;
const returnTime = 785;
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => n * n * (3 - 2 * n);

// Measure from the planted foot, not the transparent edge of a sprite cell.
// Reach is the forward edge of the release pose. The other anchor is the
// defender's torso at rest. Rival frames are mirrored on the field.
export function approach(a, b, dir, box, recipe, hits = 1) {
  const gait = gaitOf(a.id);
  const flying = gait === 'fly' || gait === 'float';
  const leap = gait === 'bound' || recipe.path === 'slam';
  const strides = gait === 'scuttle' || gait === 'run' ? 2 : 1;
  const [, , x, y, strikes] = contacts[a.id][view(dir === 1 ? 'player' : 'rival', a.layout)];
  const [ax, ay] = strikes[recipe.move] || [x, y];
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
  const start = 96;
  const approachEnd = 330;
  const back = last + 340;
  const home = duration - 150;
  const reach = width * (narrow ? 0.095 : 0.1);
  const arcHeight = width * (flying ? 0.19 : leap ? 0.135 : 0);
  const poses = [];
  // Keep release and recovery on the combat sheet. Each leg turns from
  // and back to its neutral pose during the stationary ends of the track.
  const gaitFrames = (from, to, depart, arrive) => {
    const count = Math.ceil((to - from) / 12);
    const track = Array.from({ length: count + 1 }, (_, i) => {
      const offset = from + ((to - from) * i) / count;
      const ms = Math.max(depart, Math.min(offset, arrive));
      const { x, y } = sample(ms);
      return { offset, x, y, progress: smooth((ms - depart) / (arrive - depart)) };
    });
    const options = { id: a.id, side: dir === 1 ? 'player' : 'rival', layout: a.layout, cycles: strides };
    for (const { offset, cell } of travelPoses(track, options)) poses.push([offset, cell, true]);
  };
  gaitFrames(48, 382, start, approachEnd);
  poses.push(...span(path(...cells.draw), 383, contactTime - 92));
  for (let i = 0; i < hits; i++) {
    const at = contactTime + i * repeatTime;
    if (i) poses.push(...span(path(cells.release[1] - 1, cells.draw[1]), at - repeatTime + 38, at - 88));
    poses.push(...span(path(...cells.release), at - 66, at));
  }
  poses.push(...span([...path(...cells.recover), 0], last + 55, last + 192));
  gaitFrames(last + 193, duration - 1, back, home);
  poses.push([duration, 0]);
  const ground = [],
    body = [];
  function sample(ms) {
    if (ms <= 0 || ms >= home) return { x: 0, y: 0, scale: 1, lift: 0, tilt: 0 };
    const returning = ms >= back;
    const t = returning ? 1 - clamp((ms - back) / (home - back)) : clamp((ms - start) / (approachEnd - start));
    const u = smooth(t);
    const arc = u === 1 ? 0 : Math.sin(u * Math.PI);
    const wind = returning ? 0 : smooth(clamp(ms / start)) * (1 - u);
    const hit =
      ms < contactTime
        ? smooth(clamp((ms - contactTime + 110) / 110))
        : ms < last
          ? 1 - 0.8 * Math.sin(Math.PI * clamp((((ms - contactTime) % repeatTime) - 20) / (repeatTime - 20))) ** 2
          : 1 - smooth(clamp((ms - last - 52) / 142));
    const x =
      (dx - dir * reach) * u + dir * (reach * hit - arc * width * (narrow ? 0.04 : 0.022) - wind * a.width * 0.044);
    const y = dy * u;
    const scale = 1 + (width / a.width - 1) * u;
    const step =
      u < 1 && (gait === 'scuttle' || gait === 'run') ? Math.abs(Math.sin(2 * Math.PI * strides * u)) * width * 0.032 : 0;
    const lift = arc * arcHeight + step + (u - hit) * width * (leap ? 0.125 : flying ? 0.055 : 0);
    const tilt = (returning ? -1 : 1) * arc * (flying ? 10 : 5) - wind * 5 - (u - hit) * (leap ? 9 : 4);
    return { x, y, scale, lift, tilt };
  }
  // Preserve the precise contact frame even at 2× or for multi-hit attacks.
  const instants = new Set([0, duration, start, approachEnd, back, home]);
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
  return [...span(toNeutral(from), 0, 47), ...plan.poses].map(([ms, cell, travel]) => {
    if (travel && !loaded) return [ms / plan.duration, cell >= directions * stride ? 0 : (cell % stride) * 2];
    return [ms / plan.duration, cell, travel];
  });
}
