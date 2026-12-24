import { KEY } from '../lib/state.mjs';

// Read the grid once per pickup. Its responsive CSS order can differ
// from the card numbers. Only the two exchanged pockets need to move.
function grid(wall) {
  return Array.from(wall.querySelectorAll(':scope > .pocket > .card'), el => {
    const pocket = el.parentElement;
    return { id: el.dataset.id, pocket, rect: pocket.getBoundingClientRect() };
  }).sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
}

function settle({ pocket }, x, y) {
  if (!pocket.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  pocket.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }],
    { duration: 185, easing: 'cubic-bezier(.16,.84,.3,1)' });
}

function swap(wall, slots, from, to, dx = 0, dy = 0) {
  const a = slots[from], b = slots[to];
  if (!a || !b || a === b) return;
  const order = slots.slice();
  order[from] = b;
  order[to] = a;
  wall.dataset.sorted = '';
  order.forEach(({ pocket }, i) => { pocket.style.order = i; });
  try { localStorage.setItem(KEY.wall, JSON.stringify(order.map(s => s.id))); } catch { /* session only */ }
  wall.dispatchEvent(new Event('gallery:order', { bubbles: true }));
  const x = b.rect.x - a.rect.x, y = b.rect.y - a.rect.y;
  settle(a, dx - x, dy - y);
  settle(b, x, y);
}

export function installOrder(wall) {
  wall.addEventListener('keydown', e => {
    if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || !e.target.matches('.card')) return;
    const cols = Number(getComputedStyle(wall).getPropertyValue('--cols')) || 1;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
    if (!step && e.key !== 'Home') return;
    e.preventDefault();
    e.stopPropagation();
    const slots = grid(wall);
    if (step) {
      const i = slots.findIndex(s => s.pocket === e.target.parentElement);
      swap(wall, slots, i, i + step);
    } else {
      for (const { pocket } of slots) pocket.style.order = '';
      delete wall.dataset.sorted;
      try { localStorage.removeItem(KEY.wall); } catch { /* session only */ }
      wall.dispatchEvent(new Event('gallery:order', { bubbles: true }));
    }
    e.target.scrollIntoView({ block: 'nearest' });
  }, true);

  wall.startSwap = (card, press, paint, cancel) => {
    const slots = grid(wall), start = scrollY;
    const from = slots.findIndex(s => s.pocket === card.pocket);
    const dock = document.querySelector('.dock').getBoundingClientRect();
    const scale = press.type === 'touch' ? 0.62 : 0.88;
    const { left, top } = card.el.getBoundingClientRect();
    card.el.style.transformOrigin = `${press.x - left}px ${press.y - top}px`;
    card.el.style.scale = scale;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let target = -1, frame, x = press.x, y = press.y;
    wall.dataset.drag = '';
    // A normal swipe keeps native pan-y. Only a lifted card takes the
    // touch stream, including vertical movement in a single column.
    if (press.type === 'touch') {
      card.el.addEventListener('touchmove', e => {
        if (e.cancelable) e.preventDefault();
      }, { ...options, passive: false });
    }
    window.addEventListener('keydown', e => { if (e.key === 'Escape') cancel(); }, options);
    window.addEventListener('blur', cancel, options);
    window.addEventListener('pagehide', cancel, options);
    const pick = next => {
      if (target === next) return;
      slots[target]?.pocket.removeAttribute('data-drop');
      target = next;
      slots[target]?.pocket.setAttribute('data-drop', '');
    };
    const aim = () => {
      const offset = scrollY - start;
      card.drag.x = (x - press.x) / scale;
      card.drag.y = (y - press.y + offset) / scale;
      const nearDock = x >= dock.left - 16 && x <= dock.right + 16 && y >= dock.top - 24;
      pick(nearDock ? -1 : slots.findIndex(({ rect }, i) =>
        i !== from && x >= rect.left && x <= rect.right && y + offset >= rect.top && y + offset <= rect.bottom));
    };
    const scroll = () => {
      frame = null;
      const bottom = (x >= dock.left - 16 && x <= dock.right + 16) ? dock.top - 24 : innerHeight;
      const speed = y < 70 ? y - 70 : y < bottom ? Math.max(0, y - bottom + 70) : 0;
      if (!speed) return;
      const before = scrollY;
      window.scrollBy({ top: Math.sign(speed) * Math.ceil(Math.abs(speed) / 4), behavior: 'instant' });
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
        delete wall.dataset.drag;
        if (!abort && target >= 0 && card.el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          card.el.animate({ scale: [scale, 1], transformOrigin: [card.el.style.transformOrigin, card.el.style.transformOrigin] },
            { duration: 170, easing: 'ease-out' });
        }
        card.el.style.scale = '';
        card.el.style.transformOrigin = '';
        if (!abort) {
          x = e.clientX;
          y = e.clientY;
          aim();
          swap(wall, slots, from, target, card.drag.x * scale, card.drag.y * scale);
        }
        pick(-1);
      },
    };
  };
}
