import { plain } from '../lib/receipt.mjs';
import { openTouchPack } from './pack.js';
import { installOrder } from './reorder.js';
import { installTips } from './tip.js';
import { installWells } from './wells.js';

document.getElementById('stage').openTouchPack = openTouchPack;

// The lens and pack read the round's shared records. Reuse the printed summary without shipping
// another text table. Internal projects also carry their localized destination on the pocket.
function installProjects() {
  for (const fighter of globalThis.FIGHTERS ?? []) {
    const card = document.getElementById(`card-${fighter.id}`);
    if (!card) continue;
    fighter.what = card.querySelector('.what p')?.textContent || fighter.what;
    const visit = card.closest('.pocket')?.dataset.visit;
    if (visit === '') delete fighter.url;
    else if (visit) {
      fighter.url = new URL(visit, location.origin).href;
      delete fighter.repo;
    }
  }
}

// The room and translated records both go through MARKUP.sheet. Replace
// the round's thumbnails before the lens parses or requests any image.
function installMovePrints() {
  const markup = globalThis.MARKUP;
  if (!markup) return;
  const sheet = markup.sheet;
  let prints;
  markup.sheet = function (fighter, ...args) {
    prints ??= JSON.parse(document.getElementById('move-prints').textContent);
    return plain(globalThis.__klSheet?.(fighter) ?? sheet.call(this, fighter, ...args)).replace(
      /<details class="mv"([^>]*><summary><span class="mvt">)<img src="design\/move-thumbs\/[\w-]+\.(\d+)\.webp"[^>]*>(.*?<\/summary>)/gs,
      (row, open, i, rest) => {
        const { discipline, power, hits } = fighter.moves[i];
        const [src, id] = prints[fighter.id]?.[i] ?? [];
        if (!src) return `<details class="mv"${open}${markup.icon(discipline.toLowerCase())}${rest}`;
        const img = `<img src="${src}" alt="" width="240" height="176" loading="lazy" decoding="async" draggable="false">`;
        // the row knows its move, and holds the large stage it plays on while open (lens-moves.js)
        const move = markup.esc(JSON.stringify({ id, power, hits }));
        return `<details class="mv" data-project="${fighter.id}" data-move="${move}"${open}${img}${rest}<span class="mvp">${img}</span>`;
      },
    );
  };
}
function installRecords() {
  installProjects();
  installMovePrints();
}
if (globalThis.MARKUP) installRecords();
else document.addEventListener('DOMContentLoaded', installRecords, { once: true });

document.addEventListener('site:language', () => {
  installProjects();
  globalThis.__cardHref = id => document.querySelector(`#card-${id} + .golink`).getAttribute('href');
});

// The wall, including the header, is inert inside the lens. Lend the
// same menu to its toolbar so keyboard navigation and focus stay inside.
const languages = document.getElementById('lang-menu');
languages.addEventListener('keydown', event => event.stopPropagation());
document.addEventListener('gallery:lens', ({ detail }) => {
  if (detail.open) document.getElementById('inspect').append(languages);
  else document.getElementById('more-sheet').before(languages);
});

const wall = document.querySelector('.wall');
installOrder(wall);
installWells(wall);
installTips();
const fine = matchMedia('(hover: hover) and (pointer: fine)');

// Gallery transactions carry a complete snapshot. Updating the machine
// view never needs to observe every label mutation on the visible dock.
function team({ you, rival, seed }) {
  const dock = document.querySelector('.dock');
  if (!dock) return;
  for (const well of dock.querySelectorAll('.well')) {
    const label = well.querySelector('[data-live="slot"]');
    const id = (well.closest('.rival') ? rival : you)[Number(well.dataset.slot)] || '';
    if (label && label.textContent !== id) label.textContent = id;
  }
  for (const el of document.querySelectorAll('[data-live="seed"]')) {
    el.textContent = (el.closest('.play') ? 'seed=' : '') + seed;
  }
}
document.addEventListener('gallery:team', e => team(e.detail));
if (globalThis.__table) team(globalThis.__table);

// Leave the back of the deck and the pack fan unloaded until they approach.
// With no observer their backgrounds must still be available.
const tiles = wall.querySelectorAll('.tile[data-far]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.removeAttribute('data-far');
      observer.unobserve(target);
    }
  }, { rootMargin: '100% 0px' });
  tiles.forEach(tile => observer.observe(tile));
} else {
  tiles.forEach(tile => tile.removeAttribute('data-far'));
}

// A wheel can move several cards under a stationary mouse. Let only the one
// that comes to rest under it start the tilt and hover sound.
// Leave pointerdown, focus, touch and captured drags entirely to the gallery.
if (fine.matches) {
  let lastScroll = -Infinity, pending, timer;
  // scrollend is more accurate than a timeout during a busy frame.
  // Retain a fallback for older engines and wheels at the page edge.
  const quiet = 'onscrollend' in document ? 200 : 125;
  const settle = () => {
    const remaining = lastScroll + quiet - performance.now();
    if (remaining > 0) {
      timer = setTimeout(settle, remaining);
      return;
    }
    const card = pending;
    pending = null;
    if (card?.matches(':hover') && !document.hidden && !document.documentElement.hasAttribute('data-lens')) {
      card.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'mouse', bubbles: true }));
      card.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    }
  };
  const cancel = () => {
    clearTimeout(timer);
    pending = null;
  };
  // A wheel event precedes the first scroll. Record only a timestamp,
  // never a layout measurement in the scroll path.
  const moving = () => { lastScroll = performance.now(); };
  window.addEventListener('wheel', moving, { passive: true });
  window.addEventListener('scroll', moving, { passive: true });
  document.addEventListener('scrollend', () => {
    lastScroll = -Infinity;
    clearTimeout(timer);
    if (pending) settle();
  });
  wall.addEventListener('pointermove', e => {
    if (passing(e) && pending && pending.contains(e.target)) e.stopPropagation();
  }, true);
  const passing = (e) => e.pointerType === 'mouse' && !e.buttons && performance.now() - lastScroll < quiet;
  wall.addEventListener('pointerover', (e) => {
    if (passing(e) && e.target.closest('.pocket > .card')) e.stopPropagation();
  }, true);
  wall.addEventListener('pointerenter', (e) => {
    if (!passing(e)) return;
    if (!e.target.matches('.pocket > .card')) return;
    e.stopPropagation();
    cancel();
    pending = e.target;
    timer = setTimeout(settle, quiet);
  }, true);
  wall.addEventListener('pointerleave', (e) => {
    if (e.target !== pending) return;
    e.stopPropagation();
    cancel();
  }, true);
  wall.addEventListener('pointerdown', cancel, true);
  window.addEventListener('pagehide', cancel);
  window.addEventListener('blur', cancel);
}

// A flip changes the room's tokens on the root, so every element restyles: about 4,400 on the wall, 3,900 of them in
// its cards, one 40 to 60 ms recalc in answer to the press. A card well off screen (past the 160 px its subject and
// effects may reach out of its pocket) takes content-visibility: hidden for the flip (data-flip, home.css): its
// subtree's restyle waits, and the press paints with the frame, the cards in view and the grounds only. The others
// are let back two a frame once the flip has painted, nearest first, and all at once on any scroll, so none is ever
// on screen skipped.
var flipQ = [], flipRaf = 0;
function letBack() {
  flipRaf = 0;
  for (var n = 0; n < 2 && flipQ.length; n++) flipQ.shift().removeAttribute('data-flip');
  if (flipQ.length) flipRaf = requestAnimationFrame(letBack);
  else removeEventListener('scroll', letAll, true);
}
function letAll() {
  cancelAnimationFrame(flipRaf);
  flipRaf = 0;
  flipQ.forEach(function (p) { p.removeAttribute('data-flip'); });
  flipQ = [];
  removeEventListener('scroll', letAll, true);
}
function skipFar() {
  // A skipped subtree already waits for its next paint. On engines with
  // native containment a theme change needs no wall measurements.
  if (CSS.supports('content-visibility: auto') && CSS.supports('overflow-clip-margin: 1px')) return;
  letAll();
  // where each card is now: the layout is clean in a click's task, so these reads cost no layout
  var vh = innerHeight, M = 200;
  var far = [...wall.querySelectorAll(':scope > .pocket:not(.tile)')].map(function (p) { var r = p.getBoundingClientRect(); return { p: p, top: r.top, bottom: r.bottom }; })
    .filter(function (x) { return x.bottom < -M || x.top > vh + M; });
  if (!far.length) return;
  far.sort(function (a, b) { return Math.min(Math.abs(a.top - vh), Math.abs(a.bottom)) - Math.min(Math.abs(b.top - vh), Math.abs(b.bottom)); });
  flipQ = far.map(function (x) { x.p.setAttribute('data-flip', ''); return x.p; });
  addEventListener('scroll', letAll, { capture: true, passive: true });
  // the first frame paints the flip; the let-back starts in the frame after it
  flipRaf = requestAnimationFrame(function () { flipRaf = requestAnimationFrame(letBack); });
}
document.addEventListener('site:beforetheme', skipFar);
