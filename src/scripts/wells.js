import { installReturns } from './returns.js';

// A filled slot loses its plus immediately. Keep its remove action guarded
// until the portrait lands, even if a press skips the rest of the deal.
const dock = document.querySelector('.dock');
const wells = [...dock.querySelectorAll('.well')];
const shown = new WeakMap();
const landed = new WeakMap();

async function cover(well, pic) {
  well.dataset.waiting = '';
  // Use the print's own colours underneath a late or unavailable portrait.
  const preview = document.getElementById('card-' + pic.dataset.id)?.querySelector('.pv');
  pic.style.background = preview?.style.getPropertyValue('--pp') || 'var(--clay)';
  await pic.querySelector('.pp').decode().catch(() => {});
  if (shown.get(well) !== pic) return;
  const flights = pic.getAnimations().filter((a) => !(a instanceof CSSTransition) && a.id !== 'team-slide');
  await Promise.allSettled(flights.map((a) => a.finished));
  if (shown.get(well) === pic) delete well.dataset.waiting;
}

function sync() {
  for (const well of wells) {
    const pic = well.querySelector('.pic');
    if (shown.get(well) === pic) continue;
    shown.set(well, pic);
    if (pic) cover(well, pic);
    else delete well.dataset.waiting;
  }
}

// Any press lands an opening pack before its click arrives. A press on a slot awaiting a card must not
// then remove the card that just landed there.
let held = null;
const coming = (well) => well.matches('.due, [data-waiting]') || performance.now() - (landed.get(well) ?? -Infinity) < 250;
function hold(e) {
  const well = e.target.closest?.('.you .well');
  held = well?.matches('.full') && coming(well) ? well : null;
}

export function installWells(wall) {
  new MutationObserver((changes) => {
    for (const { target, oldValue } of changes)
      if (/\bdue\b/.test(oldValue ?? '') && !target.classList.contains('due')) landed.set(target, performance.now());
  }).observe(dock, { subtree: true, attributeFilter: ['class'], attributeOldValue: true });
  installReturns(dock);
  document.addEventListener('gallery:team', sync);
  document.addEventListener('pointerdown', hold, true);
  document.addEventListener('keydown', hold, true);
  dock.addEventListener('click', (e) => {
    if (held?.contains(e.target)) e.stopPropagation();
    held = null;
  }, true);
  // The small picture starts loading as a card is pressed or focused, before it can be added.
  const warm = (id) => {
    if (id) new Image().src = `posters/${id}@0.5x.avif`;
  };
  // The previous-site tile contains a nested promo card with no team portrait.
  const near = (e) => warm(e.target.closest?.('.pocket > .card')?.dataset.id);
  wall.addEventListener('pointerdown', near, true);
  wall.addEventListener('focusin', near);
  document.querySelector('#inspect .addbtn')?.addEventListener('pointerenter', () => warm(document.documentElement.dataset.lens));
  sync();
}
