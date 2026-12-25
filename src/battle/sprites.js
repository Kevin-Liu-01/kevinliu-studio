import { size, cells, path, toNeutral, restCell, span, action, moveCell, sheetRows } from './motion.js';
import { sheetMoves } from './attacks.js';
import { coach } from './trainers.js';
import { stride, travelRows } from './travel.js';
import { meleeSteps } from './melee.js';
import { folder as viewFolder } from './facing.js';
// Vite emits hashed files. Reading the URL table doesn't fetch the roster.
const files = import.meta.glob(
  ['./sheets/**/*.webp', './portraits/**/*.webp', './travel/*.webp', './prints/**/*.webp', './people/**/*.webp'],
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
);
const model = (f) => (f.id === 'princeton-td' ? 'td-' + (f.form || 'lab') : f.id);
// Both sides and all formations share one on-demand turn cycle per model.
export function source(f, side, folder = 'sheets', layout = 'wide') {
  const id = model(f);
  const dir = folder === 'travel' ? '' : viewFolder(layout, side);
  return files[`./${folder}/${dir}${id}.webp`];
}
// The gallery renders the full-size face once offline. Only inspection
// needs the larger print. Swapping teams can reuse the small one in cache.
export const printSource = (f, large = false, prints = globalThis.CARD_PRINTS) =>
  prints?.[f.id]?.[large ? 'full' : 'small'] ?? files[`./prints/${large ? '' : 'small/'}${f.id}.webp`];
export function cardFace(f, large = false) {
  const src = printSource(f, large);
  return `<img class="print" data-print="${f.id}" src="${src}" width="189" height="264" alt="" draggable="false">`;
}
export const personSource = (id, layout) => files[`./people/${viewFolder(layout)}${id}.webp`];
export function portrait(f, side = 'rival', layout) {
  const src = source(f, side, 'portraits', layout);
  return `<span aria-hidden="true" class="portrait" data-src="${src}" style="background-image:url('${src}')"></span>`;
}
export function sprite(f, side, layout = 'wide') {
  const src = source(f, side, 'sheets', layout);
  const rows = sheetRows(sheetMoves(model(f)));
  return `<span class="figure" data-src="${src}" data-unit="${f.id}" data-model="${model(f)}" data-layout="${layout}" style="--pose-row:${100 / (rows - 1)}%;background-size:${size * 100}% ${rows * 100}%;background-image:url('${src}')"></span>`;
}
export function leadToRest(el, ms, animate, hold = 0) {
  const steps = span(toNeutral(visibleCell(el)), 0, ms / (ms + hold));
  if (hold) steps.push([1, 0]);
  strip(el, steps, ms + hold, animate);
}
export function openingArt() {
  const art = [...document.querySelectorAll('.figure,.trainer,.reserve .portrait')].map((el) => el.dataset.src);
  return [...new Set(art)].filter(Boolean).map((url) => {
    const img = new Image();
    img.src = url;
    return img;
  });
}

const position = (cell, columns = size, rows = columns) =>
  `${((cell % columns) * 100) / (columns - 1)}% ${(Math.floor(cell / columns) * 100) / (rows - 1)}%`;

export const rowsOf = (el) => sheetRows(sheetMoves(el.dataset.model));
const atCell = (el, cell) => position(cell, size, rowsOf(el));

function visibleCell(el) {
  const { backgroundPositionX: x, backgroundPositionY: y } = getComputedStyle(el);
  const index = (v, count) => Math.round((parseFloat(v) * (count - 1)) / 100);
  return index(y, rowsOf(el)) * size + index(x, size);
}

// Play the short arc from the *displayed* idle or held pose. The clock for
// breathing starts again only after the last recovery cel reaches neutral.
const playing = new WeakMap();
// WebKit delivers animationcancel after the next paint. Release the idle
// loop synchronously when Skip or a mode switch cuts an attack short.
export function cancelMotion(animation) {
  const el = animation.effect?.target;
  if (playing.get(el) === animation) {
    playing.delete(el);
    delete el.dataset.acting;
  }
  animation.cancel();
}

function strip(el, steps, length, animate, onFinish, frames = (s) => spriteFrames(s, el)) {
  playing.get(el)?.cancel();
  const animation = animate(el, frames(steps), length, 'linear', 'both');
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
  return animation;
}

function spriteFrames(steps, el, slot = -1) {
  return steps.map(([offset, cell]) => ({
    offset,
    backgroundPosition: atCell(el, moveCell(cell, slot)),
    easing: 'step-end',
  }));
}

// Hold the final cel through the change to the result layout.
export function cheer(el, duration, animate) {
  animate(el, spriteFrames(action('win', visibleCell(el)), el), duration, 'linear');
}

export function loadArt(src) {
  const img = new Image();
  img.src = src;
  const asset = { img, decoded: false };
  asset.ready = img.decode().then(
    () => {
      asset.decoded = true;
    },
    () => {},
  );
  return asset;
}

export function travelTile(cell) {
  return {
    backgroundSize: `${stride * 100}% ${travelRows * 100}%`,
    backgroundPosition: position(cell, stride, travelRows),
  };
}

// Only prepare confirmed melee attacks. A replacement or form change
// creates a new figure, so it can't pick up the previous model's sheet.
const prepared = new WeakMap();
export function prepareTravel(el, side) {
  if (!prepared.has(el)) prepared.set(el, loadArt(source({ id: el.dataset.model }, side, 'travel')));
  return prepared.get(el);
}

export function strikePoses(el, side, plan, animate, move) {
  const slot = sheetMoves(el.dataset.model).indexOf(move);
  const art = prepareTravel(el, side);
  prepared.delete(el);
  const from = visibleCell(el);
  const frames = (steps) =>
    steps.map(([offset, cell, travel]) => ({
      offset,
      easing: 'step-end',
      backgroundImage: travel ? `url("${art.img.src}")` : el.style.backgroundImage,
      ...(travel
        ? travelTile(cell)
        : {
            backgroundSize: el.style.backgroundSize,
            backgroundPosition: atCell(el, moveCell(cell, slot)),
          }),
    }));
  // The action clock never waits on the network. Until decode, follow the
  // same trajectory with the already-loaded idle and combat rows.
  const animation = strip(
    el,
    meleeSteps(plan, from, art.decoded),
    plan.duration,
    animate,
    () => settle(el, 0, animate),
    frames,
  );
  if (art.decoded || !animation) return;
  art.ready.then(() => {
    if (art.decoded && playing.get(el) === animation)
      animation.effect.setKeyframes(frames(meleeSteps(plan, from, true)));
  });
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
  el.style.backgroundPosition = atCell(el, restCell[name]);
  if (!changing) return;
  const route = toNeutral(source);
  if (source === 0) settle(el, source, animate);
  else strip(el, span(route, 0, 1), 120, animate, () => settle(el, 0, animate));
}

export function pose(side, name, length, animate, scope = document, { flight, tracking, move } = {}) {
  const zone = scope.querySelector(`[data-side="${side}"].sprite-pair, .side[data-side="${side}"]`);
  const el = zone.querySelector('.figure');
  if (!el) return;
  const slot = sheetMoves(el.dataset.model).indexOf(move);
  const steps = action(slot >= 0 && name !== 'cast' ? 'power' : name, visibleCell(el), flight);
  // Return control as soon as the last cel lands. This leaves time to settle
  // into a newly acquired stance before the next command starts.
  const [end, last] = steps.at(-1);
  const clock = strip(
    el,
    steps.map(([offset, cell]) => [offset / end, cell]),
    length * end,
    animate,
    () => settle(el, last, animate),
    (s) => spriteFrames(s, el, slot),
  );
  if (name !== 'hurt' && name !== 'out')
    coach(zone.querySelector('.trainer'), side === 'player', name, length, animate, 0, tracking);
  return clock;
}
