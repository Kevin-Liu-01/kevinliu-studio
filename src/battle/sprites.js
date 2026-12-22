import { size, cells, path, toNeutral, restCell, span, action } from './motion.js';
import { coach } from './trainers.js';
import { travelRows } from './travel.js';
import { meleeSteps } from './melee.js';
// Vite emits hashed files. Reading the URL table doesn't fetch the roster.
const files = import.meta.glob(
  ['./sheets/**/*.webp', './portraits/**/*.webp', './travel/**/*.webp', './prints/**/*.webp', './people/**/*.webp'],
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
);
const model = (f) => (f.id === 'princeton-td' ? 'td-' + (f.form || 'lab') : f.id);
// A tall board puts the rival up the floor instead of across it, so each side
// has a second view that looks that way.
export function source(f, side, folder = 'sheets', layout = 'wide') {
  const id = model(f);
  const dir = (layout === 'tall' ? 'tall/' : '') + (side === 'player' ? 'rear/' : '');
  return files[`./${folder}/${dir}${id}.webp`];
}
// The gallery renders the full-size face once offline. Only inspection
// needs the larger print. Swapping teams can reuse the small one in cache.
export const printSource = (f, large = false) => files[`./prints/${large ? '' : 'small/'}${f.id}.webp`];
export function cardFace(f, large = false) {
  const src = printSource(f, large);
  return `<img class="print" src="${src}" width="189" height="264" alt="" draggable="false">`;
}
export const personSource = (id, layout) => files[`./people/${layout === 'tall' ? 'tall/' : ''}${id}.webp`];
export function portrait(f, side = 'rival', layout) {
  const src = source(f, side, 'portraits', layout);
  return `<span aria-hidden="true" class="portrait" data-src="${src}" style="background-image:url('${src}')"></span>`;
}
export function sprite(f, side, layout = 'wide') {
  const src = source(f, side, 'sheets', layout);
  return `<span class="figure" data-src="${src}" data-unit="${f.id}" data-model="${model(f)}" data-layout="${layout}" style="background-image:url('${src}')"></span>`;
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

function visibleCell(el) {
  const { backgroundPositionX: x, backgroundPositionY: y } = getComputedStyle(el);
  const index = (v) => Math.round((parseFloat(v) * (size - 1)) / 100);
  return index(y) * size + index(x);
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

function strip(el, steps, length, animate, onFinish, frames = spriteFrames) {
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

function spriteFrames(steps) {
  return steps.map(([offset, cell]) => ({ offset, backgroundPosition: position(cell), easing: 'step-end' }));
}

// Hold the final cel through the change to the result layout.
export function cheer(el, duration, animate) {
  animate(el, spriteFrames(action('win', visibleCell(el))), duration, 'linear');
}

export function strikePoses(el, side, plan, animate) {
  const image = new Image();
  image.src = source({ id: el.dataset.model }, side, 'travel', el.dataset.layout);
  const from = visibleCell(el);
  const frames = (steps) =>
    steps.map(([offset, cell, travel]) => ({
      offset,
      easing: 'step-end',
      backgroundImage: travel ? `url("${image.src}")` : el.style.backgroundImage,
      backgroundSize: travel ? '800% 300%' : '800% 800%',
      backgroundPosition: position(cell, size, travel ? travelRows : size),
    }));
  // The action clock never waits on the network. Until decode, follow the
  // same trajectory with the already-loaded idle and combat rows.
  const animation = strip(
    el,
    meleeSteps(plan, from, false),
    plan.duration,
    animate,
    () => settle(el, 0, animate),
    frames,
  );
  image
    .decode()
    .then(() => {
      if (animation && playing.get(el) === animation) animation.effect.setKeyframes(frames(meleeSteps(plan, from, true)));
    })
    .catch(() => {});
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

export function pose(side, name, length, animate, scope = document, hold = 0) {
  const zone = scope.querySelector(`[data-side="${side}"].sprite-pair, .side[data-side="${side}"]`);
  const el = zone.querySelector('.figure');
  if (!el) return;
  const steps = action(name, visibleCell(el), hold);
  // Return control as soon as the last cel lands. This leaves time to settle
  // into a newly acquired stance before the next command starts.
  const [end, last] = steps.at(-1);
  const clock = strip(
    el,
    steps.map(([offset, cell]) => [offset / end, cell]),
    length * end,
    animate,
    () => settle(el, last, animate),
  );
  if (name !== 'hurt' && name !== 'out') coach(zone.querySelector('.trainer'), side === 'player', name, length, animate);
  return clock;
}
