import { effectBrush, white, warm, ink } from './marks.js';
import { drawAccent } from './impact.js';
import { contactTime, repeatTime } from './melee.js';
import { progress, flightFrame } from './ranged.js';
// A transient low-resolution stage for project effects. World units follow the
// visible board. Only the current shot owns a frame callback and a drawing buffer.
const { PI, cos, sin, min, max, round } = Math,
  tau = PI * 2;
const spectrum = ['#ff7d85', '#ffb454', '#ffff8d', '#45ffd0', '#59baff', '#bc86ff'];
const clamp = (n) => max(0, min(1, n));
export function perform(layer, box, start, end, recipe, duration, miss, weight = 600) {
  const { path, icon, n, color, plan, flight } = recipe;
  const timing = plan || flight;
  const canvas = document.createElement('canvas');
  canvas.className = 'particles';
  canvas.setAttribute('aria-hidden', 'true');
  const scale = min(0.85, 720 / box.width, 460 / box.height);
  canvas.width = round(box.width * scale);
  canvas.height = round(box.height * scale);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    timing?.arrivals.forEach((_, i) => timing.onImpact(i));
    return () => {};
  }
  layer.prepend(canvas);
  const unit = min(1.6, box.width / 820 + 0.36, box.height / 380 + 0.2);
  const x0 = start.x,
    y0 = start.y,
    x1 = end.x,
    y1 = end.y;
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  const { line, poly, circle, rect, stamp } = effectBrush(ctx, icon, color, unit, weight);
  // Close attacks leave their project marks in the fighter's wake. The
  // strike itself only appears at the point where the silhouettes meet.
  function melee(ms) {
    const { dir, impact, hits, sample } = plan;
    if (ms < contactTime) {
      for (let i = 0; i < Math.min(n, 6); i++) {
        const at = 95 + i * 46;
        const age = (ms - at) / 190;
        if (age < 0 || age > 1) continue;
        const p = sample(at);
        ctx.globalAlpha = 0.58 * sin(PI * age);
        stamp(
          x0 + p.x - dir * unit * 32,
          y0 + p.y - p.lift + (i % 2 ? 14 : -14) * unit,
          0.6,
          dir * (i % 2 ? 0.3 : -0.3),
          i,
        );
      }
    }
    for (let i = 0; i < hits; i++) {
      const age = ms - contactTime - repeatTime * i;
      if (age < -105 || age > 285) continue;
      const heavy = path === 'slam';
      const { x, y } = impact;
      const p = clamp((age + 105) / 105);
      const k = clamp(age / 285);
      ctx.globalAlpha = p * (1 - k);
      if (age < 0 || miss) {
        const arc = 1 - p;
        stamp(
          x - dir * unit * (arc * 54 + 7 - k * 38),
          y - unit * (arc * (heavy ? 82 : 30) - k * 22),
          heavy ? 1.65 : 0.85,
          dir * (0.35 - 1.7 * arc),
          i,
        );
        continue;
      }
      const d = unit * (heavy ? 60 : 45);
      const flare = d * (1 - k) ** 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dir * (i % 2 === 0 ? -0.36 : 0.36));
      for (let j = 0; j < 8; j++) {
        ctx.rotate(PI / 4);
        const radius = flare * (j % 2 ? 0.68 : 1.4);
        poly(color, -flare * 0.21, 0, 0, -radius, flare * 0.21, 0);
        poly(white, -flare * 0.11, 0, 0, -radius * 0.81, flare * 0.11, 0);
      }
      ctx.restore();
      circle(white, x, y, d * (0.18 + Math.sqrt(k) * 1.1), unit * (4 - 3 * k));
      for (let j = 0; j < 10; j++) {
        const a = j * 2.4 + i,
          r = d * (0.4 + Math.sqrt(k) * (j % 2 ? 1.35 : 1.85));
        const px = x + cos(a) * r,
          py = y + sin(a) * r;
        line(j % 3 ? color : white, unit * 3, px, py, px - cos(a) * d * 0.29, py - sin(a) * d * 0.29);
      }
      const spin = icon === 'vault' ? k * tau : icon === 'imprint' ? -0.12 : 0.35 + k * 0.6;
      stamp(x, y, (heavy ? 1.6 : 1.1) * (1 - k * 0.5), dir * spin, i);
      if (icon === 'espresso') {
        for (let j = -1; j <= 1; j++)
          circle(white, x + unit * (j * 10 + 7 * sin(k * 9 + j)), y - unit * (23 + k * 40), unit * (3 + 5 * k));
      }
    }
  }
  function flash(x, y, radius, opacity) {
    ctx.save();
    ctx.globalAlpha *= opacity;
    const g = ctx.createRadialGradient(x, y, 1, x, y, radius);
    g.addColorStop(0, white);
    g.addColorStop(0.24, color);
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function target(u, x, y) {
    const d = unit * (68 - 31 * u);
    if (icon === 'gate') {
      // The pointer stays fixed as the odds wheel brakes beneath it.
      circle(ink, x, y, d, unit * 9);
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12 - PI / 2 - (1 - u) ** 2 * tau * 2;
        circle(spectrum[i % 6], x + d * cos(a), y + d * sin(a), 4 * unit);
      }
      poly(white, x - 9 * unit, y - d - 14 * unit, x + 9 * unit, y - d - 14 * unit, x, y - d);
    } else if (path === 'scope') {
      circle(color, x, y, d, 3 * unit);
      circle(white, x, y, d * 0.75, unit);
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + u * PI;
        line(white, 2 * unit, x + cos(a) * d * 0.48, y + sin(a) * d * 0.48, x + cos(a) * d * 1.1, y + sin(a) * d * 1.1);
      }
    } else if (path === 'scan') {
      for (let i = 0; i < 4; i++) {
        const sx = (i % 2 ? 1 : -1) * d,
          sy = (i < 2 ? 1 : -1) * d;
        line(white, 2 * unit, x + sx, y + sy * 0.6, x + sx, y + sy, x + sx * 0.6, y + sy);
      }
      rect(color, x - d, y + d * (u * 2 - 1), d * 2, unit * 3);
    } else if (path === 'click') circle(white, x, y, d, unit * 2);
  }

  function pulse(x, y, u) {
    for (let i = 0; i < 3; i++) circle(color, x, y, unit * (8 + 34 * ((u + i / 3) % 1)), unit * 2);
    for (let i = -9; i <= 9; i++) {
      const h = (1 - Math.abs(i) / 10) * (9 + 13 * sin(i * 2 + u * 19)) * unit;
      rect(white, x + i * 5 * unit, y - h, 3 * unit, 2 * h);
    }
  }

  function projectile(shot, ms) {
    const { i, m, from, at, launch, arrival } = shot;
    if (ms < launch || ms > arrival) return;
    const u = progress(shot, ms);
    const { x, y } = at(u);
    const prev = at(u - 0.012),
      next = at(u + 0.012);
    const heading = Math.atan2(next.y - prev.y, next.x - prev.x);
    const shell = icon === 'shell' || icon === 'rocket';
    const hot = shell || icon === 'fire';
    const ribbon = path === 'braid' || path === 'curve' || path === 'split';
    const tint = ribbon || path === 'rainbow' ? spectrum[(i + 2) % 6] : color;
    const glow = clamp(1 - (ms - launch) / 88);
    if (glow && (i === 0 || flight.sources.length > 1 || flight.shots[i - 1].group !== shot.group))
      flash(from.x, from.y, unit * (hot ? 32 : 21), glow * 0.9);

    // The trail samples the very same curve as its head. Tethered moves
    // pull their tails free before the firing pose changes.
    const tether = ribbon || path === 'network' || path === 'scope';
    const tail = tether ? u * u * 0.65 : max(0, u - (hot ? 0.32 : 0.16));
    const steps = tether ? 12 : hot ? 8 : 3;
    let a = at(tail);
    for (let j = 1; j <= steps; j++) {
      const k = j / steps,
        t = tail + (u - tail) * k;
      const b = at(t);
      let bx = b.x,
        by = b.y;
      if (path === 'network' && j < steps) {
        const spread = unit * 23 * sin(PI * k) * sin(PI * u);
        bx += cos(j * 3.1) * spread;
        by += sin(j * 5 + i) * spread;
        if (j % 2 === 0) {
          circle(ink, bx, by, 6 * unit);
          circle(color, bx, by, 4 * unit);
        }
      }
      line(tint, unit * (hot ? 10 : tether ? 5 : 3) * k, a.x, a.y, bx, by);
      if (tether || (hot && k > 0.45)) line(white, unit * (hot ? 3 : 1.4) * k, a.x, a.y, bx, by);
      if (hot && j % 3 === 0) rect('#42324699', bx, by, unit * 6, unit * 6);
      if (path === 'curve' && j % 4 === 0) rect(ink, bx, by, unit * 7, unit * 7);
      a = { x: bx, y: by };
    }
    if (shot.straight) {
      // Clip at the muzzle, then carry the entire round by its nose.
      const size = min(0.92, (shot.straight * shot.reach) / (32 * unit));
      const back = 17 * unit * size;
      stamp(x - back * cos(heading), y - back * sin(heading), size, heading, i, tint, (32 * u) / shot.straight);
      return;
    }
    const size = min(1, 0.32 + u * 5, 0.45 + (1 - u) * 5) * (icon === 'wordmark' ? 1.35 - i * 0.09 : 1);
    if (path === 'type') {
      rect(ink, x - 14 * unit * size, y - 17 * unit * size, 28 * unit * size, 34 * unit * size);
      rect(color, x - 11 * unit * size, y + 11 * unit * size, 22 * unit * size, 3 * unit * size);
    }
    if (path === 'pulse') pulse(x, y, u);
    if (path === 'vortex' && !i) circle(ink, x, y, 16 * unit * size);
    if (path === 'rewind') circle(color, x, y, 17 * unit * size, 2 * unit);
    if (!miss) target(u, x1, y1);
    const turn = shell
      ? heading
      : icon === 'fire'
        ? heading + PI / 2
        : icon === 'inkdrop'
          ? heading - PI / 2
          : icon === 'poster'
            ? tau * u + (i * PI) / 4
            : path === 'page'
              ? sin(PI * u) * m * 0.32
              : 0;
    // Draw a round by its nose, keeping its tip at the contact point.
    const back = shell ? 17 * unit * size * min(1, u * 6) : 0;
    stamp(x - back * cos(heading), y - back * sin(heading), size * (path === 'type' ? 0.72 : 1), turn, i, tint);
  }

  function support(p) {
    const u = clamp((p - 0.18) / 0.32),
      r = unit * (38 + 38 * u);
    if (p < 0.27) {
      const k = p / 0.27;
      for (let i = 0; i < 10; i++) {
        const t = i * 2.4 + p,
          d = (1 - k) * unit * 70 + 15;
        rect(i % 2 ? white : color, x0 + cos(t) * d, y0 + sin(t) * d, 4 * unit, 4 * unit);
      }
      flash(x0, y0, 26 * unit + k * 30, 0.6);
    }
    ctx.globalAlpha = clamp(p * 9) * clamp((0.78 - p) * 5);
    if (icon === 'coffer') {
      // Stack the inventory from the bottom, one box at a time.
      for (let i = 0; i < n; i++) {
        const t = clamp(p * 5 - i * 0.46);
        if (t)
          stamp(x0 + (i % 2 ? 16 : -16) * unit, y0 + (27 - 25 * Math.floor(i / 2) - 64 * (1 - t) ** 2) * unit, t, 0);
      }
      return;
    }
    if (icon === 'seal') {
      const y = y0 - 83 * unit * (1 - u);
      stamp(x0, y, 2.1, -0.22 * (1 - u));
      if (u === 1) circle(color, x0, y0 + unit * 24, (p - 0.5) * 250 * unit, 4 * unit);
      return;
    }
    if (path === 'scan') {
      target(u, x0, y0);
      stamp(x0, y0, 1.3, 0);
      return;
    }
    if (path === 'pulse') {
      pulse(x0, y0, p);
      stamp(x0, y0, 1, 0);
      return;
    }
    if (path === 'shield' || path === 'rewind') {
      circle(color, x0, y0, r, 5);
      circle(white, x0, y0, r - 7, 2);
    }
    let ax = x0,
      ay = y0;
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + p * (path === 'rewind' ? -7 : 7);
      const d = path === 'rise' ? unit * 35 : path === 'shrink' ? r * (2 - 1.8 * u) : r;
      const x = x0 + d * cos(a),
        y = path === 'rise' ? y0 + unit * (85 - ((i / n + p * 1.45) % 1) * 175) : y0 + d * sin(a);
      if (path === 'network') {
        line(color, 3, ax, ay, x, y);
        ax = x;
        ay = y;
      }
      stamp(x, y, 1, path === 'shield' ? a : 0, i, path === 'rainbow' ? spectrum[i % 6] : color);
    }
  }
  function burst(q, quick = false, hit = 0) {
    const spread = unit * (12 + Math.sqrt(q) * (quick ? 58 : 98));
    const heavy = icon === 'shell' || icon === 'fire' || icon === 'rocket';
    ctx.save();
    ctx.globalAlpha = 1 - q;
    if (q < 0.67) flash(x1, y1, unit * (quick ? 52 : heavy ? 100 : 76), 1 - q);
    if (icon === 'ratio') {
      // One further quarter-turn of the spiral per landed frame.
      ctx.save();
      ctx.translate(x1, y1);
      ctx.scale(unit, unit);
      let radius = 69;
      for (let j = 0; j <= hit; j++) {
        ctx.beginPath();
        ctx.arc(0, 0, radius, -PI / 2, 0);
        ctx.strokeStyle = j === hit ? white : color;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.translate(radius * 0.382, 0);
        ctx.rotate(PI / 2);
        radius *= 0.618;
      }
      ctx.restore();
    }
    if (icon === 'finding' || icon === 'tell') {
      const y = y1 + 20 * unit;
      for (let j = -3; j < 3; j++)
        line(
          color,
          4 * unit,
          x1 + j * 16 * unit,
          y,
          x1 + (j + 0.5) * 16 * unit,
          y - unit * 7,
          x1 + (j + 1) * 16 * unit,
          y,
        );
    }
    if (heavy && !quick) {
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        circle(
          i % 2 ? '#4d3942b3' : '#523e57a8',
          x1 + cos(a) * spread * 0.6,
          y1 + sin(a) * spread * 0.5 - q * 27,
          unit * (14 + 14 * sin(q * PI + i * 0.3)),
        );
        if (q < 0.63)
          circle(
            i % 2 ? warm : '#ff7124',
            x1 + cos(a) * spread * 0.44,
            y1 + sin(a) * spread * 0.4,
            unit * (20 - 19 * q),
          );
      }
    }
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4,
        b = spread * (0.7 + (i % 4) * 0.21);
      const px = x1 + cos(a) * b,
        py = y1 + sin(a) * b + q * q * unit * 48;
      if (icon === 'inkdrop') circle(i % 2 ? '#b62b1d' : color, px, py, unit * (2 + (i % 7)));
      else if (icon === 'shard' && i % 3 === 0) stamp(px, py, 0.5, a, hit + i / 3);
      else line(i % 3 ? color : white, unit * (3 + (i % 3)), px, py, px - cos(a) * 16 * unit, py - sin(a) * 16 * unit);
    }
    if (!flight) circle(white, x1, y1, spread, 3);
    ctx.restore();
  }
  function draw(p, ms) {
    ctx.clearRect(0, 0, box.width, box.height);
    ctx.save();
    if (plan) melee(ms);
    else if (flight) {
      for (const shot of flight.shots) projectile(shot, ms);
      if (!miss) {
        for (const [i, at] of flight.arrivals.entries()) {
          const quick = i < flight.arrivals.length - 1;
          const q = (ms - at) / (quick ? repeatTime : 350);
          if (q >= 0 && q < 1) burst(q, quick, i);
        }
      }
    } else {
      support(p);
      if (p > 0.5) burst((p - 0.5) * 2);
    }
    if (timing?.accent) {
      ctx.globalAlpha = 1;
      ctx.translate(x1, y1);
      drawAccent(ctx, timing.accent, timing.dir ?? (x1 >= x0 ? 1 : -1), ms - timing.arrivals.at(-1), unit, color);
    }
    ctx.restore();
  }
  let frame,
    previous = -100,
    last = -1;
  let then = document.timeline.currentTime ?? performance.now();
  function tick(now) {
    // Use the actual sprite's WAAPI clock through release and impact. The
    // remaining sparks can outlive that animation, continuing on the timeline.
    const clock = timing?.clock;
    if (clock?.currentTime != null && clock.playState !== 'finished') then = now - clock.currentTime;
    let fraction = (now - then) / duration;
    if (timing?.slow) {
      const hit = timing.arrivals.at(-1);
      fraction = (hit + timing.slow.elapsed(fraction * timing.duration - hit)) / timing.duration;
    }
    const p = clamp(fraction);
    const striking = plan && p * plan.duration < contactTime + (plan.hits - 1) * repeatTime + 285;
    const ms = timing && p * timing.duration;
    const flying = flight && ms >= flight.first && (last <= flight.arrivals.at(-1) || timing.accent);
    const step = timing && flightFrame(timing, last, ms);
    if (step?.hit != null || now - previous >= (flying || striking ? 14 : 30) || p === 1) {
      draw(p, step?.ms);
      // A stalled frame can cross more than one hit at 3×. Deliver every
      // HP change in order before presenting the most recent frame.
      if (step?.hit != null) {
        for (let i = 0; i <= step.hit; i++) if (timing.arrivals[i] > last) timing.onImpact(i);
      }
      previous = now;
      last = ms;
    }
    if (p < 1 && (!plan || striking)) frame = requestAnimationFrame(tick);
    else dispose();
  }
  function dispose() {
    cancelAnimationFrame(frame);
    canvas.remove();
    canvas.width = canvas.height = 1;
  }
  tick(then);
  return dispose;
}
