// PLAYWRIGHT_CORE=/path/to/playwright-core node scripts/arena/capture-moves.js
// Compose each attack at print resolution. These are the same marks the
// renderer draws over the field, without either fighter obscuring the effect.
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { attacks, signature, specials } from '../../src/battle/attacks.js';

// When two moves share a trajectory, isolate different moments of the effect.
const variants = {
  'tail-latency': 'echo',
  'block-of-five': 'five',
  'agent-skills': 'branch',
  'wave-schedule': 'wave',
  'improved-cannon': 'burst',
  'heavy-cannon': 'slam',
  'gatling-gun': 'track',
  flamethrower: 'flame',
  'armored-troops': 'guard',
  'elite-guard': 'split',
  'centaur-stables': 'track',
  'royal-cavalry': 'salvo',
  'enhanced-slowing': 'pulse',
  'arcane-library': 'orbit',
  'eq-smasher': 'slam',
  blizzard: 'rain',
  'siege-mortar': 'ballistic',
  'grand-mortar': 'burst',
  'ember-foundry': 'rise',
  'enhanced-zapper': 'split',
  'tesla-coil': 'orbit',
  'focused-beam': 'beam',
  'chain-lightning': 'chain',
  resonance: 'braid',
  forte: 'slam',
  'shockwave-siren': 'burst',
  'symphony-hall': 'rise',
  'popular-dues': 'rain',
  'grand-dues': 'burst',
  'investment-bank': 'grid',
  'recruitment-center': 'rise',
};
// Distinguish the tower's basic attacks from the upgrade branches,
// including the tower utilities that all raise the same shield.
const accents = {
  'inline-flags': '#ff315d',
  'why-and-fix': '#ffb721',
  'ai-tells': '#c650ff',
  'seal-script': '#ed3032',
  'thirty-styles': '#ff7943',
  'seal-paste': '#e82d4d',
  'press-again': '#3cb995',
  'golden-grid': '#ffae27',
  'spiral-wordmark': '#df7e10',
  'collection-index': '#40c7de',
  'paper-and-ink': '#8f90ff',
  'crate-opening': '#48cffe',
  'portal-summon': '#a341fc',
  'add-boxes': '#ffb543',
  hackheist: '#fc392e',
  retrohacks: '#ff63ca',
  coffeehacks: '#ff9a42',
  'boss-wave': '#fc4ea6',
  'fluid-cover': '#0fecdf',
  'gatling-gun': '#ffb447',
  'centaur-stables': '#50e59a',
  'eq-smasher': '#748dff',
  'grand-mortar': '#ff4b7b',
  forte: '#c069ff',
  'shockwave-siren': '#4f93ff',
  'symphony-hall': '#f961cb',
  'ember-foundry': '#ff592c',
  'enhanced-zapper': '#feea53',
  'royal-cavalry': '#38b7ff',
  'tesla-coil': '#a37cff',
  'arcane-library': '#35eaff',
  traverse: '#ffb434',
  'dinky-guard': '#64e29a',
  'quiet-hours': '#6087fe',
  capacitor: '#faff42',
  tuning: '#f66dda',
  crescendo: '#ff809d',
};
const entries = Object.entries(attacks).flatMap(([id, [, moves]]) =>
  [...Object.keys(moves), ...(specials[id] ? [specials[id].split(' ')[0]] : [])].map((key) => {
    const recipe = signature(id, key);
    return { name: id + '.' + key, ...recipe, path: variants[key] || recipe.path, accent: accents[key] };
  }),
);
entries.push({ name: 'reset', path: 'reset', icon: '', color: '#77eaff', n: 1 });

function draw({ path, icon, color, n, accent }) {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 528;
  const ctx = c.getContext('2d');
  ctx.scale(3, 3);
  ctx.translate(142, 88);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const { PI, cos, sin } = Math;
  const tau = 2 * PI;
  const hues = {
    ballistic: '#ffab33',
    scope: '#ff4555',
    shield: '#27e9dc',
    salvo: '#ff6244',
    pulse: '#30cfff',
    click: '#ffbc40',
    braid: '#b385ff',
    type: '#43ffc1',
    orbit: '#ffaf3c',
    dash: '#ff4b59',
    slam: '#ff842f',
    page: '#5e9aff',
    rise: '#49ed94',
    network: '#00dafa',
    grid: '#886fff',
    rainbow: '#fd7acc',
    track: '#ff525d',
    shrink: '#00e7cb',
    sort: '#48d2fb',
    rewind: '#b695ff',
    scan: '#46fc91',
    split: '#fa559b',
    curve: '#ffcd51',
    vortex: '#8b60ff',
    rain: '#5282ff',
    beam: '#72ffff',
    flame: '#ff6534',
    chain: '#fad34b',
    burst: '#ff5a30',
    guard: '#759cff',
    reset: '#61edff',
    echo: '#25edff',
    five: '#ffab2c',
    branch: '#60ffa1',
    wave: '#b283ff',
  };
  const hue = accent || hues[path];
  if (!hue) throw Error(path);
  const { circle, line, stamp } = window.effectBrush(
    ctx,
    path === 'flame' ? 'fire' : icon === '+/-' ? '+−' : icon,
    color,
    1,
  );
  const white = '#fffde6';
  function glow(x, y, r, from, to) {
    const ramp = ctx.createRadialGradient(x, y, 0, x, y, r);
    ramp.addColorStop(0, from);
    ramp.addColorStop(1, to);
    ctx.fillStyle = ramp;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function rotate(a, paint) {
    ctx.save();
    ctx.rotate(a);
    paint();
    ctx.restore();
  }
  function spoke(a, r, w = 2, inner = 0, tint = white) {
    rotate(a, () => line(tint, w, inner, 0, r, 0));
  }
  function shine(x, y, r) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(x, y, r, hue + 'be', hue + '00');
    ctx.restore();
  }
  function hit(x, y, s, angle = 0, i = 0, tint = color) {
    shine(x, y, s * 25);
    if (['key', 'glass', 'cloud', 'gear', 'weight', 'flag', 'candle', 'mic', 'sine'].includes(icon))
      circle('#0c1534ba', x, y, 16 * s);
    stamp(x, y, s, angle, i, tint);
  }
  function arc(r, a, b, w, tint) {
    ctx.beginPath();
    ctx.arc(0, 0, r, a, b);
    ctx.strokeStyle = tint;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  function trail(x, y, a, s, i) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(s, s);
    for (let j = -2; j <= 2; j++) {
      const k = j * 6;
      line(hue + '80', 9, -155, k * 1.65, -9, k);
      line(j ? color : white, j ? 2 : 6, -118 + 7 * j, k * 1.65, -9, k);
    }
    hit(0, 0, 2.1, icon === 'fire' ? PI / 2 : 0, i);
    ctx.restore();
  }
  ctx.fillStyle = '#0c1534';
  ctx.fillRect(-142, -88, 240, 176);
  glow(5, -8, 143, hue + 'bd', hue + '00');
  glow(-25, 57, 115, color + '57', color + '00');
  // Broken rays and glints sit behind the silhouette, never on the text.
  for (let i = 0; i < 31; i++) {
    const a = i * 2.4 + n * 0.55,
      r = 42 + ((i * 53 + n * 9) % 69);
    spoke(a, r + 7 + (i % 4) * 5, i % 4 === 1 ? 2 : 1, r, i % 3 === 0 ? white + 'a0' : hue + '87');
  }
  switch (path) {
    case 'echo':
      // Delayed checkpoints trail the leading stopwatch.
      for (let i = 3; i >= 0; i--) {
        ctx.globalAlpha = 1 - 0.24 * i;
        hit(17 - i * 31, -10 + i * 9, 3.1 - i * 0.46);
      }
      arc(69, -1.2, 1.3, 5, white);
      arc(78, -0.8, 0.75, 3, hue);
      break;
    case 'five':
      for (let i = 0; i < 4; i++) {
        const a = PI * (i / 2 + 0.25);
        spoke(a, 77, 4, 0, hue);
        hit(cos(a) * 72, sin(a) * 72, 1.42);
      }
      hit(0, 0, 2.53, -0.2);
      break;
    case 'branch':
      for (let i = -1; i <= 1; i++) {
        line(white, 4, -43, 0, 8, 0, 8, 58 * i, 40, 58 * i);
        hit(46, 58 * i, 1.38);
      }
      hit(-46, 0, 2.26, -0.12);
      break;
    case 'wave':
      for (let i = -1; i <= 1; i++) {
        line(white, 4, 57 * i - 17, 94, 57 * i - 17, -45 + 35 * i * i);
        hit(57 * i, -31 + 35 * i * i, i ? 1.45 : 2.3);
      }
      break;
    case 'ballistic':
    case 'flame':
      if (n > 1 && icon !== 'shell') {
        trail(-24, -42, -0.4, 0.56, 1);
        trail(30, 34, -0.43, 0.54, 2);
      }
      trail(8, -4, -0.46, 1.44, 0);
      break;
    case 'track':
    case 'salvo':
    case 'rain': {
      const rain = path === 'rain',
        angle = rain ? 2.04 : path === 'track' ? -0.11 : -0.68;
      rotate(rain ? 0.44 : angle, () => {
        const count = path === 'track' ? Math.min(3, n) : Math.min(5, n);
        for (let i = 0; i < count; i++) {
          const off = (i - (count - 1) / 2) * Math.min(42, 148 / count);
          const lead = 25 - Math.abs(off) * 0.59;
          trail(
            rain ? off : lead,
            rain ? lead : off,
            rain ? PI / 2 : 0,
            (count === 3 ? 0.94 : 0.77) - Math.abs(off) / 410,
            i,
          );
        }
      });
      break;
    }
    case 'scope':
    case 'click':
    case 'scan':
      if (path === 'scan') {
        for (let i = -4; i <= 4; i++) line(hue + '73', 1, -59, i * 12, 59, i * 12);
        for (let i = 0; i < 4; i++) rotate((i * PI) / 2, () => line(white, 5, 28, 58, 58, 58, 58, 28));
        line(hue, 8, -94, 26, 86, 26);
        line(white, 2, -94, 26, 86, 26);
      } else {
        circle(hue, 0, 0, 66, 4);
        circle(white, 0, 0, 57, 2);
        for (let i = 0; i < 24; i++)
          spoke((i * tau) / 24, i % 6 ? 65 : 94, i % 6 ? 2 : 4, i % 6 ? 59 : 39, i % 6 ? hue : white);
      }
      hit(0, 0, path === 'click' ? 3 : 2.3, icon === 'pointer' ? -0.13 : 0);
      break;
    case 'shield':
    case 'guard': {
      const p = [0, -64, 54, -43, 48, 15, 33, 43, 0, 68, -33, 43, -48, 15, -54, -43, 0, -64];
      ctx.beginPath();
      for (let j = 0; j < p.length; j += 2) ctx.lineTo(p[j], p[j + 1]);
      ctx.fillStyle = '#102854c9';
      ctx.fill();
      line(hue, 12, ...p);
      line(white, 3, ...p);
      hit(0, -4, 2.36);
      break;
    }
    case 'pulse':
      for (const r of [42, 55, 69, 84])
        for (const a of [0, PI]) arc(r, a - 1, a + 1, 5 - r / 28, r === 55 ? white : hue);
      line(white, 2, -140, 0, 97, 0);
      hit(0, 0, 2.64);
      break;
    case 'braid':
    case 'curve':
    case 'rainbow': {
      const rainbow = path === 'rainbow',
        curve = path === 'curve';
      const colors = rainbow ? ['#ff496a', '#ffab40', '#ffe369', '#42ff97', '#5fecff', '#bd85ff'] : [hue, color, white];
      colors.forEach((tint, i) => {
        const xy = [];
        for (let x = -144; x < 111; x += 3) {
          const y = rainbow
            ? -0.45 * x + 15 * (i - 2.5)
            : curve
              ? 0.004 * x * x + 24 * (i - 1)
              : 39 * sin(x * 0.038 + i * 2.094);
          xy.push(x, y);
        }
        line(tint, rainbow ? 10 : 4, ...xy);
      });
      hit(4, 0, 2.52, curve ? 0.42 : -0.17);
      break;
    }
    case 'dash':
    case 'split':
    case 'slam':
    case 'burst': {
      if (path === 'split' || path === 'dash') {
        for (const a of path === 'split' ? [-0.78, 0.78] : [-0.8, -0.68, -0.56])
          rotate(a, () => {
            const y = path === 'dash' ? (a + 0.68) * 214 : 0;
            line(hue, 14, -148, y, 140, y);
            line(white, 5, -148, y, 140, y);
          });
        if (path === 'split') {
          hit(-39, 1, 1.56, -0.2);
          hit(38, -1, 1.56, 0.2, 1);
          break;
        }
      } else {
        for (let i = 0; i < 15; i++) {
          const a = (tau * i) / 15;
          spoke(a, 66 + ((i * 35) % 53), 12, 13, hue);
          spoke(a, 53 + ((i * 35) % 42), 4, 18, white);
        }
        if (path === 'burst') circle(white, 0, 0, 60, 3);
      }
      hit(0, 0, 3.02, path === 'slam' ? 0.44 : -0.36);
      break;
    }
    case 'network':
    case 'chain':
    case 'beam': {
      if (path === 'beam') {
        rotate(-0.5, () => {
          line(hue, 36, -172, 0, 150, 0);
          line(white, 15, -172, 0, 150, 0);
        });
      } else
        for (let i = 0; i < Math.min(7, n + 2); i++) {
          const a = (i * tau) / Math.min(7, n + 2) + 0.21;
          rotate(a, () => {
            const pts = [0, 0, 30, -11, 36, 6, 61, -3, 86, 4];
            line(hue, 11, ...pts);
            line(white, 3, ...pts);
            circle(hue, 61, -3, 9);
            circle(white, 61, -3, 5);
          });
        }
      hit(0, 0, 2.7);
      break;
    }
    case 'orbit':
    case 'vortex':
    case 'rewind':
    case 'reset':
      if (path === 'rewind' || path === 'reset') {
        for (const a of [0, PI]) {
          arc(56, a + 0.33, a + 2.86, 9, white);
          rotate(a + 0.35, () => line(white, 9, 27, 15, 56, 0, 70, 23));
        }
        if (path === 'reset') line(hue, 9, 0, -22, 0, 15);
        else hit(0, 0, 1.99);
        break;
      }
      for (let j = 0; j < 3; j++) {
        const count = Math.min(6, n);
        rotate(j * 0.79, () => {
          ctx.scale(1, path === 'orbit' ? 0.53 : 0.79);
          arc(68 - j * 7, 0, tau, 3, j === 0 ? white : hue);
        });
        const a = (j * tau) / 3 + 0.4;
        stamp(61 * cos(a), 61 * sin(a), 0.87, a, count - j);
      }
      hit(0, 0, 2.26, -0.18);
      break;
    case 'grid':
    case 'sort':
    case 'type': {
      const grid = path === 'grid',
        type = path === 'type';
      const cols = grid && n > 4 ? 3 : 2,
        rows = type ? 1 : grid ? cols : 3;
      rotate(type ? -0.21 : grid ? 0.11 : -0.08, () => {
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const x = (i - (cols - 1) / 2) * (type ? 67 : rows === 3 ? 46 : 65) + (grid || type ? 0 : (j - 1) * 20),
              y = (j - (rows - 1) / 2) * (rows === 3 ? 46 : 61);
            if (type) {
              ctx.fillStyle = '#07142eca';
              ctx.fillRect(x - 30, -39, 60, 78);
              line(hue, 5, x - 27, 38, x + 27, 38);
            }
            hit(x, y, type ? 1.87 : rows === 3 ? 1.14 : 1.58, 0, j * cols + i, (i + j) % 2 ? hue : color);
          }
      });
      break;
    }
    case 'page':
    case 'shrink':
      for (let j = 0; j < 3; j++)
        hit((j - 1) * 24, (j - 1) * 19, 2.2 - j * (path === 'shrink' ? 0.51 : 0.07), (j - 1) * 0.41, j);
      break;
    case 'rise':
      for (let i = -3; i <= 3; i++) line(i % 2 ? hue : white, 2, i * 21, 103, i * 21, -58 + ((i * i * 17) % 73));
      hit(0, -6, 2.75);
      break;
  }
  const fade = ctx.createLinearGradient(-142, 0, -97, 0);
  fade.addColorStop(0, 'transparent');
  fade.addColorStop(1, '#fff');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(-142, -88, 240, 176);
  return c.toDataURL();
}
const printed = (png) =>
  sharp(Buffer.from(png.split(',')[1], 'base64'))
    .resize(240, 176)
    .webp({ quality: 78 })
    .toBuffer();
// A picture rendered in the card's own scene (scripts/art/moves) replaces the drawing. It prints at two pixels to each
// pixel of the card page and takes the same fade on the left.
async function rendered(file) {
  const fade = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="264"><linearGradient id="f"><stop stop-opacity="0"/><stop offset="${45 / 240}"/></linearGradient><rect width="360" height="264" fill="url(#f)"/></svg>`;
  const image = await sharp(file).resize(360, 264).ensureAlpha().composite([{ input: Buffer.from(fade), blend: 'dest-in' }]).png().toBuffer();
  for (let quality = 78; ; quality -= 4) {
    const tile = await sharp(image).webp({ quality, alphaQuality: 80, effort: 6, smartSubsample: true }).toBuffer();
    if (tile.length < 15 * 1024) return tile;
  }
}
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  const host = 'http://moves.local';
  const local = {
    '/marks.js': new URL('../../src/battle/marks.js', import.meta.url),
    '/font.woff2': new URL('../../public/fonts/katagami-round-battle.woff2', import.meta.url),
  };
  await page.route('**/*', (r) => {
    const f = local[new URL(r.request().url()).pathname];
    return f
      ? r.fulfill({ path: fileURLToPath(f) })
      : r.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><style>@font-face{font-family:"Katagami Round";font-weight:900;src:url(/font.woff2)}</style>',
        });
  });
  await page.goto(host);
  await page.evaluate(async () => {
    window.effectBrush = (await import('/marks.js')).effectBrush;
    await document.fonts.load('900 22px "Katagami Round"');
  });
  const ids = process.argv.slice(2);
  const selected = entries.filter(({ name }) => !ids.length || ids.includes(name.split('.')[0]));
  for (const entry of selected) {
    const own = new URL('../art/moves/' + entry.name + '.webp', import.meta.url);
    const tile = await (existsSync(own) ? rendered(fileURLToPath(own)) : printed(await page.evaluate(draw, entry)));
    await writeFile(new URL('../../src/battle/moves/' + entry.name + '.webp', import.meta.url), tile);
  }
  console.log('Printed', selected.length, 'moves');
} finally {
  await browser.close();
}
