// [elapsed, action time] in milliseconds at 1×. Slow down at contact,
// then ease up to full speed. Only the last blow of a combo gets a close-up.
const critical = [
  [0, 0],
  [64, 12],
  [108, 24],
  [152, 46],
  [196, 80],
  [232, 116],
];
const knockout = [
  [0, 0],
  [96, 12],
  [156, 23],
  [216, 46],
  [272, 85],
  [326, 139],
];

export function accentFor(hit, index) {
  if (!hit || index !== (hit.hits || 1) - 1) return;
  return hit.ko ? 'ko' : hit.crit ? 'crit' : undefined;
}

export function impactClock(accent) {
  const points = accent === 'ko' ? knockout : critical;
  const [end, last] = points[points.length - 1];
  const extra = end - last;
  function elapsed(ms) {
    if (ms <= 0) return ms;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i];
      if (ms > x) continue;
      const [a, b] = points[i - 1];
      return b + ((ms - a) * (y - b)) / (x - a);
    }
    return ms - extra;
  }
  // One compositor curve per running animation, with its own start time.
  // The canvas samples the same curve. No timer has to unfreeze the action.
  function stretch(animation, rate) {
    const { duration, easing } = animation.effect.getTiming();
    const at = (animation.currentTime ?? 0) * rate;
    const length = duration * rate;
    if (easing !== 'linear' || length - at < last || animation.playState === 'idle') return;
    const stops = points.map(([x, y]) => `${(at + y) / length} ${(100 * (at + x)) / (length + extra)}%`);
    animation.effect.updateTiming({
      duration: (length + extra) / rate,
      easing: `linear(0,${stops.join(',')},1)`,
    });
  }
  return { extra, elapsed, stretch };
}

export function kickFrames(box, dir, ko, rate) {
  const size = Math.min(box.width, box.height);
  const strength = (ko ? 1 : 0.66) / Math.sqrt(rate);
  const distance = Math.min(size * 0.014, 10) * strength;
  // Individual transform properties leave the tracking camera intact.
  return [
    [0, 0, 0, 0],
    [0.085, 1, -0.48, 1],
    [0.18, -0.68, 0.39, 0.93],
    [0.28, 0.45, 0.17, 0.86],
    [0.39, -0.22, -0.16, 0.73],
    [0.51, 0.11, 0.08, 0.56],
    [0.65, 0, 0, 0.33],
    [1, 0, 0, 0],
  ].map(([offset, x, y, z]) => ({
    offset,
    translate: `${dir * x * distance}px ${y * distance}px`,
    scale: String(1 + z * strength * 0.069),
  }));
}

export function accentHit(world, layer, box, point, side, accent, rate, animate) {
  const ko = accent === 'ko';
  const duration = ko ? 540 : 395;
  const shade = document.createElement('span');
  shade.className = 'spotlight';
  shade.style.setProperty('--contact', `${point.x}px ${point.y}px`);
  layer.prepend(shade);
  animate(
    shade,
    [{ opacity: 0 }, { opacity: ko ? 0.88 : 0.64, offset: 0.12 }, { opacity: 0.39, offset: 0.6 }, { opacity: 0 }],
    duration,
    'linear',
  );
  animate(world, kickFrames(box, side === 'player' ? 1 : -1, ko, rate), duration, 'linear');
}

// The critical glint cuts along the attack direction. A knockout splits the
// brass launch ring into arcs that shed pixels toward the floor.
export function drawAccent(ctx, accent, dir, age, unit, color) {
  const ko = accent === 'ko';
  const t = age / (ko ? 280 : 235);
  if (t < 0 || t >= 1) return;
  const u = 1 - (1 - t) ** 3;
  const gold = '#ffd15b',
    white = '#fffdee';
  ctx.save();
  ctx.scale(unit * dir, unit);
  ctx.globalAlpha = 1 - t * t;
  if (ko) {
    for (let i = 0; i < 9; i++) {
      const a = ((i + 0.2) * Math.PI * 2) / 9;
      const radius = 26 + (96 + (i % 3) * 15) * u;
      ctx.beginPath();
      ctx.arc(0, 0, radius, a + t * 0.28, a + 0.62 - t * 0.13);
      ctx.lineWidth = 11 * (1 - t) + 1;
      ctx.strokeStyle = i % 2 ? '#ff625d' : color;
      ctx.stroke();
      ctx.lineWidth *= 0.43;
      ctx.strokeStyle = white;
      ctx.stroke();
      for (let j = 0; j < 3; j++) {
        const r = radius * (0.6 + j * 0.46);
        const s = Math.ceil((1 - t) * (9 - j * 2));
        ctx.fillStyle = j === 1 ? white : j ? gold : '#ff765b';
        ctx.fillRect(Math.round(Math.cos(a + j * 0.14) * r), Math.round(Math.sin(a + j * 0.14) * r + t * t * 53), s, s);
      }
    }
  } else {
    function glint(x, y, w, h) {
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      const k = Math.min(w, h) * 0.16;
      for (const [dx, dy] of [
        [-k, -k],
        [0, -h],
        [k, -k],
        [w, 0],
        [k, k],
        [0, h],
        [-k, k],
      ])
        ctx.lineTo(x + dx, y + dy);
      ctx.closePath();
      ctx.fillStyle = white;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 4 * (1 - t);
      ctx.stroke();
      ctx.fill();
    }
    ctx.rotate(-0.38);
    glint(0, 0, (115 + 120 * u) * (1 - t), 62 * (1 - t));
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        r = 35 + ((i % 3) * 26 + 50) * u,
        s = 3 + (1 - t) * (i % 2 ? 13 : 7);
      glint(Math.cos(a) * r * 1.37, Math.sin(a) * r, s, s * 1.5);
    }
  }
  ctx.restore();
}
