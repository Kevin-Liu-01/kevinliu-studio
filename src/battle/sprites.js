// Vite emits hashed files. Reading the URL table doesn't fetch the roster.
import portraits from './portraits.webp?url';
const files = import.meta.glob('./sheets/*.webp', { eager: true, query: '?url', import: 'default' });
const slots = Object.keys(files).sort();
const key = (f) => `./sheets/${f.id === 'princeton-td' ? 'td-' + (f.form || 'lab') : f.id}.webp`;
export function portrait(f) {
  const n = slots.indexOf(key(f));
  return `<span aria-hidden="true" class="portrait" style="background-image:url('${portraits}');background-position:${((n % 8) * 100) / 7}% ${(Math.floor(n / 8) * 100) / 3}%"></span>`;
}
export function sprite(f) {
  const src = files[key(f)];
  return `<span class="figure" data-src="${src}" data-unit="${f.id}" style="background-image:url('${src}')"></span>`;
}
export function openingArt() {
  const art = [...document.querySelectorAll('.figure,.trainer')].map((el) => el.dataset.src);
  return [...new Set([portraits, ...art])].filter(Boolean).map((url) => {
    const img = new Image();
    img.src = url;
    return img;
  });
}

// Hold each cel until the next one. The idle animation underneath takes over on finish or Skip.
function strip(el, frames, length, animate, cols) {
  if (!el) return;
  animate(
    el,
    frames.map((cell, i) => ({
      offset: i / (frames.length - 1),
      easing: 'steps(1, end)',
      backgroundPosition: `${((cell % cols) * 100) / (cols - 1)}% ${(Math.floor(cell / cols) * 100) / 3}%`,
    })),
    length,
    'linear',
  );
}
const poses = {
  // fighter, trainer facing away, trainer facing forward
  cast: [
    [6, 7, 8, 8, 9, 10, 11, 0],
    [12, 14, 14, 15, 15, 13, 13, 12],
    [0, 5, 5, 6, 6, 4, 4, 0],
  ],
  guard: [
    [12, 13, 13, 13, 12, 0],
    [12, 14, 13, 13, 12],
    [1, 10, 11, 11, 1],
  ],
  support: [
    [6, 7, 22, 23, 22, 11, 0],
    [12, 14, 15, 13, 12],
    [2, 10, 10, 11, 2],
  ],
  hurt: [
    [14, 15, 15, 16, 0],
    [12, 14, 14, 12],
    [0, 7, 7, 1],
  ],
  out: [
    [14, 15, 19, 20, 21, 21],
    [12, 14, 14, 12],
    [7, 7, 9, 9],
  ],
  enter: [
    [6, 11, 22, 23, 0],
    [14, 15, 13, 12],
    [5, 6, 4, 0],
  ],
};
export function pose(side, name, length, animate, scope = document) {
  const sideEl = scope.querySelector(`[data-side="${side}"].sprite-pair, .side[data-side="${side}"]`);
  const [fighter, back, front] = poses[name];
  strip(sideEl.querySelector('.figure'), fighter, length, animate, 6);
  strip(sideEl.querySelector('.trainer'), side === 'player' ? back : front, length, animate, 4);
}
