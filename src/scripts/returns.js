// The team commits immediately. Only the pictures travel, so the buttons,
// Undo and the next press always act on the current team.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = new Set();
const trips = new Set();

function play(group, node, frames, timing) {
  const animation = node.animate(frames, timing);
  group.add(animation);
  animation.onfinish = animation.oncancel = () => group.delete(animation);
  return animation;
}

function stop(group) {
  for (const animation of group) animation.cancel();
  group.clear();
}

function settle() {
  if (!slides.size && !trips.size) return;
  stop(slides);
  stop(trips);
  document.querySelectorAll('#stage .returning').forEach(node => node.remove());
}

function land(target, delay) {
  play(trips, target, [
    { scale: '1' }, { scale: '.966', offset: .25 }, { scale: '1.014', offset: .61 }, { scale: '1' },
  ], { duration: 235, delay, easing: 'ease-in-out' });
}

function fly({ pic, box }, ceiling, floor) {
  const id = pic.dataset.id;
  const lens = document.documentElement.dataset.lens;
  if (lens) {
    // The inspection sheet covers the grid and, on phones, the dock too.
    if (lens === id) land(document.querySelector('#inspect .ins-card'), 0);
    return;
  }
  const pocket = document.getElementById('card-' + id)?.parentElement;
  if (!pocket || !box.width) return;
  const dest = pocket.getBoundingClientRect();
  const top = Math.max(ceiling, dest.top), bottom = Math.min(floor, dest.bottom);
  const visible = bottom - top >= 32;
  const below = dest.top >= floor - 32;
  const x = box.left + box.width / 2, y = box.top + box.height / 2;
  const dx = dest.left + dest.width / 2 - x;
  // Aim for the visible part of the artwork. A distant card exits through
  // the corresponding edge instead of scrolling the visitor away.
  const aim = Math.max(top + 16, Math.min(bottom - 16, dest.top + dest.height * .36));
  const dy = (visible ? aim : below ? innerHeight + 60 : -60) - y;
  const duration = Math.min(480, 300 + Math.hypot(dx, dy) * .19);
  const turn = dx < 0 ? -1 : 1;
  const lift = below ? 118 : Math.min(116, Math.max(60, Math.abs(dx) * .2));
  const shell = document.createElement('span');
  shell.className = 'well returning';
  Object.assign(shell.style, {
    left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px',
  });
  shell.append(pic);
  document.getElementById('stage').append(shell);

  // Sample one curved toss up front. No layout or JS on animation frames.
  const frames = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16, arc = 4 * t * (1 - t);
    const tx = dx * t + turn * arc * (below ? 54 : 18);
    const ty = dy * t - arc * lift;
    const size = 1 + arc * .95 - (visible ? t ** 5 : 0);
    return { transform: `translate(${tx}px,${ty}px) rotate(${turn * arc * 11}deg) scale(${size})` };
  });
  const flight = play(trips, shell, frames, { duration, easing: 'cubic-bezier(.32,0,.35,1)', fill: 'forwards' });
  flight.finished.then(() => shell.remove(), () => shell.remove());
  if (visible) land(pocket, duration * .72);
}

export function installReturns(dock) {
  const slots = [...dock.querySelectorAll('.you .well')];
  let before;
  // This cue is dispatched even when muted, just before the gallery
  // replaces the portraits. Measure any in-progress slides here.
  document.addEventListener('cue', ({ detail }) => {
    if (detail?.id !== 'team.remove' || !dock.animate || reduced.matches || globalThis.Kit?.RM ||
        document.documentElement.matches('[data-paused], [data-mode="machine"]')) return;
    before = slots.map(well => well.querySelector('.pic')).filter(Boolean)
      .map(pic => ({ pic, box: pic.getBoundingClientRect() }));
  });
  document.addEventListener('gallery:team', ({ detail: { you } }) => {
    const previous = before;
    before = null;
    if (!previous) return settle();
    const at = previous.findIndex(({ pic }) => !you.includes(pic.dataset.id));
    if (at < 0 || previous.length !== you.length + 1) return;
    // The gallery detaches just the pictures it replaces. Let a card
    // ahead of this gap finish its existing slide without a jump.
    for (const animation of slides) {
      if (!animation.effect.target.isConnected) animation.cancel();
    }
    const positions = slots.map(well => well.getBoundingClientRect());
    fly(previous[at], document.querySelector('header.top').getBoundingClientRect().bottom, dock.getBoundingClientRect().top);
    for (let i = at; i < you.length; i++) {
      const { pic, box } = previous[i + 1];
      const slot = slots[i];
      // Carry the already decoded portrait and its painted logo with it.
      slot.querySelector('.pic').replaceWith(pic);
      const delay = 32 + (i - at) * 24;
      play(slides, pic, [
        { transform: `translateX(${box.left - positions[i].left}px)`, easing: 'cubic-bezier(.3,0,.23,1)' },
        { transform: 'translateX(-1.6px)', offset: .75, easing: 'ease-out' },
        { transform: 'none' },
      ], { duration: 245, delay, fill: 'backwards' }).id = 'team-slide';
      play(slides, slot.querySelector('.rm'), { opacity: [0, 0] }, { duration: delay + 140 });
    }
    play(slides, slots[you.length].querySelector('.plus'), [
      { opacity: 0, scale: '.78' }, { opacity: 1, scale: '1' },
    ], { duration: 130, delay: at === you.length ? 65 : 155, fill: 'backwards', easing: 'ease-out' });
  });
  for (const name of ['gallery:order', 'gallery:lens']) document.addEventListener(name, settle);
  for (const name of ['pagehide', 'resize']) window.addEventListener(name, settle);
  window.addEventListener('scroll', () => { if (trips.size) settle(); }, { passive: true });
  reduced.addEventListener('change', settle);
}
