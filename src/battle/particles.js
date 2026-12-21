import { contactTime, repeatTime } from './melee.js';
import { fireAt } from './motion.js';
// A transient low-resolution stage for project effects. World units follow the
// visible board. Only the current shot owns a frame callback and a drawing buffer.
const { PI, cos, sin, min, max, round } = Math,
  tau = PI * 2;
const white = '#fffbe8',
  ink = '#151d36',
  warm = '#ffd287';
const spectrum = ['#ff7d85', '#ffb454', '#ffff8d', '#45ffd0', '#59baff', '#bc86ff'];
const clamp = (n) => max(0, min(1, n));
const mark = {
  pi: 'π',
  node: '+',
  rank: '#',
  math: 'Σ',
  note: '♪',
  star: '✦',

  line: '≡',
  plus: '+',
  minus: '−',
  snow: '✳',
};
export function perform(layer, box, start, end, recipe, duration, miss, weight = 600) {
  const { path, icon, n, color, plan } = recipe;
  const canvas = document.createElement('canvas');
  canvas.className = 'particles';
  canvas.setAttribute('aria-hidden', 'true');
  const scale = min(0.85, 720 / box.width, 460 / box.height);
  canvas.width = round(box.width * scale);
  canvas.height = round(box.height * scale);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};
  layer.prepend(canvas);
  const unit = min(1.6, box.width / 820 + 0.36, box.height / 380 + 0.2);
  const cannon = start.angle != null;
  const sign = cannon ? Math.sign(cos(start.angle)) : start.x < box.width / 2 ? 1 : -1;
  const x0 = start.x,
    y0 = start.y,
    x1 = end.x,
    y1 = end.y - (miss ? 95 * unit : 0);
  const dx = x1 - x0,
    dy = y1 - y0;
  const angle = Math.atan2(dy, dx);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  function line(c, w, ...pts) {
    ctx.beginPath();
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  }
  function poly(c, ...pts) {
    ctx.beginPath();
    ctx.fillStyle = c;
    for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  function circle(c, x, y, r, w = 0) {
    ctx.beginPath();
    ctx.arc(x, y, max(0.1, r), 0, tau);
    if (w) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.stroke();
    } else {
      ctx.fillStyle = c;
      ctx.fill();
    }
  }
  function rect(c, x, y, w, h) {
    ctx.fillStyle = c;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  function label(text, px = 22) {
    ctx.font = `900 ${px}px "Katagami Round",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = white;
    ctx.fillText(text, 0, 0);
  }
  function stamp(x, y, s, rotation, i = 0, c = color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(s * unit, s * unit);
    switch (icon) {
      case 'shell':
      case 'rocket':
        poly(c, -15, -6, 5, -6, 17, 0, 5, 6, -15, 6);
        rect(white, -12, -4, 17, 3);
        rect(ink, -9, -6, 3, 12);
        if (icon === 'rocket') poly('#ff6554', -17, -11, -8, 0, -17, 11);
        break;
      case 'fire':
      case 'gem':
      case 'nib':
        poly(c, 0, -16, 11, -1, 0, 15, -11, -1);
        poly(white, 0, -13, 0, 10, -8, -2);
        if (icon === 'nib') circle(ink, 0, 1, 3);
        break;
      case 'pointer':
        poly(white, -10, -16, 14, 2, 4, 3, 11, 14, 4, 17, -3, 5, -10, 12);
        break;
      case 'sine':
      case 'mic':
        for (let j = -3; j <= 3; j++) {
          const h = 5 + 7 * Math.abs(sin(i + j));
          rect(ink, j * 5 - 2, -h - 2, 6, h * 2 + 4);
          rect(white, j * 5 - 1, -h, 3, h * 2);
        }
        break;
      case 'heart':
        poly(c, 0, 13, -14, -1, -14, -9, -6, -14, 0, -7, 6, -14, 14, -9, 14, -1);
        rect(white, -10, -8, 4, 4);
        break;
      case 'hammer':
        rect(ink, -3, -5, 6, 22);
        rect(warm, -2, -5, 4, 22);
        rect(ink, -15, -12, 30, 16);
        rect(c, -13, -10, 26, 12);
        rect(white, -13, -10, 26, 3);
        break;
      case 'candle':
        rect(white, -5, -4, 10, 18);
        rect(c, -5, 0, 10, 4);
        poly(warm, 0, -19, -5, -10, 0, -4, 5, -10);
        break;
      case 'paw':
        circle(ink, 0, 5, 10);
        circle(c, 0, 5, 8);
        for (let j = 0; j < 4; j++) {
          const a = j * 0.82 + 0.34;
          circle(ink, cos(a) * 13, -sin(a) * 13, 5.5);
          circle(white, cos(a) * 13, -sin(a) * 13, 4);
        }
        break;
      case 'weight':
        rect(white, -18, -2, 36, 4);
        for (const j of [-1, 1]) {
          rect(ink, 11 * j - 5, -11, 10, 22);
          rect(c, 11 * j - 3, -9, 6, 18);
        }
        break;
      case 'key':
        circle(warm, -7, -4, 7, 4);
        line(white, 4, -3, 0, 10, 13, 14, 9);
        line(white, 3, 5, 6, 9, 2);
        break;
      case 'flag':
      case 'car':
        if (icon === 'car') {
          rect(ink, -14, -9, 27, 18);
          rect(c, -16, -6, 33, 12);
          rect(white, 3, -5, 3, 10);
        } else
          for (let j = 0; j < 12; j++)
            rect((j + Math.floor(j / 4)) % 2 ? white : ink, ((j % 4) - 2) * 7, Math.floor(j / 4) * 7 - 10, 7, 7);
        break;
      case 'target':
      case 'search':
      case 'timer':
      case 'globe':
      case 'gear':
      case 'coin':
        circle(ink, 0, 0, 14);
        circle(c, 0, 0, 11);
        circle(white, 0, 0, 9, 2);
        if (icon === 'search') line(white, 5, 6, 6, 16, 16);
        if (icon === 'target' || icon === 'globe') {
          line(ink, 2, -14, 0, 14, 0);
          line(ink, 2, 0, -14, 0, 14);
        }
        if (icon === 'gear')
          for (let j = 0; j < 8; j++) {
            ctx.rotate(PI / 4);
            rect(white, 11, -3, 6, 6);
          }
        if (icon === 'timer') line(ink, 2, 0, -7, 0, 0, 6, 2);
        if (icon === 'coin') label('$', 15);
        break;
      case 'cloud':
        circle(c, 0, 0, 12);
        circle(white, 8, 2, 9);
        circle(white, -8, 2, 9);
        break;
      case 'neuron':
      case 'zap':
        poly(white, -3, -16, 9, -16, 1, -2, 11, -2, -7, 17, -2, 4, -11, 4);
        break;
      case 'plate':
      case 'cube':
        poly(c, 0, -14, 14, -6, 14, 8, 0, 16, -14, 8, -14, -6);
        line(white, 2, -12, -5, 0, 2, 12, -5);
        line(white, 2, 0, 2, 0, 14);
        break;
      case 'letter':
      case 'tile':
      case 'page':
      case 'slide':
      case 'bubble':
      case 'rack':
        rect(ink, -16, -12, 32, 24);
        rect(white, -14, -10, 28, 20);
        if (icon === 'letter') line(ink, 2, -15, -10, 0, 1, 15, -10);
        else if (icon === 'bubble') {
          poly(c, -10, 8, -10, 16, -1, 8);
          for (let j = -1; j <= 1; j++) circle(ink, 7 * j, 0, 2);
        } else if (icon === 'tile')
          for (let j = 0; j < 4; j++) rect(j === i % 4 ? c : ink, -11 + 12 * (j % 2), -8 + 9 * Math.floor(j / 2), 10, 7);
        else {
          rect(c, -12, -8, 24, 6);
          rect(ink, -12, 1, 22, 2);
          rect(ink, -12, 5, 13, 2);
        }
        break;
      case 'glass':
        poly(c, -13, -10, 13, -10, 0, 4);
        line(white, 2, 0, 4, 0, 13, -7, 13, 7, 13);
        break;
      case 'pin':
        poly(c, -9, -4, 0, 14, 9, -4);
        circle(c, 0, -5, 10);
        circle(white, 0, -5, 4);
        break;
      case 'crown':
        poly(warm, -14, -9, -6, 0, 0, -13, 6, 0, 14, -9, 11, 9, -11, 9);
        break;
      case 'check':
        line(ink, 9, -12, 0, -3, 10, 13, -9);
        line(white, 5, -12, 0, -3, 10, 13, -9);
        break;
      default:
        label(mark[icon] || icon[i % icon.length], icon === 'Aa' ? 15 + weight / 65 : 23);
    }
    ctx.restore();
  }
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
      stamp(x, y, (heavy ? 1.6 : 1.1) * (1 - k * 0.5), dir * (0.35 + k * 0.6), i);
    }
  }
  // Projectiles originate at the visible source and converge at the engine's contact time.
  function draw(p) {
    ctx.clearRect(0, 0, box.width, box.height);
    ctx.save();
    if (plan) {
      melee(p * plan.duration);
      ctx.restore();
      return;
    }
    const u = clamp((p - 0.18) / 0.32),
      q = clamp((p - 0.5) * 2);
    const x = x0 + dx * u,
      y = y0 + dy * u;
    const r = unit * (38 + 38 * u);
    const travel = (i, delay = 0.11) => clamp((p - 0.15 - (i * delay) / n) / (0.34 - delay * 0.4));
    const flash = (cx, cy, radius, opacity) => {
      ctx.save();
      ctx.globalAlpha *= opacity;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
      g.addColorStop(0, white);
      g.addColorStop(0.24, color);
      g.addColorStop(1, color + '00');
      ctx.fillStyle = g;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.restore();
    };
    if (cannon) {
      if (p < fireAt) {
        ctx.restore();
        return;
      }
      const glow = clamp(1 - (p - fireAt) / 0.13);
      if (glow) flash(x0, y0, unit * (20 + glow * 28), glow);
    } else if (p < 0.27) {
      const a = p / 0.27;
      for (let i = 0; i < 10; i++) {
        const t = i * 2.4 + p,
          d = (1 - a) * unit * 70 + 15;
        rect(i % 2 ? white : color, x0 + cos(t) * d, y0 + sin(t) * d, 4 * unit, 4 * unit);
      }
      flash(x0, y0, 26 * unit + a * 30, 0.6);
    }
    ctx.globalAlpha = clamp(p * 9) * clamp(1.4 - q * 2.5);
    switch (path) {
      case 'ballistic':
      case 'salvo':
        for (let i = 0; i < n; i++) {
          const launch = fireAt + (i / n) * 0.05;
          if (cannon && p < launch) continue;
          const a = cannon ? clamp((p - launch) / (0.5 - launch)) : travel(i),
            h = unit * (path === 'salvo' ? 65 + i * 24 : 10 + i * 8);
          // Leave the bore along its projected axis, then curve toward the target.
          const d = min(Math.hypot(dx, dy) * 0.37, 96 * unit);
          const pos = cannon
            ? (t) => {
                const k = 2 * t * (1 - t);
                return [
                  x0 + dx * t * t + k * d * cos(start.angle),
                  y0 + dy * t * t + k * d * sin(start.angle) - (n > 1 ? k * t * h * 1.65 : 0),
                ];
              }
            : (t) => [x0 + dx * t, y0 + dy * t - sin(PI * t) * h];
          const [ax, ay] = pos(a);
          for (let j = 1; j <= 11; j++) {
            const v = max(0, a - j * 0.026),
              [tx, ty] = pos(v);
            const w = unit * (12 - j);
            if (j % 2 === 0) rect('#49334588', tx - w, ty - w, w * 1.5, w * 1.5);
            line(j < 4 ? white : color, w, ...pos(max(0, a - (j - 1) * 0.026)), tx, ty);
          }
          const [nextX, nextY] = pos(a + 0.005);
          stamp(ax, ay, cannon ? min(1, 0.5 + a * 6) : 1, Math.atan2(nextY - ay, nextX - ax), i);
        }
        break;
      case 'scope':
      case 'scan':
      case 'click': {
        const d = r * (1.85 - u);
        const cx = x1 + (1 - u) * 52 * sign,
          cy = y1 - (1 - u) * 54;
        if (path === 'scope') {
          circle(color, cx, cy, d, 4);
          circle(white, cx, cy, d * 0.75, 2);
          for (let j = 0; j < 4; j++) {
            const t = (j * PI) / 2 + u * PI;
            line(white, 4, cx + cos(t) * d * 0.48, cy + sin(t) * d * 0.48, cx + cos(t) * d * 1.1, cy + sin(t) * d * 1.1);
          }
          if (u > 0.8) {
            line(color, 5, x0, y0, cx, cy);
            line(white, 2, x0, y0, cx, cy);
          }
        } else if (path === 'scan') {
          for (let j = 0; j < 4; j++) {
            const sx = j % 2 ? 1 : -1,
              sy = j < 2 ? 1 : -1;
            line(white, 3, x1 + sx * d, y1 + sy * d * 0.6, x1 + sx * d, y1 + sy * d, x1 + sx * d * 0.6, y1 + sy * d);
          }
          rect(color, x1 - d, y1 + d * (u * 2 - 1), d * 2, unit * 4);
        } else
          for (let j = 0; j < n; j++) {
            circle(white, x1 + sin(j * 6) * 20, y1 + cos(j * 3) * 20, unit * (8 + 42 * ((p * 3 + j / n) % 1)), 2);
          }
        stamp(x, y, 1.3, 0, 1);
        break;
      }
      case 'type':
      case 'rain':
      case 'grid':
      case 'sort':
      case 'page': {
        const columns = Math.ceil(Math.sqrt(n));
        for (let i = 0; i < n; i++) {
          const a = travel(i, 0.18),
            arc = sin(a * PI),
            m = i - (n - 1) / 2;
          let ax = x0 + dx * a,
            ay = y0 + dy * a;
          if (path === 'rain') {
            ax = x1 + sin(i * 7.8) * r;
            ay = y1 - (1 - a) * (165 + i * 12) * unit + q * 110;
          }
          if (path === 'grid') {
            ax += ((i % columns) - (columns - 1) / 2) * 32 * unit;
            ay += (Math.floor(i / columns) - (columns - 1) / 2) * 32 * unit;
          }
          if (path === 'type') {
            ax -= m * unit * 28 * sign;
            ay += sin(i + p * 12) * 10;
            rect(ink, ax - 14 * unit, ay - 17 * unit, 28 * unit, 34 * unit);
            rect(color, ax - 11 * unit, ay + 11 * unit, 22 * unit, 3 * unit);
          }
          if (path === 'page') {
            ax += arc * m * 23;
            ay -= unit * arc * (110 + m * 20);
          }
          if (path === 'sort') {
            ay += m * 38 * unit * (1 - a);
            ax += arc * m * 28;
            line(color, 2, ax, ay, x1, y1);
          }
          stamp(ax, ay, path === 'type' ? 0.7 : 1, path === 'page' ? arc * m * 0.42 : 0, i);
        }
        break;
      }
      case 'track':
      case 'dash':
      case 'braid':
      case 'curve':
      case 'split': {
        const count = path === 'curve' || path === 'dash' ? 1 : n;
        for (let i = 0; i < count; i++) {
          const m = i - (count - 1) / 2;
          const at = (a) => {
            let offset = m * unit * 30;
            if (path === 'braid') offset = sin(tau * (a * 1.7 + i / n)) * sin(a * PI) * 55 * unit;
            if (path === 'curve') offset = sin(a * tau) * unit * 65;
            if (path === 'split') offset = m * unit * 150 * sin(a * PI);
            return [x0 + dx * a, y0 + dy * a + offset];
          };
          const tint = path === 'split' || path === 'braid' ? spectrum[(i + 2) % 6] : color;
          for (let j = 0; j < 22; j++) {
            const a = (j / 22) * u,
              b = ((j + 1) / 22) * u;
            line(tint, unit * (2 + j * 0.26), ...at(a), ...at(b));
            line(white, 1.4, ...at(a), ...at(b));
            if (j % 5 === 0 && path === 'curve') rect(ink, ...at(a), 9 * unit, 9 * unit);
            if (path === 'dash' && j % 3 === 0) stamp(...at(a), 0.56, j % 2 ? 0.22 : -0.22, j);
          }
          const a = path === 'track' ? u ** (1 + 0.6 * i) : u;
          stamp(...at(a), 1.12, icon === 'car' ? angle : 0, i, tint);
        }
        break;
      }
      case 'pulse': {
        for (let i = 0; i < n; i++) circle(color, x, y, unit * (10 + 95 * ((p * 2 + i / n) % 1)), 3);
        for (let i = -14; i <= 14; i++) {
          const h = (1 - Math.abs(i) / 15) * (16 + 19 * sin(i * 2 + p * 40)) * unit;
          rect(white, x + i * 7 * unit, y - h, 4 * unit, 2 * h);
        }
        stamp(x, y, 1, 0, 0);
        break;
      }
      case 'network': {
        let a = x0,
          b = y0;
        for (let i = 0; i < n; i++) {
          const v = (i + 1) / n;
          const px = x0 + dx * v * u + cos(tau * v) * r * 0.43,
            py = y0 + dy * v * u + sin(i * 5 + p * 13) * r * 0.54;
          line(color, 5, a, b, px, py);
          line(white, 1.5, a, b, px, py);
          if (i % 2) line(white, 1, px, py, x, y);
          circle(ink, px, py, 8 * unit);
          circle(color, px, py, 5 * unit);
          if (i % 3 === 0) stamp(px, py, 0.78, 0, i);
          a = px;
          b = py;
        }
        break;
      }
      case 'slam':
        for (let i = 0; i < n; i++) {
          const a = travel(i, 0.12);
          const px = x0 + dx * a,
            py = y0 + dy * a - sin(a * PI) * unit * 148;
          line(color, 5, px, py, px - 16 * sign, py - 55);
          stamp(px, py, 1.9 + i * 0.14, (a - 1) * 0.7, i);
        }
        break;
      case 'shield':
      case 'shrink':
      case 'orbit':
      case 'vortex':
      case 'rise':
      case 'rainbow':
      case 'rewind': {
        const spin = path === 'rewind' ? -1 : 1;
        const radius = path === 'vortex' || path === 'shrink' ? r * (2 - 1.8 * u) : r;
        if (path === 'vortex') circle(ink, x, y, 42 * unit);
        if (path === 'shield' || path === 'rewind') {
          circle(color, x, y, r, 5);
          circle(white, x, y, r - 7, 2);
        }
        for (let i = 0; i < n; i++) {
          const a = (i * tau) / n + p * spin * 7;
          const d = path === 'rise' ? unit * 35 : radius;
          const ax = x + d * cos(a),
            ay = path === 'rise' ? y + unit * 85 - ((i / n + p * 1.45) % 1) * 175 * unit : y + d * sin(a);
          stamp(ax, ay, 1, path === 'shield' ? a : 0, i, path === 'rainbow' ? spectrum[i % 6] : color);
        }
        break;
      }
    }
    ctx.restore();
    if (!miss && q > 0) {
      const spread = unit * (12 + Math.sqrt(q) * 98);
      const fire = icon === 'shell' || icon === 'fire' || icon === 'rocket';
      const heavy = path === 'slam' || fire;
      ctx.save();
      ctx.globalAlpha = 1 - q;
      if (q < 0.67) flash(x1, y1, unit * (heavy ? 112 : 76), 1 - q);
      if (heavy) {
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
        line(i % 3 ? color : white, unit * (3 + (i % 3)), px, py, px - cos(a) * 16 * unit, py - sin(a) * 16 * unit);
      }
      if (!dx) circle(white, x1, y1, spread, 3);
      ctx.restore();
    }
  }
  let frame,
    previous = -100;
  const then = document.timeline.currentTime ?? performance.now();
  function tick(now) {
    const p = clamp((now - then) / duration);
    const striking = plan && p * plan.duration < contactTime + (plan.hits - 1) * repeatTime + 285;
    if (now - previous >= ((cannon && p >= fireAt && p < 0.51) || striking ? 14 : 30) || p === 1) {
      draw(p);
      previous = now;
    }
    if (p < 1 && (!plan || striking)) frame = requestAnimationFrame(tick);
    else {
      canvas.remove();
      canvas.width = canvas.height = 1;
    }
  }
  tick(then);
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    canvas.width = canvas.height = 1;
  };
}
