// The moves in the wall's lens play as they do in the battle: in a row's own picture while the mouse is on it, and large
// under a row that is open, which is how a finger sees them. One plays at a time, and only while it is on screen, and the
// next card's record or a closed lens ends it.
import { play, playing, quiet, stop, whenOver } from './move-stage.js';
const lens = document.querySelector('#inspect'), record = lens.querySelector('.sheet-body');
let opened, timer;
const start = (host) => {
  const { project, move } = host.closest('.mv').dataset;
  if (!quiet() && !lens.hidden) play(host, project, JSON.parse(move));
};
const seen = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting && target === playing()) stop();
    if (!target.isConnected) seen.unobserve(target);
    else if (isIntersecting && target === opened && !playing()) start(target);
  }
});
record.addEventListener(
  'toggle',
  ({ target }) => {
    const host = target.matches?.('.mv[data-move]') && target.querySelector('.mvp');
    if (!host) return;
    clearTimeout(timer);
    if (!target.open) {
      if (host === opened) opened = undefined;
      if (host === playing()) stop();
      return;
    }
    for (const other of record.querySelectorAll('.mv[open]')) if (other !== target) other.open = false;
    opened = host;
    seen.observe(host);
    start(host);
    target.scrollIntoView({ block: 'nearest', behavior: quiet() ? 'instant' : 'smooth' });
  },
  true,
);
record.addEventListener('pointerover', (e) => {
  const row = e.pointerType === 'mouse' && e.target.closest?.('.mv[data-move]');
  if (!row || row.contains(e.relatedTarget)) return;
  const thumb = row.querySelector('.mvt');
  clearTimeout(timer);
  // a pointer on its way past starts nothing
  if (!row.open) timer = setTimeout(() => { seen.observe(thumb); start(thumb); }, 90);
});
record.addEventListener('pointerout', (e) => {
  const row = e.target.closest?.('.mv[data-move]');
  if (!row || row.contains(e.relatedTarget)) return;
  clearTimeout(timer);
  if (playing() !== row.querySelector('.mvt')) return;
  stop();
  if (opened?.isConnected) start(opened);
});
whenOver(stop);
// a closed lens keeps its layout, so the observer above still sees it
new MutationObserver(() => {
  clearTimeout(timer);
  if (lens.hidden) stop();
  else if (opened?.isConnected && !playing()) start(opened);
}).observe(lens, { attributes: true, attributeFilter: ['hidden'] });
