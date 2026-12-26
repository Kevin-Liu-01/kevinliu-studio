// The live renderer and the offline move prints use the same projectiles.
const { PI, cos, sin, max, round } = Math,
  tau = PI * 2;
export const white = '#fffbe8',
  ink = '#151d36',
  warm = '#ffd287';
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
export function effectBrush(ctx, icon, color, unit, weight = 600) {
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
  function stamp(x, y, s, rotation, i = 0, c = color, exposed = 32) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(s * unit, s * unit);
    switch (icon) {
      case 'bell':
        circle(warm, 0, -12, 4, 2);
        circle(ink, 0, 9, 5);
        poly('#ffb23b', -14, 9, -9, 1, -8, -8, 0, -12, 8, -8, 9, 1, 14, 9);
        line(white, 2, -6, 1, -5, -6, -2, -7);
        line(ink, 3, -14, 9, 14, 9);
        break;
      case 'echo':
        for (const r of [5, 10, 15]) circle(r === 10 ? white : c, 0, 0, r, 2);
        break;
      case 'wave':
        poly(c, -17, 11, -7, 1, -4, -10, 4, -14, 12, -11, 16, -4, 7, -6, 4, -1, 9, 6, 17, 11);
        line(white, 3, -15, 9, -7, 3, -3, -9, 4, -12, 11, -10);
        break;
      case 'tarmac':
        poly(ink, -18, 8, -8, -7, 3, 0, 10, -13, 18, -5, 7, 14, -5, 5);
        line(warm, 3, -18, 8, -8, -7, 3, 0, 10, -13, 18, -5);
        break;
      case 'wheel':
        circle(ink, 0, 0, 15);
        circle(c, 0, 0, 11, 4);
        for (let k = 0; k < 5; k++) line(white, 2, 0, 0, 10 * cos(k * tau / 5), 10 * sin(k * tau / 5));
        break;
      case 'marble':
        circle(ink, 0, 0, 14);
        circle(['#ff7732', c, '#fa4853'][i % 3], 0, 0, 12);
        circle(white, -4, -5, 4);
        break;
      case 'scramble':
        for (let k = 0; k < 9; k++) rect(k % 3 ? white : c, (k % 3 - 1) * 10 - 3, ((k / 3) | 0) * 10 - 12 - k % 4, 7, 7);
        break;
      case 'bounds':
        line(c, 3, -13, -10, 13, -10, 13, 10, -13, 10, -13, -10);
        for (const a of [-1, 1]) for (const b of [-1, 1]) rect(white, a * 13 - 3, b * 10 - 3, 6, 6);
        break;
      case 'patch':
        rect(ink, -15, -13, 30, 26);
        rect('#ff6c59', -11, -8, 8, 3);
        line('#65ffbf', 3, -11, 6, -3, 6);
        line('#65ffbf', 3, -7, 2, -7, 10);
        for (const y of [-8, 5]) rect(white, 1, y, 10, 3);
        break;
      case 'revert':
        line(c, 5, -9, -6, 6, -6, 12, 0, 12, 6, 6, 11, -4, 11);
        poly(white, -16, -6, -4, -15, -4, 3);
        break;
      case 'finding':
        poly(white, -16, -11, 16, -11, 16, 6, -4, 6, -10, 12, -10, 6, -16, 6);
        rect(ink, -11, -7, 12, 3);
        rect(c, 4, -7, 8, 3);
        line(c, 2, -11, 2, -8, -1, -5, 2, -2, -1, 1, 2, 4, -1, 7, 2, 10, -1);
        break;
      case 'bulb':
        circle(ink, 0, -4, 12);
        circle('#ffbb21', 0, -4, 10);
        line(white, 2, -5, -4, -1, 0, 5, -7);
        line(ink, 5, -4, 8, 4, 8, 0, 13);
        line(warm, 2, -4, 8, 4, 8);
        for (const s of [-1, 1]) line(warm, 2, 12 * s, -10, 16 * s, -14);
        break;
      case 'tell':
        poly('#732b88', -13, -13, 13, -13, 13, 9, 5, 9, 0, 15, -5, 9, -13, 9);
        label(['…', '—', '!', '//', '?'][i % 5], 18);
        break;
      case 'prompt':
        poly(ink, -16, -11, 16, -11, 16, 12, -16, 12);
        rect(c, -15, -11, 30, 4);
        line('#50ffd3', 3, -10, -3, -4, 2, -10, 7);
        line(white, 3, 0, 7, 9, 7);
        break;
      case 'imprint':
      case 'stamp': {
        const red = '#cd271d';
        const [base, stroke] = i % 2 ? [red, white] : [white, red];
        poly(stroke, -14, -14, 14, -14, 14, 14, -14, 14);
        rect(base, -12, -12, 24, 24);
        const y = (i % 3) - 1;
        line(stroke, 2.7, -3, -9, -9, -6, -9, 8, -3, 6);
        line(stroke, 2.7, -9, y, -3, y);
        line(stroke, 2.7, 1, 9, 1, -8, 9, -8, 9, 4 + y, 6, 4 + y);
        if (i % 3 === 2) line(stroke, 2, 5, -4, 5, 0);
        break;
      }
      case 'inkdrop':
        poly('#ee3225', 0, -16, 10, 1, 7, 9, 0, 12, -7, 9, -10, 1);
        line(white, 2, -6, 1, -3, -4);
        circle('#aa1e1c', 12, -6, 3);
        circle(c, -9, 12, 2);
        break;
      case 'seal':
        poly('#4cb68c', -7, 3, -8, -8, -5, -14, 5, -14, 8, -8, 7, 3);
        rect(warm, -7, -5, 14, 3);
        poly('#e1332a', -13, 3, 13, 3, 13, 12, -13, 12);
        rect(white, -11, 6, 22, 2);
        break;
      case 'ratio':
        poly('#322624', -16, -10, 16, -10, 16, 10, -16, 10);
        line(warm, 1.6, 4, -10, 4, 10, 4, 2, 16, 2, 9, 2, 9, 10);
        ctx.beginPath();
        ctx.moveTo(-16, 10);
        ctx.bezierCurveTo(-16, -15, 16, -14, 16, 2);
        ctx.bezierCurveTo(16, 13, 4, 11, 4, 4);
        ctx.bezierCurveTo(4, 0, 10, -1, 10, 4);
        ctx.strokeStyle = '#ffdb48';
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
      case 'wordmark':
        label('AUREMATICA'[i % 10], 26);
        break;
      case 'photo':
        poly(white, -15, -12, 15, -12, 15, 12, -15, 12);
        rect(i % 2 ? '#166579' : '#b04934', -12, -9, 24, 15);
        circle(warm, 5, -5, 3);
        poly(ink, -11, 5, -4, -3, 3, 3, 8, -1, 12, 5);
        break;
      case 'duotone':
        circle(ink, 0, 0, 14);
        circle(warm, 0, 0, 14, 2);
        ctx.beginPath();
        ctx.arc(0, 0, 12, PI / 2, PI * 1.5);
        ctx.fillStyle = white;
        ctx.fill();
        circle(warm, 4, 0, 3);
        break;
      case 'shard': {
        const gem = ['#8fe5fc', '#c56bff', '#77ff92', '#ff7ab4', '#409dff', '#ffbd35'][i % 6];
        poly(gem, -14, -4, -7, -12, 7, -12, 14, -4, 0, 13);
        line(white, 2, -12, -4, 12, -4, 5, -4, 0, 10, -5, -4, 0, -10);
        break;
      }
      case 'gate':
        circle(ink, 0, 0, 15);
        circle(c, 0, 0, 12, 4);
        for (let j = 0; j < 8; j++) circle(j % 2 ? warm : white, 12 * cos((j * PI) / 4), 12 * sin((j * PI) / 4), 1.7);
        poly(warm, -4, -15, 4, -15, 0, -6);
        poly(white, 0, -5, 5, 1, 0, 7, -5, 1);
        break;
      case 'rarity':
        poly(ink, -13, -13, 13, -13, 13, 13, -13, 13);
        for (let j = 0; j < 4; j++) rect(j === i % 4 ? white : c, -10 + 5 * j, 3 - j * 4, 4, 7 + j * 4);
        break;
      case 'coffer':
        poly('#7826af', -14, -6, -10, -11, 10, -11, 14, -6, 14, 11, -14, 11);
        rect(warm, -13, -3, 26, 4);
        rect(warm, -10, -9, 3, 19);
        rect(warm, 7, -9, 3, 19);
        poly(white, 0, -6, 5, -1, 0, 5, -5, -1);
        break;
      case 'vault':
        circle(ink, 0, 0, 15);
        circle('#dd3527', 0, 0, 13);
        circle(ink, 0, 0, 9, 2);
        for (let j = 0; j < 3; j++) {
          const a = ((j + i * 0.33) * tau) / 3;
          line(white, 2, 0, 0, 10 * cos(a), 10 * sin(a));
        }
        circle(ink, 0, 0, 4);
        circle(warm, 0, 0, 2);
        break;
      case 'poster':
        poly(i % 2 ? '#ff559c' : '#68efce', -10, -14, 10, -14, 10, 14, -10, 14);
        circle(warm, 0, -5, 6);
        for (let j = 0; j < 6; j++) rect((j + i) % 2 ? ink : white, -9 + 6 * (j % 3), 1 + 6 * Math.floor(j / 3), 6, 6);
        break;
      case 'espresso':
        circle(white, 10, 1, 5, 3);
        poly(white, -13, -5, 9, -5, 6, 7, 1, 10, -6, 10, -11, 7);
        rect('#874729', -11, -5, 19, 3);
        line(warm, 3, -14, 12, 11, 12);
        for (const x of [-6, 1]) line(white, 2, x, -9, x + 2, -12, x, -15);
        break;
      case 'browser':
        poly(white, -16, -12, 16, -12, 16, 12, -16, 12);
        rect(ink, -15, -11, 30, 5);
        rect(c, -12, -3, 10, 12);
        for (let j = 0; j < 3; j++) rect(ink, 1, -3 + j * 5, 11 - j * 2, 2);
        break;
      case 'shell':
      case 'rocket':
        if (exposed < 32) {
          ctx.beginPath();
          ctx.rect(17 - exposed, -12, exposed, 24);
          ctx.clip();
        }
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
          for (let j = 0; j < 4; j++)
            rect(j === i % 4 ? c : ink, -11 + 12 * (j % 2), -8 + 9 * Math.floor(j / 2), 10, 7);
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
  return { line, poly, circle, rect, stamp };
}
