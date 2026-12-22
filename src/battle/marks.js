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
