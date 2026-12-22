// Run against pnpm dev. Capture the game's own poses and attack effects offline.
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { FIGHTERS, STRUGGLE } from '../../vendor/battle/vendor/engine.js';
import { FORMS } from '../../public/battle/shared/forms.js';
import { attacks, signature } from '../../src/battle/attacks.js';

const { origin } = new URL(process.argv[2]);
const target = new URL('../../src/battle/moves/', import.meta.url);
const moves = new Map(FIGHTERS.flatMap(({ id, moves }) => moves.map((move) => [id + '.' + move.id, { id, move }])));
for (const [form, info] of Object.entries(FORMS['princeton-td'].forms)) {
  for (const move of Object.values(info.moves).flat()) {
    moves.set('princeton-td.' + move.id, { id: 'princeton-td', form, move, accent: info.accent });
  }
}
moves.set('reset', { id: 'jarhead', move: STRUGGLE });

// Keep the target just outside the crop for shots. For close combat, show
// the contact point. Support effects are centered on the caster.
function frame({ id, move, form }) {
  const { melee, path, n } = signature(id, move.id);
  const tier = form ? n : 0;
  if (move === STRUGGLE) return [[-200, 165, 290], [365, 170, 325], 620, 1];
  if (!move.power) return [[262, 175, 296], [525, 150, 320], 530 + n * 7, 1.43];
  if (melee) return [[65, 174, 362], [452, 155, 335 + tier * 7], 567 + n * 5, 1.22 + tier * 0.026];
  if (['scope', 'scan', 'click'].includes(path)) return [[191, 184, 345], [451, 145, 340], 385, 1.26];
  if (['salvo', 'rain', 'page'].includes(path) && move.id !== 'column-fire')
    return [[200, 204, 347], [489, 213, 330], path === 'salvo' ? 361 + tier * 4 : 389, 1.14];
  if (move.id === 'column-fire') return [[222, 165, 374], [474, 151, 312], 521, 1.16];
  if (move.id === 'sabot-round') return [[204, 176, 385], [540, 154, 325], 322, 1.18];
  if (move.hits) return [[205, 181, 363], [461, 160 + 9 * tier, 330], 478 + tier * 14, 1.12 + tier * 0.039];
  return [[218, 179, 358], [505, 173 + tier * 7, 315], 345 + n * 7, 1.22 + tier * 0.03];
}
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_CORE + '/index.mjs'));
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 352 } });
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  await page.route(origin + '/__capture', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!DOCTYPE html><style>
 @font-face{font-family:"Katagami Round";font-weight:900;src:url(/fonts/katagami-round-battle.woff2)}
 html{background:transparent}body{margin:0;width:480px;height:352px}
 .move-film{width:480px;height:352px;position:relative}
 .frame{height:100%;overflow:hidden;
 mask-image:linear-gradient(90deg,transparent,#000 9%);
 background:radial-gradient(ellipse at 68% 42%,color-mix(in srgb,var(--accent) 72%,#283e68),#101933 85%)}
 .sprite-pair{display:block;position:absolute;aspect-ratio:5/4;transform-origin:50% 87.5%}
 .figure{filter:drop-shadow(0 9px 6px #0d183770);display:block;position:absolute;inset:0;background-size:800% 800%;background-repeat:no-repeat;image-rendering:pixelated;transform-origin:50% 87.5%}
 [data-side=rival]{visibility:hidden}
 .particles{position:absolute;inset:0;height:100%;width:100%;z-index:6;image-rendering:pixelated}
 .ic{position:absolute;width:178px;color:#fff;top:87px;left:151px}
 </style><div class="frame"><div class="move-film"></div></div>`,
    }),
  );
  await page.goto(origin + '/__capture');
  await page.evaluate(async () => {
    const { sample } = await import('/src/battle/scene.js');
    const { sprite } = await import('/src/battle/sprites.js');
    const { icon } = await import('/src/battle/art.js');
    await document.fonts.load('900 22px "Katagami Round"');
    const stage = document.querySelector('.move-film');
    // Step the particle callbacks and Web Animations on one paused clock.
    const queue = new Map();
    let handle = 0,
      clear;
    window.requestAnimationFrame = (f) => {
      queue.set(++handle, f);
      return handle;
    };
    window.cancelAnimationFrame = (n) => queue.delete(n);
    window.capture = async ({ id, form, move, color, frame: [caster, target, ms, zoom] }) => {
      clear?.();
      stage.style.transform = '';
      queue.clear();
      document.body.style.setProperty('--accent', color);
      stage.innerHTML = ['player', 'rival']
        .map((side, i) => {
          const [x, y, w] = i ? target : caster;
          const style = 'width:' + w + 'px;left:' + (x - w / 2) + 'px;top:' + (y - w * 0.4) + 'px';
          return (
            '<span class="sprite-pair" data-side="' +
            side +
            '" style="' +
            style +
            '">' +
            sprite(i ? { id: 'jarhead' } : { id, form }, side) +
            '</span>'
          );
        })
        .join('');
      if (move.id === 'hard-reset') stage.insertAdjacentHTML('beforeend', icon('replay'));
      await Promise.all(
        [...stage.querySelectorAll('.figure')].map((el) => {
          const image = new Image();
          image.src = el.dataset.src;
          return image.decode();
        }),
      );
      const start = document.timeline.currentTime;
      clear = sample(stage, id, move, move.wght);
      const motion = stage.getAnimations({ subtree: true });
      for (const animation of motion) animation.pause();
      for (const t of [ms - 96, ms - 64, ms - 32, ms]) {
        for (const animation of motion) animation.currentTime = t;
        const next = [...queue.values()];
        queue.clear();
        for (const f of next) f(start + t);
      }
      // Freeze the strike before the optional travel sheet finishes decoding
      // and replaces the pose animation's keyframes.
      for (const animation of motion) {
        animation.commitStyles();
        animation.cancel();
      }
      stage.style.transform = 'scale(' + zoom + ')';
    };
  });
  const frames = new Map();
  for (const [key, entry] of moves) {
    await page.evaluate((args) => window.capture(args), {
      ...entry,
      color: entry.accent || attacks[entry.id][0],
      frame: frame(entry),
    });
    const bytes = await page.screenshot({ omitBackground: true });
    const tile = await sharp(bytes).resize(240, 176).webp({ quality: 82, effort: 4 }).toBuffer();
    frames.set(key, tile);
  }
  // Write together after capture so Vite updates cannot interrupt the run.
  await mkdir(target, { recursive: true });
  for (const [key, tile] of frames) await writeFile(new URL(key + '.webp', target), tile);
  console.log('Captured', frames.size, 'moves');
} finally {
  await browser.close();
}
