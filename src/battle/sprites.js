import { size, cells, path, toNeutral, restCell, span, action } from './motion.js';
import barrels from './muzzle.json';
// Vite emits hashed files. Reading the URL table doesn't fetch the roster.
const files = import.meta.glob(['./sheets/**/*.webp', './portraits/**/*.webp'], {
  eager: true,
  query: '?url',
  import: 'default',
});
function source(f, side, folder = 'sheets') {
  const id = f.id === 'princeton-td' ? 'td-' + (f.form || 'lab') : f.id;
  const dir = side === 'player' ? 'rear/' : '';
  return files[`./${folder}/${dir}${id}.webp`];
}
export function portrait(f, side = 'rival') {
  const src = source(f, side, 'portraits');
  return `<span aria-hidden="true" class="portrait" data-src="${src}" style="background-image:url('${src}')"></span>`;
}
export function sprite(f, side) {
  const src = source(f, side);
  return `<span class="figure" data-src="${src}" data-unit="${f.id}" style="background-image:url('${src}')"></span>`;
}
export async function prepareSprite(f, side) {
  const img = new Image();
  img.src = source(f, side);
  try {
    await img.decode();
  } catch {
    /* CSS still loads the sprite if decode was interrupted. */
  }
}
export function openingArt() {
  const art = [...document.querySelectorAll('.figure,.trainer,.reserve .portrait')].map((el) => el.dataset.src);
  return [...new Set(art)].filter(Boolean).map((url) => {
    const img = new Image();
    img.src = url;
    return img;
  });
}

export function barrel(bounds, stage, side) {
  const right = side === 'player';
  const muzzle = barrels[side];
  return {
    x: bounds.left - stage.left + bounds.width * (right ? muzzle.x : 1 - muzzle.x),
    y: bounds.top - stage.top + bounds.height * muzzle.y,
    angle: right ? muzzle.angle : Math.PI - muzzle.angle,
  };
}

const position = (cell, columns = size) =>
  `${((cell % columns) * 100) / (columns - 1)}% ${(Math.floor(cell / columns) * 100) / (columns - 1)}%`;

function visibleCell(el) {
  const { backgroundPositionX: x, backgroundPositionY: y } = getComputedStyle(el);
  const index = (v) => Math.round((parseFloat(v) * (size - 1)) / 100);
  return index(y) * size + index(x);
}

// Play the short arc from the *displayed* idle or held pose. The clock for
// breathing starts again only after the last recovery cel reaches neutral.
const playing = new WeakMap();
function strip(el, steps, length, animate, onFinish) {
  playing.get(el)?.cancel();
  const animation = animate(
    el,
    steps.map(([offset, cell]) => ({
      offset,
      backgroundPosition: position(cell),
      easing: 'step-end',
    })),
    length,
    'linear',
    'both',
  );
  if (!animation) return;
  playing.set(el, animation);
  el.dataset.acting = '';
  function end() {
    if (playing.get(el) !== animation) return false;
    playing.delete(el);
    delete el.dataset.acting;
    return true;
  }
  animation.addEventListener('cancel', end, { once: true });
  animation.addEventListener(
    'finish',
    () => {
      if (end()) {
        animation.cancel();
        onFinish?.();
      }
    },
    { once: true },
  );
}

function settle(el, source, animate) {
  const cell = restCell[el.dataset.rest];
  if (!cell || source === cell) return;
  const route =
    cell === restCell.down ? [...path(...cells.hit), ...path(...cells.fall)] : toNeutral(cell).reverse().slice(1);
  strip(el, span([source, ...route], 0, 1), cell === restCell.down ? 370 : 155, animate);
}

export function stance(el, name, animate) {
  if (el.dataset.rest === name) return;
  const changing = el.dataset.rest && !playing.has(el) && animate;
  const source = changing ? visibleCell(el) : 0;
  el.dataset.rest = name;
  el.style.backgroundPosition = position(restCell[name]);
  if (!changing) return;
  const route = toNeutral(source);
  if (source === 0) settle(el, source, animate);
  else strip(el, span(route, 0, 1), 120, animate, () => settle(el, 0, animate));
}

// A pair of alternating cels lets the command arm sweep between the hand-drawn
// extremes while a continuous weight shift keeps the trainer's feet planted.
function coach(el, rear, name, duration, animate) {
  if (!el) return;
  const hurt = name === 'hurt' || name === 'out';
  const frames = hurt
    ? rear
      ? [12, 14, 12]
      : [0, 7, 0]
    : rear
      ? [12, 14, 15, 13, 12]
      : name === 'cast' || name === 'enter'
        ? [0, 5, 6, 4, 0]
        : [0, 10, 11, 1, 0];
  const times = hurt ? [0, 0.15, 0.68] : [0, 0.1, 0.235, 0.405, 0.655];
  const keys = [[], []];
  for (const [i, cell] of frames.entries()) {
    const start = times[i],
      end = start + (i === 0 ? 0 : hurt ? 0.11 : 0.055);
    const here = keys[i % 2],
      other = keys[1 - (i % 2)];
    const backgroundPosition = position(cell, 4);
    if (i) {
      const previous = position(frames[i - 1], 4);
      other.push(
        { offset: start, backgroundPosition: previous, opacity: 1 },
        { offset: end, backgroundPosition: previous, opacity: 0 },
      );
      here.push({ offset: start, backgroundPosition, opacity: 0 });
    }
    here.push({ offset: end, backgroundPosition, opacity: 1 });
  }
  for (const [i, layer] of Array.from(el.children).entries()) {
    animate(layer, keys[i], duration, 'linear');
  }
  const direction = rear ? 1 : -1;
  animate(
    el,
    [
      { transform: 'none' },
      { transform: `rotate(${-direction * (hurt ? 6 : 3)}deg) scaleY(.972)`, offset: 0.19, easing: 'ease-in-out' },
      { transform: `rotate(${direction * (hurt ? 1 : 4)}deg)`, offset: 0.36, easing: 'ease-in-out' },
      { transform: 'none', offset: 0.86 },
      { transform: 'none' },
    ],
    duration,
    'linear',
  );
}

export function pose(side, name, length, animate, scope = document) {
  const zone = scope.querySelector(`[data-side="${side}"].sprite-pair, .side[data-side="${side}"]`);
  const el = zone.querySelector('.figure');
  if (!el) return;
  const steps = action(name, visibleCell(el));
  // Return control as soon as the last cel lands. This leaves time to settle
  // into a newly acquired stance before the next command starts.
  const [end, last] = steps.at(-1);
  strip(
    el,
    steps.map(([offset, cell]) => [offset / end, cell]),
    length * end,
    animate,
    () => settle(el, last, animate),
  );
  coach(zone.querySelector('.trainer'), side === 'player', name, length, animate);
}
