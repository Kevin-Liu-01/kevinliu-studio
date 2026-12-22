// The room and translated records both go through MARKUP.sheet. Replace
// the round's thumbnail URLs before the lens parses or requests any image.
function installMovePrints() {
  const markup = globalThis.MARKUP;
  if (!markup) return;
  const sheet = markup.sheet;
  let prints;
  markup.sheet = function (fighter, ...args) {
    prints ??= JSON.parse(document.getElementById('move-prints').textContent);
    return sheet.call(this, fighter, ...args).replace(
      /<img src="(design\/move-thumbs\/[\w-]+\.(\d+)\.webp)"[^>]*>/g,
      (img, old, i) => {
        const src = prints[fighter.id]?.[i];
        return src ? img.replace(old, src) : markup.icon(fighter.moves[i].discipline.toLowerCase());
      },
    );
  };
}
if (globalThis.MARKUP) installMovePrints();
else document.addEventListener('DOMContentLoaded', installMovePrints, { once: true });

// Only the deck and pack need extra pictures as they approach the viewport.
const wall = document.querySelector('.wall');
if ('IntersectionObserver' in window) {
  const tiles = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.removeAttribute('data-far');
      tiles.unobserve(entry.target);
    }
  }, { rootMargin: '100% 0px' });
  wall.querySelectorAll('.tile[data-far]').forEach((tile) => tiles.observe(tile));
}

// A wheel can move several cards under a stationary mouse. Let only the one
// that comes to rest under it start the tilt, readout and hover sound.
// Leave pointerdown, focus, touch and captured drags entirely to the gallery.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let lastScroll = -Infinity, pending, timer;
  const settle = () => {
    const remaining = lastScroll + 100 - performance.now();
    if (remaining > 0) {
      timer = setTimeout(settle, remaining);
      return;
    }
    const card = pending;
    pending = null;
    if (card?.matches(':hover') && !document.hidden) {
      card.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'mouse', bubbles: true }));
      card.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    }
  };
  const cancel = () => {
    clearTimeout(timer);
    pending = null;
  };
  window.addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  const passing = (e) => e.pointerType === 'mouse' && !e.buttons && performance.now() - lastScroll < 100;
  wall.addEventListener('pointerover', (e) => {
    if (passing(e) && e.target.closest('.pocket > .card')) e.stopPropagation();
  }, true);
  wall.addEventListener('pointerenter', (e) => {
    if (!passing(e)) return;
    if (!e.target.matches('.pocket > .card')) return;
    e.stopPropagation();
    cancel();
    pending = e.target;
    timer = setTimeout(settle, 100);
  }, true);
  wall.addEventListener('pointerleave', (e) => {
    if (e.target !== pending) return;
    e.stopPropagation();
    cancel();
  }, true);
  wall.addEventListener('pointerdown', cancel, true);
  window.addEventListener('pagehide', cancel);
}
