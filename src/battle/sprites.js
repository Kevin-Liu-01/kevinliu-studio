import { size, cells, path, toNeutral, restCell, span, action } from './motion.js';
import { travelRows } from './travel.js';
import { meleeSteps } from './melee.js';
import launches from './launches.json';
// Vite emits hashed files. Reading the URL table doesn't fetch the roster.
const files = import.meta.glob(['./sheets/**/*.webp', './portraits/**/*.webp', './travel/**/*.webp'], {
  eager: true,
  query: '?url',
  import: 'default',
});
const model = (f) => (f.id === 'princeton-td' ? 'td-' + (f.form || 'lab') : f.id);
export function source(f, side, folder = 'sheets') {
  const id = model(f);
  const dir = side === 'player' ? 'rear/' : '';
  return files[`./${folder}/${dir}${id}.webp`];
}
export function portrait(f, side = 'rival') {
  const src = source(f, side, 'portraits');
  return `<span aria-hidden="true" class="portrait" data-src="${src}" style="background-image:url('${src}')"></span>`;
}
export function sprite(f, side) {
  const src = source(f, side);
  return `<span class="figure" data-src="${src}" data-unit="${f.id}" data-model="${model(f)}" style="background-image:url('${src}')"></span>`;
}
export function leadToRest(el, ms, animate) {
  strip(el, span(toNeutral(visibleCell(el)), 0, 1), ms, animate);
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
  const [x, y, angle] = launches['claude-of-tanks'][side].ports.main[0];
  return {
    x: bounds.left - stage.left + bounds.width * (right ? x / 160 : 1 - x / 160),
    y: bounds.top - stage.top + bounds.height * (y / 128),
    angle: right ? angle : Math.PI - angle,
  };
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

export function strikePoses(el, side, plan, animate) {
  const image = new Image();
  image.src = source({ id: el.dataset.model }, side, 'travel');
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

// A pair of alternating cels lets the command arm sweep between the hand-drawn
// extremes while a continuous weight shift keeps the trainer's feet planted.
export function coach(el, rear, name, duration, animate) {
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
