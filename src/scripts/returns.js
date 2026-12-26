// The team commits immediately. Only the pictures travel, so the buttons,
// Undo and the next press always act on the current team.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = new Set();
const trips = new Set();
const arrivals = new Set();

function play(group, node, frames, timing) {
  const animation = node.animate(frames, timing);
  group.add(animation);
  animation.onfinish = animation.oncancel = () => group.delete(animation);
  return animation;
}

function stop(group) {
  for (const animation of group) {
    const node = animation.effect.target;
    if (node.parentNode?.id === 'stage') node.remove();
    animation.cancel();
  }
  group.clear();
}

function settle() {
  stop(slides);
  stop(trips);
  stop(arrivals);
}

function land(target, delay) {
  return play(trips, target, [
    { scale: '1' }, { scale: '.966', offset: .25 }, { scale: '1.014', offset: .61 }, { scale: '1' },
  ], { duration: 235, delay, easing: 'ease-in-out' });
}

// The same curve runs in both directions. On a quick Undo start at the
// outbound animation's eased progress, including any offset from a slide.
function fly(card, dock, slot) {
  const { pic, box } = card;
  const id = pic.dataset.id;
  const progress = card.flight?.effect.getComputedTiming().progress ?? 1;
  card.flight?.effect.target.remove();
  card.flight?.cancel();
  card.landing?.cancel();
  const lens = document.documentElement.dataset.lens;
  if (lens) {
    // The inspection sheet covers the grid and, on phones, the dock too.
    if (lens === id) land(document.querySelector('#inspect .ins-card'), 0);
    return;
  }
  const pocket = document.getElementById('card-' + id)?.parentElement;
  if (!pocket) return;
  const origin = slot ? slot.getBoundingClientRect() : box;
  if (!origin.width) return;
  const ceiling = document.querySelector('header.top').getBoundingClientRect().bottom;
  const floor = dock.getBoundingClientRect().top;
  const dest = pocket.getBoundingClientRect();
  const top = Math.max(ceiling, dest.top), bottom = Math.min(floor, dest.bottom);
  const visible = bottom - top >= 32;
  const below = dest.top >= floor - 32;
  const start = progress < 1 ? box : origin;
  const x = start.left + start.width / 2, y = start.top + start.height / 2;
  const dx = dest.left + dest.width / 2 - x;
  // Aim for the visible part of the artwork. Offscreen trips cross the
  // corresponding edge without scrolling the visitor away.
  const aim = Math.max(top + 16, Math.min(bottom - 16, dest.top + dest.height * .36));
  const dy = (visible ? aim : below ? innerHeight + 60 : -60) - y;
  const full = Math.min(480, 300 + Math.hypot(dx, dy) * .19);
  const duration = Math.max(120, full * Math.sqrt(progress));
  const turn = dx < 0 ? -1 : 1;
  const lift = below ? 118 : Math.min(116, Math.max(60, Math.abs(dx) * .2));
  const offsetX = x - origin.left - origin.width / 2;
  const offsetY = y - origin.top - origin.height / 2;
  const shell = document.createElement('span');
  shell.className = slot ? 'well restoring' : 'well returning';
  Object.assign(shell.style, {
    left: origin.left + 'px', top: origin.top + 'px', width: origin.width + 'px', height: origin.height + 'px',
  });
  shell.append(pic);
  document.getElementById('stage').append(shell);

  // Sample one curved toss up front. No layout or JS on animation frames.
  const frames = Array.from({ length: 17 }, (_, i) => {
    const fraction = slot ? 1 - i / 16 : i / 16;
    const t = fraction * progress, arc = 4 * t * (1 - t);
    const tx = dx * t + turn * arc * (below ? 54 : 18) + offsetX * fraction;
    const ty = dy * t - arc * lift + offsetY * fraction;
    // A pressed button may still have been scaled when the card lifted.
    const scale = 1 + (start.width / origin.width - 1) * fraction;
    const size = (1 + arc * .95 - (visible ? t ** 5 : 0)) * scale;
    return { transform: `translate(${tx}px,${ty}px) rotate(${turn * arc * 11}deg) scale(${size})` };
  });
  const easing = slot ? 'cubic-bezier(.35,0,.55,1)' : 'cubic-bezier(.32,0,.35,1)';
  const flight = play(slot ? arrivals : trips, shell, frames, { duration, easing, fill: 'forwards' });
  flight.finished.then(() => shell.remove(), () => shell.remove());
  if (slot) {
    // The full slot already suppresses its plus. Uncover the new picture
    // on the very frame the opaque travelling portrait touches down.
    const target = slot.querySelector('.pic');
    play(arrivals, target, { opacity: [0, 0] }, { duration });
    play(arrivals, target, { scale: [1, .955, 1.025, 1] }, { delay: duration, duration: 155 });
  } else {
    card.flight = flight;
    if (visible) card.landing = land(pocket, duration * .72);
  }
}

function slide({ pic, box }, slot, left, delay, undo) {
  // Carry the already decoded portrait and its painted logo with it.
  slot.querySelector('.pic').replaceWith(pic);
  if (Math.abs(box.left - left) < .5) return;
  const move = play(slides, pic, [
    { transform: `translateX(${box.left - left}px)`, easing: 'cubic-bezier(.3,0,.23,1)' },
    { transform: `translateX(${undo ? 1.6 : -1.6}px)`, offset: .75, easing: 'ease-out' },
    { transform: 'none' },
  ], { duration: 245, delay, fill: 'backwards' });
  move.id = 'team-slide';
  if (undo) {
    // Invert the usual stacking order so a sliding picture stays above
    // the opaque button to its left until it clears that button.
    slot.style.zIndex = String(3 + Number(slot.dataset.slot));
    const reset = () => { slot.style.zIndex = ''; };
    move.finished.then(reset, reset);
  }
  play(slides, slot.querySelector('.rm'), { opacity: [0, 0] }, { duration: delay + 140 });
}

export function installReturns(dock) {
  const slots = [...dock.querySelectorAll('.you .well')];
  let before, removed;
  // Both cues precede the gallery replacing the portraits, even when muted.
  document.addEventListener('cue', ({ detail }) => {
    if (detail?.id !== 'team.remove' && detail?.id !== 'team.undo') return;
    if (!dock.animate || reduced.matches || globalThis.Kit?.RM ||
        document.documentElement.matches('[data-paused], [data-mode="machine"]')) return;
    stop(arrivals);
    const cards = slots.map(well => well.querySelector('.pic')).filter(Boolean)
      .map(pic => ({ pic, box: pic.getBoundingClientRect() }));
    before = { cards, undo: detail.card };
  });
  document.addEventListener('kit:toast', ({ detail }) => {
    if (!detail.on) removed = null;
  });
  document.addEventListener('gallery:team', ({ detail: { you } }) => {
    if (!before) return settle();
    const { cards, undo } = before;
    before = null;
    const at = undo ? you.indexOf(undo) : cards.findIndex(({ pic }) => !you.includes(pic.dataset.id));
    if (at < 0 || cards.length !== you.length + (undo ? -1 : 1)) return;
    // Leave any earlier slot mid-slide. Undo must also retire the empty
    // slot's plus animation before the first frame of the return trip.
    for (const animation of slides) {
      const node = animation.effect.target;
      if (!node.isConnected || (undo && node.matches('.plus'))) animation.cancel();
    }
    const positions = slots.map(well => well.getBoundingClientRect());
    if (undo) {
      if (removed?.pic.dataset.id === undo) fly(removed, dock, slots[at]);
      removed = null;
    } else {
      removed = cards[at];
      fly(removed, dock);
    }
    for (let i = undo ? at + 1 : at; i < you.length; i++) {
      const delay = undo ? (you.length - 1 - i) * 24 : 32 + (i - at) * 24;
      slide(cards[undo ? i - 1 : i + 1], slots[i], positions[i].left, delay, undo);
    }
    if (!undo) play(slides, slots[you.length].querySelector('.plus'), [
      { opacity: 0, scale: '.78' }, { opacity: 1, scale: '1' },
    ], { duration: 130, delay: at === you.length ? 65 : 155, fill: 'backwards', easing: 'ease-out' });
  });
  for (const name of ['gallery:order', 'gallery:lens']) document.addEventListener(name, settle);
  for (const name of ['pagehide', 'resize']) window.addEventListener(name, settle);
  window.addEventListener('scroll', () => { if (trips.size || arrivals.size) settle(); }, { passive: true });
  reduced.addEventListener('change', settle);
}
