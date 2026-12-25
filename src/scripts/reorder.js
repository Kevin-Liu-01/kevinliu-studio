import { KEY } from '../lib/state.mjs';
import { destination, landing } from '../lib/wall-order.mjs';

const motion = () => !globalThis.Kit?.RM && !document.documentElement.hasAttribute('data-paused') &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = (x, y) => `${x}px ${y}px`;
const slides = new WeakMap();
let settling = [];
const CONTACT_MS = 115;
const SHUFFLE_MS = 100;

// A phone may grant activation only on the first touch release. Never
// queue missed ticks or let a blocked vibration interrupt a drag.
function pulse(ms) {
  if (document.hidden || navigator.userActivation?.hasBeenActive === false) return;
  try { navigator.vibrate(ms); } catch { /* unavailable on this device */ }
}

// One rustle per change of slot, however many cards are moving. Both
// layers use the player's same short cooldown, separate from regular tilt.
function shuffle(pan, steps) {
  const sound = globalThis.Sound;
  if (!steps || !sound?.enabled || sound.context?.state !== 'running') return;
  const paper = { key: 'reorder', pan, cooldownMs: SHUFFLE_MS, waitMs: 55 };
  sound.play('card.tilt', { ...paper, gainDb: -8, rate: steps > 0 ? .83 : .88 });
  sound.play('pack.fly', { ...paper, gainDb: -10, rate: 1.12, delayMs: 29 });
}

// Line up the edge click and the softer tap on the audio clock as the
// card reaches the wall. Override the flip's usual 170 ms offset.
function snap(pan, animate) {
  const sound = globalThis.Sound;
  if (!sound?.enabled) return;
  const contact = { key: 'reorder', pan, align: 'peak', offsetMs: 0, delayMs: animate ? CONTACT_MS : 0, cooldownMs: 100, waitMs: 75 };
  sound.play('card.flip', { ...contact, gainDb: -5, rate: .97 });
  sound.play('ui.tap', { ...contact, gainDb: -6, rate: .89 });
}

// The responsive wall can differ from the project numbers. Measure the
// stationary slots just once, before any card starts to move.
function grid(wall) {
  for (const animation of settling) animation.finish();
  settling = [];
  const cards = [...wall.querySelectorAll(':scope > .pocket > .card')];
  for (const el of cards) slides.get(el.parentElement)?.animation.finish();
  const width = innerWidth || 1;
  return cards.map(el => {
    const pocket = el.parentElement, rect = pocket.getBoundingClientRect();
    const pan = ((rect.left + rect.width / 2) / width - .5) * .5;
    return { id: el.dataset.id, pocket, rect, pan };
  }).sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
}

// The individual translate holds the preview offset. A separate transform
// eases the difference away. On a quick reversal start at the current visual
// position without rereading layout or restarting the other cards.
function slide(pocket, before, after, animate) {
  const prior = slides.get(pocket);
  const remaining = 1 - (prior?.animation.effect.getComputedTiming().progress ?? 1);
  const dx = before.left - after.left + (prior?.dx ?? 0) * remaining;
  const dy = before.top - after.top + (prior?.dy ?? 0) * remaining;
  prior?.animation.cancel();
  slides.delete(pocket);
  if (!animate || !pocket.animate || !(dx || dy)) return;
  const animation = pocket.animate([
    { transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' },
  ], { duration: dy && dx ? 245 : 190, easing: 'cubic-bezier(.19,.82,.24,1)' });
  slides.set(pocket, { animation, dx, dy });
  animation.onfinish = () => {
    if (slides.get(pocket)?.animation === animation) slides.delete(pocket);
  };
}

function commit(wall, slots, from, to, animate) {
  if (!slots[from] || !slots[to] || from === to) return false;
  const ids = [];
  wall.dataset.sorted = '';
  slots.forEach(({ id, pocket }, i) => {
    const index = destination(i, from, to);
    ids[index] = id;
    pocket.style.order = index;
    pocket.style.translate = '';
  });
  try { localStorage.setItem(KEY.wall, JSON.stringify(ids)); } catch { /* session only */ }
  wall.dispatchEvent(new Event('gallery:order', { bubbles: true }));
  snap(slots[to].pan, animate);
  return true;
}

function keyboard(wall, e) {
  if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || !e.target.matches('.card')) return;
  const cols = Number(getComputedStyle(wall).getPropertyValue('--cols')) || 1;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
  if (!step && e.key !== 'Home') return;
  e.preventDefault();
  e.stopPropagation();
  if (wall.hasAttribute('data-drag')) return;
  const slots = grid(wall);
  if (step) {
    const from = slots.findIndex(s => s.pocket === e.target.parentElement), to = from + step;
    if (!slots[to]) return;
    const animate = motion();
    if (animate) shuffle(slots[to].pan, step);
    commit(wall, slots, from, to, animate);
    slots.forEach(({ pocket, rect }, i) => {
      const next = destination(i, from, to);
      if (next !== i) slide(pocket, rect, slots[next].rect, animate);
    });
  } else {
    for (const { pocket } of slots) pocket.style.order = '';
    delete wall.dataset.sorted;
    try { localStorage.removeItem(KEY.wall); } catch { /* session only */ }
    wall.dispatchEvent(new Event('gallery:order', { bubbles: true }));
  }
  e.target.scrollIntoView({ block: 'nearest' });
}

export function installOrder(wall) {
  wall.addEventListener('keydown', e => keyboard(wall, e), true);
  // A fast first mouse move can already be outside the print. Give the
  // gallery its full press stream, including the release of a plain click.
  wall.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button === 0 && e.isPrimary) {
      e.target.closest('.pocket > .card')?.setPointerCapture(e.pointerId);
    }
  });
  wall.startSwap = (card, press, paint, cancel) => {
    const slots = grid(wall), start = scrollY;
    const from = slots.findIndex(s => s.pocket === card.pocket);
    const home = slots[from].rect, bounds = wall.getBoundingClientRect();
    const dock = document.querySelector('.dock').getBoundingClientRect();
    const { el } = card, box = el.getBoundingClientRect();
    const animate = motion() && !!el.animate;
    const haptics = animate && press.type === 'touch' && typeof navigator.vibrate === 'function';
    let lastTick = -Infinity;
    const scale = press.type === 'touch' ? 0.62 : 0.82;
    const origin = px(press.x - box.left, press.y - box.top);
    const angle = animate ? (press.x < box.left + box.width / 2 ? '2deg' : '-2deg') : '0deg';
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let target = from, frame, x = press.x, y = press.y, offset = 0;
    const guide = document.createElement('li'), label = document.createElement('b');
    guide.className = 'landing';
    guide.setAttribute('aria-hidden', 'true');
    // Use the trim of the actual print, including the phone's height cap.
    Object.assign(guide.style, {
      left: (box.left - home.left) + 'px', top: (box.top - home.top) + 'px',
      width: box.width + 'px', height: box.height + 'px', borderRadius: getComputedStyle(el).borderRadius,
    });
    guide.append(label);
    wall.append(guide);
    wall.dataset.drag = '';
    el.style.transformOrigin = origin;
    el.style.scale = scale;
    el.style.rotate = angle;
    const lift = animate && el.animate({ scale: [1, scale], rotate: ['0deg', angle] },
      { duration: 145, easing: 'cubic-bezier(.16,.82,.22,1)' });

    // Show the destination beneath the lifted card. Keep the layout and
    // saved order untouched until the pointer is released.
    function preview(next) {
      const slot = slots[next]?.rect;
      guide.hidden = !slot;
      if (slot) {
        label.textContent = guide.dataset.drop = String(next + 1).padStart(2, '0');
        guide.style.transform = `translate(${slot.left - bounds.left}px,${slot.top - bounds.top}px)`;
      }
      const previous = target < 0 ? from : target;
      const end = next < 0 ? from : next;
      target = next;
      if (slot) shuffle(slots[next].pan, end - previous);
      // The final pointer-up can move the target too. Leave that beat to the drop.
      if (haptics && slot && end !== previous && !controller.signal.aborted) {
        const now = performance.now();
        if (now - lastTick >= SHUFFLE_MS) {
          lastTick = now;
          pulse(7);
        }
      }
      for (let i = Math.min(previous, end); i <= Math.max(previous, end); i++) {
        if (i === from) continue;
        const before = destination(i, from, previous), after = destination(i, from, end);
        if (before === after) continue;
        const { pocket, rect } = slots[i], dest = slots[after].rect;
        pocket.style.translate = after === i ? '' : px(dest.left - rect.left, dest.top - rect.top);
        slide(pocket, slots[before].rect, dest, animate);
      }
    }
    preview(from);

    // A normal swipe keeps native pan-y. Only a lifted card takes the
    // touch stream, including vertical movement in a single column.
    if (press.type === 'touch') {
      el.addEventListener('touchmove', e => {
        if (e.cancelable) e.preventDefault();
      }, { ...options, passive: false });
    }
    window.addEventListener('keydown', e => { if (e.key === 'Escape') cancel(); }, options);
    window.addEventListener('blur', cancel, options);
    window.addEventListener('pagehide', cancel, options);
    const width = innerWidth;
    window.addEventListener('resize', () => { if (innerWidth !== width) cancel(); }, options);
    const aboveDock = () => x >= dock.left - 16 && x <= dock.right + 16;
    function aim() {
      offset = scrollY - start;
      // Translate the whole print outside the pickup scale, so the same
      // point on the card stays under the finger during lift and scroll.
      card.drag.x = card.drag.y = 0;
      el.style.translate = px(x - press.x, y - press.y + offset);
      const next = aboveDock() && y >= dock.top - 24 ? -1 : landing(slots, x, y + offset, target);
      if (target !== next) preview(next);
    }
    window.addEventListener('scroll', () => {
      if (scrollY - start !== offset) aim();
    }, { ...options, passive: true });
    let last = 0;
    const scroll = now => {
      frame = null;
      const bottom = aboveDock() ? dock.top - 24 : innerHeight;
      const speed = y < 70 ? y - 70 : y < bottom ? Math.max(0, y - bottom + 70) : 0;
      if (!speed) return;
      const before = scrollY, dt = Math.min(32, now - last);
      last = now;
      window.scrollBy({ top: Math.sign(speed) * Math.ceil(Math.abs(speed) * dt * .015), behavior: 'instant' });
      if (before === scrollY) return;
      aim();
      paint();
      frame = requestAnimationFrame(scroll);
    };
    return {
      move(e) {
        x = e.clientX;
        y = e.clientY;
        aim();
        frame ??= requestAnimationFrame(scroll);
      },
      end(e, abort) {
        controller.abort();
        cancelAnimationFrame(frame);
        if (abort) preview(-1);
        else { x = e.clientX; y = e.clientY; aim(); }
        const dest = slots[target]?.rect ?? home;
        guide.remove();
        delete wall.dataset.drag;
        // The layout takes over the exact offsets the preview was holding.
        // The moving neighbours can finish their existing animations.
        const changed = commit(wall, slots, from, target, animate);
        const dx = x - press.x + home.left - dest.left;
        const dy = y - press.y + offset + home.top - dest.top - 8;
        const current = lift && lift.playState === 'running' ? getComputedStyle(el) : null;
        const initial = { scale: current?.scale || scale, rotate: current?.rotate || angle };
        if (lift) lift.cancel();
        el.style.translate = el.style.rotate = el.style.scale = el.style.transformOrigin = '';
        if (animate) {
          // Move the pocket too, so a long return on Escape stays above
          // its neighbours and clear of the pocket's paint containment.
          const easing = 'cubic-bezier(.18,.77,.21,1)';
          const travel = card.pocket.animate({
            translate: [px(dx, dy), '0 0'], zIndex: [50, 50], backgroundColor: ['transparent', 'transparent'],
          }, { duration: 220, easing });
          const settle = el.animate([
            { ...initial, transformOrigin: origin, easing },
            { scale: 1.012, rotate: '0deg', transformOrigin: origin, offset: .77 },
            { scale: 1, rotate: '0deg', transformOrigin: origin },
          ], { duration: 220 });
          settling = [travel, settle];
          if (changed && haptics) setTimeout(() => {
            if (settling.includes(settle)) pulse(18);
          }, CONTACT_MS);
          settle.onfinish = () => { if (settling.includes(settle)) settling = []; };
        }
      },
    };
  };
}
