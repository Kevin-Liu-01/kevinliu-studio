// Camera paths share the fighter's clock. All positions are measured before
// the shot. The browser interpolates the transforms without per-frame reads.
function ease(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}
const mix = (a, b, t) => a + (b - a) * t;
const bound = (n) => Math.max(-0.465, Math.min(0.465, n));

function frame(offset, push, pan, tilt) {
  // Restrict the centre to the overscan gained by zooming in.
  return { offset, zoom: 1 + push, x: bound(pan) * push, y: bound(tilt) * push };
}

function subject(start, timing, ms) {
  const { back, sample, shots, arrivals } = timing;
  if (!sample) {
    // Ride the first projectile once, even if a salvo follows it.
    const shot = shots[0];
    const t = ease((ms - shot.launch + 80) / (shot.arrival - shot.launch + 110));
    // Use the broad arc without inheriting the rapid weave or spin of a prop.
    const middle = shot.at(0.5);
    const axis = (key) => {
      const from = shot.from[key],
        to = timing.impact[key];
      const bow = (middle[key] - (from + to) / 2) * t * (1 - t);
      return mix(start[key], mix(from, to, t) + bow, 0.8);
    };
    return { x: axis('x'), y: axis('y') };
  }
  // Filter out footfalls, hold the contact composition through every hit,
  // then pick up the return stride from its actual position.
  let x = start.x,
    y = start.y;
  for (const delta of [-96, -48, 0, 48, 96]) {
    const t = ms + delta;
    const contact = sample(Math.min(t, arrivals[0]));
    const pose = sample(Math.max(t, back));
    const returning = ease((t - back + 165) / 165);
    x += mix(contact.x, pose.x, returning) / 5;
    y += mix(contact.y - contact.lift, pose.y - pose.lift, returning) / 5;
  }
  return { x, y };
}

// Keep the defeated lead in frame until its reserve can take over the shot.
export function replacementView({ width, height }, point, rate) {
  const push = (width < height ? 0.14 : 0.23) / Math.sqrt(rate);
  return frame(1, push, (0.5 - point.x / width) * 1.55, (0.57 - point.y / height) * 1.35);
}

function blendView(view, held, weight) {
  if (!held || !weight) return view;
  if (weight === 1) return { ...held, offset: view.offset };
  return {
    offset: view.offset,
    zoom: mix(view.zoom, held.zoom, weight),
    x: mix(view.x, held.x, weight),
    y: mix(view.y, held.y, weight),
  };
}

export function cameraPath({ width, height }, start, timing, rate, arena = false, held) {
  const { arrivals, impact, back, home } = timing;
  const first = arrivals[0],
    last = arrivals.at(-1);
  const melee = back != null;
  const pull = melee ? back - 115 : last + (held ? 155 : 84);
  const duration = melee ? home + 62 : held ? last + 670 : timing.duration;
  const depth = arena ? (melee ? 0.39 : 0.28) : melee ? 0.54 : 0.32;
  const reach = (depth * (width < height ? 0.75 : 1)) / Math.sqrt(rate);
  const frames = [];
  const sample = (ms) => {
    const out = ease((ms - pull) / (duration - pull));
    const push = ease(ms / (first + 38)) * (held ? 1 : 1 - out) * reach;
    if (arena) {
      const focus = subject(start, timing, held ? Math.min(ms, first) : ms);
      const px = mix(focus.x, impact.x, melee ? 0.33 : 0.22) / width;
      const py = mix(focus.y, impact.y, 0.25) / height;
      return blendView(frame(ms / duration, push, (0.5 - px) * 1.85, (0.56 - py) * 1.5), held, out);
    }
    const follow = ease((ms - first * 0.18) / (first * 0.85));
    const blend = melee ? 0.1 + follow * 0.9 : 0.34 + follow * 0.32;
    const px = mix(start.x, impact.x, blend) / width;
    const py = mix(start.y, impact.y, blend) / height;
    return blendView(frame(ms / duration, push, (0.5 - px) * 1.65, (0.5 - py) * 1.65 + 0.16), held, out);
  };
  for (let ms = 0; ms < first + 38; ms += 28) frames.push(sample(ms));
  frames.push(sample(first + 38));
  for (let ms = pull; ms < duration; ms += 28) frames.push(sample(ms));
  frames.push(sample(duration));
  return { duration, frames };
}

export function switchPath(box, plane, retreat, advance, rate, held) {
  const { width, height } = box;
  const reach = (width < height ? 0.25 : 0.36) / Math.sqrt(rate);
  const start = held ?? frame(0, 0, 0, 0);
  return advance.map(({ offset, x, y }, i) => {
    // Start on the outgoing lead. Hand off as the two lanes cross.
    const weight = ease((offset - 0.12) / 0.5);
    const px = (plane.left - box.left + mix(retreat[i].x, x, weight)) / width;
    const py = (plane.top - box.top + mix(retreat[i].y, y, weight)) / height;
    const push = (1 - ease((offset - 0.58) / 0.42)) * reach;
    return blendView(frame(offset, push, (0.5 - px) * 1.45, (0.57 - py) * 1.4), start, 1 - ease(offset / 0.46));
  });
}

export function moveCamera(world, { frames, duration }, animate, arenaBox, handoff) {
  const view = frames.map(({ offset, zoom, x, y }) => ({
    offset,
    transform: `translate3d(${x * 100}%,${y * 100}%,0) scale(${zoom})`,
  }));
  const fill = handoff ? 'forwards' : 'none';
  const camera = animate(world, view, duration, 'linear', fill);
  if (handoff) handoff.animations.push(camera);
  const done = camera?.finished.catch(() => {});
  if (!arenaBox) return done;
  // The scenery extends above the board. Counter the move around the bottom
  // of the sky so the distant horizon drifts less and the floor stays covered.
  const backdrop = frames.map(({ offset, zoom, x, y }) => {
    const k = 0.32 / zoom;
    const dx = -k * x * arenaBox.width;
    const dy = -k * (y + (zoom - 1) / 2) * arenaBox.height;
    return { offset, transform: `translate3d(${dx}px,${dy}px,0) scale(${1 - k * (zoom - 1)})` };
  });
  const sky = animate(world.querySelector('.sky'), backdrop, duration, 'linear', fill);
  if (handoff) handoff.animations.push(sky);
  // A busy device can start painting after the turn timer has started.
  // Land on the wide frame before replacing the actors. Skip cancels both.
  return done;
}
