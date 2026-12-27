// Restore before first paint. On a press, commit visibility immediately
// and animate just the visible cards from their current screen positions.
(() => {
  const group = document.querySelector('.filt');
  const list = document.querySelector('.posters');
  if (!group || !list) return;
  const buttons = Array.from(group.querySelectorAll('button'));
  const posters = Array.from(list.children);
  const lanes = document.querySelector('.tl')?.querySelectorAll('[data-d]') || [];
  const key = 'kl:seg:cards';
  const motion = new Map();
  let current = 0;

  function visible() {
    const positions = new Map();
    const height = innerHeight;
    for (const item of posters) {
      if (item.hidden) continue;
      const rect = item.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < height) positions.set(item, rect);
    }
    return positions;
  }

  function select(index, save) {
    if (index === current || !buttons[index]) return;
    const discipline = buttons[index].dataset.d;
    const hide = item => !!discipline && !item.dataset.d.split(' ').includes(discipline);
    const animate = save && typeof matchMedia === 'function' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !document.documentElement.hasAttribute('data-paused') && list.animate;
    const before = animate && list.getClientRects().length && visible();
    for (const animation of motion.values()) animation.cancel();
    motion.clear();

    buttons[current].setAttribute('aria-pressed', 'false');
    buttons[index].setAttribute('aria-pressed', 'true');
    current = index;
    for (const item of posters) {
      const hidden = hide(item);
      if (item.hidden !== hidden) item.hidden = hidden;
    }
    for (const lane of lanes) lane.classList.toggle('off', hide(lane));
    if (save) try { sessionStorage.setItem(key, String(index)); } catch {}

    if (!before) return;
    for (const [item, rect] of visible()) {
      const old = before.get(item);
      if (old && old.left === rect.left && old.top === rect.top) continue;
      const from = old
        ? { translate: (old.left - rect.left) + 'px ' + (old.top - rect.top) + 'px' }
        : { translate: '0 6px', opacity: 0 };
      const animation = item.animate([from, { translate: '0 0', opacity: 1 }],
        { duration: 155, easing: 'cubic-bezier(.2,.8,.2,1)' });
      motion.set(item, animation);
      animation.onfinish = () => { if (motion.get(item) === animation) motion.delete(item); };
    }
  }
  group.addEventListener('click', event => select(buttons.indexOf(event.target.closest('button')), true));
  try { select(Number(sessionStorage.getItem(key)), false); } catch {}
})();
