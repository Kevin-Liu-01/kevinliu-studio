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
