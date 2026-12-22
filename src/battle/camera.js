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

// The arena opens wide, follows each hand to its floor mark, then widens
// again. Compose in board coordinates so portrait gets a diagonal pan.
export function openingPath({ width, height }, teams) {
  const [rival, player] = teams;
  // The phone layout can have a wide board above a tall command panel.
  const portrait = player.y - rival.y > height * 0.18;
  const shots = teams.map(({ player, coachX, coachY, coachHeight, x, y, width: size, toss, land }) => {
    function focus(zoom, px, py, screenX, screenY) {
      return {
        zoom,
        x: screenX - 0.5 - (px / width - 0.5) * zoom,
        y: screenY - 0.5 - (py / height - 0.5) * zoom,
      };
    }
    const close = Math.min(portrait ? 1.85 : 2.26, (height * 0.88) / coachHeight);
    const trainer = focus(close, coachX, coachY, player ? 0.29 : 0.71, 0.52);
    const zoom = Math.min(portrait ? 1.36 : 1.72, (height * 1.18) / size, (width * 0.97) / size);
    // Hold the trainer just inside the edge of the portrait two-shot.
    const aim = portrait ? (player ? 0.17 : 0.83) + ((x - coachX) * zoom) / width : player ? 0.55 : 0.45;
    const lead = focus(zoom, x, y, aim, portrait ? (player ? 0.82 : 0.58) : 0.84);
    return (ms) => {
      const t = ease((ms - toss + 80) / (land - toss + 230));
      const view = blendView(trainer, lead, t);
      // Tilt up over the top of the arc without inheriting the orb's spin.
      const tilt = view.y + (portrait ? 0.02 : 0.05) * 4 * t * (1 - t);
      const push = view.zoom - 1;
      return { ...view, y: bound(tilt / push) * push };
    };
  });
  const cross = rival.land + 360;
  const settle = player.land + 290;
  const duration = settle + 970;
  const wide = frame(0, 0, 0, 0);
  function sample(ms) {
    const pan = ease((ms - cross) / (player.toss + 30 - cross));
    const view = blendView(shots[0](ms), shots[1](ms), pan);
    const push = ease(ms / (rival.toss + 25)) * (1 - ease((ms - settle) / (duration - settle)));
    // A gentle pull back at midfield gives the cross-court pan room to breathe.
    const shot = blendView(wide, view, push * (1 - 1.6 * pan * (1 - pan)));
    return { ...shot, offset: ms / duration };
  }
  const frames = [];
  for (let ms = 0; ms < duration; ms += 32) frames.push(sample(ms));
  frames.push(sample(duration));
  return { frames, duration, sample };
}

// Invert the remaining camera motion to keep the KO label under the fixed
// health bars, including its 26px rise, two lines of type and impact kick.
export function knockoutLabelY({ width, height }, header, { frames, duration }, contact) {
  const font = Math.max(30, Math.min(width * 0.041, 67));
  const clearance = header + 10 + Math.min(height * 0.025, 16);
  let y = header;
  for (const view of frames) {
    if (view.offset * duration < contact - 32) continue;
    y = Math.max(y, height / 2 + (clearance - height * (0.5 + view.y)) / view.zoom);
  }
  return y + font * 0.86 + 26;
}

// One move between two compositions. The landing marks are sampled once,
// before the celebration, so neither jump can tug the camera along with it.
export function victoryPath(box, trainer, actor, start = frame(0, 0, 0, 0)) {
  const { width, height, left, top } = box;
  const near = Math.min(trainer.left, actor.left);
  const far = Math.max(trainer.right, actor.right);
  const center = (near + far) / 2 - left;
  const floor = Math.max(trainer.bottom - trainer.height * 0.09, actor.bottom - actor.height * 0.125) - top;
  const zoom = Math.min(
    1.85,
    (width * 0.98) / (far - near),
    (height * 1.07) / actor.width,
    (height * 0.71) / trainer.height,
  );
  const margin = (zoom - 1) * 0.465;
  const base = 0.11 + (actor.width * zoom * 0.2) / height;
  const end = {
    zoom,
    x: (0.5 - center / width) * zoom,
    y: Math.max(-margin, Math.min(margin, base - (floor / height - 0.5) * zoom)),
  };
  const frames = Array.from({ length: 33 }, (_, i) => {
    const offset = i / 32;
    return { ...blendView(start, end, ease(offset)), offset };
  });
  return { frames, duration: 850 };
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
    const lag = 0.32;
    const k = lag / zoom;
    // A trainer can stand at the very edge on phones. The actors may pan
    // past it, but the vanishing point stays within the scenery's overscan.
    const travel = (zoom - 1) * 0.465;
    const horizon = Math.max(-travel, Math.min(travel, x));
    const dx = ((horizon * (1 - lag) - x) * arenaBox.width) / zoom;
    const dy = -k * (y + (zoom - 1) / 2) * arenaBox.height;
    return { offset, transform: `translate3d(${dx}px,${dy}px,0) scale(${1 - k * (zoom - 1)})` };
  });
  const sky = animate(world.querySelector('.sky'), backdrop, duration, 'linear', fill);
  if (handoff) handoff.animations.push(sky);
  // A busy device can start painting after the turn timer has started.
  // Land on the wide frame before replacing the actors. Skip cancels both.
  return done;
}
