// Restore before the browser sees the lazy grid images. Keep native card links,
// including on touch, and use the same discipline filter for either view.
(() => {
  const page = document.querySelector('.cards-page');
  const views = page.querySelector('.card-views');
  const names = page.querySelector('.tl-key input');
  const key = 'kl:view:cards';
  function select(timeline) {
    page.toggleAttribute('data-timeline', timeline);
    for (const button of views.children) {
      button.setAttribute('aria-pressed', String((button.getAttribute('aria-controls') === 'timeline') === timeline));
    }
  }
  // One reversible timeline for every matching pair, independent of sort order.
  // Read each layout once. During playback only transform and opacity change.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let flight;
  function finish() {
    if (!flight) return;
    for (const anim of flight.animations) anim.cancel();
    flight.layer.remove();
    page.removeAttribute('data-flying');
    flight = null;
  }

  function switchTo(timeline) {
    if (timeline === page.hasAttribute('data-timeline')) return;
    if (flight) {
      select(timeline);
      for (const anim of flight.animations) anim.reverse();
      return;
    }
    if (reduced.matches || document.documentElement.hasAttribute('data-paused') || !page.animate) {
      select(timeline);
      return;
    }
    const grid = page.querySelector('#grid');
    const chart = page.querySelector('#timeline');
    if (!grid) return select(timeline);

    // A date range may occupy only a few pixels of a full-width touch target.
    // Measure the ink itself, including the pace scale and the names gutter.
    const measure = (bars) => {
      const boxes = new Map();
      for (const a of page.querySelectorAll(bars ? '.clips a:not(.off)' : 'li:not([hidden]) .t')) {
        const el = a.querySelector(bars ? 'i' : '.mini');
        const rect = el.getBoundingClientRect();
        if (rect.width && rect.height) boxes.set(a.getAttribute('href'), { el, rect });
      }
      return boxes;
    };
    const from = measure(!timeline);
    select(timeline);
    const to = measure(timeline);
    const cards = timeline ? from : to;
    const bars = timeline ? to : from;

    const layer = document.createElement('div');
    layer.className = 'card-flight';
    layer.inert = true;
    layer.setAttribute('aria-hidden', 'true');
    const animations = [];
    const height = innerHeight;
    const visible = r => r.top < height && r.bottom > 0;
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const center = r => [r.left + r.width / 2, r.top + r.height / 2];
    // Start and end in grid-to-timeline order even when playing backwards.
    const duration = 455;
    function play(el, frames) {
      const anim = el.animate(frames, { duration, fill: 'both' });
      if (!timeline) {
        anim.currentTime = duration;
        anim.reverse();
      }
      animations.push(anim);
    }
    function place(el, r) {
      Object.assign(el.style, {
        left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px',
      });
      layer.append(el);
      return el;
    }
    for (const [href, card] of cards) {
      const bar = bars.get(href);
      if (!bar) continue;
      const a = card.rect, b = bar.rect;
      if (!visible(a) && !visible(b)) continue;
      const [x, y] = center(a), [u, v] = center(b);
      const end = clamp(v, -28, height + 28);
      const delay = .1 * clamp(x / innerWidth, 0, 1);
      const stripe = place(document.createElement('i'), b);
      stripe.style.background = bar.el.parentNode.style.getPropertyValue('--e');

      // Continue the motion below the fold as short strokes. Do not clone,
      // decode or move artwork that the visitor cannot see.
      if (!visible(a)) {
        const shift = clamp((x-u) * .18, -80, 80);
        play(stripe, [
          { opacity: 0, transform: 'translate(' + shift + 'px,46px) scaleX(.25)', offset: 0 },
          { opacity: 0, transform: 'translate(' + shift + 'px,46px) scaleX(.25)',
            offset: .31 + clamp(v/height, 0, 1) * .18, easing: 'cubic-bezier(.22,.65,.23,1)' },
          { opacity: 1, transform: 'none' },
        ]);
        continue;
      }

      // Both layers pass through the same silhouette with a continuous
      // velocity. The illustration gives way to ink before it gets too flat.
      const track = (r, face) => {
        const [ox, oy] = center(r);
        const pose = (t, w, h) => 'translate(' + (x + (u - x) * t - ox) + 'px,' +
          (y + (end - y) * t - oy) + 'px) scale(' + w / r.width + ',' + h / r.height + ')';
        const first = pose(0, a.width, a.height);
        const fold = pose(.48, a.width * .43 + b.width * .23, a.height * .16);
        const last = pose(1, b.width, b.height);
        return [
          { offset: 0, transform: first, opacity: face ? 1 : 0 },
          { offset: delay, transform: first, opacity: face ? 1 : 0, easing: 'cubic-bezier(.42,0,.72,.52)' },
          { offset: .24 + delay, opacity: face ? 1 : .6 },
          { offset: .41 + delay, transform: fold, opacity: face ? 0 : 1, easing: 'cubic-bezier(.28,.53,.2,1)' },
          { offset: .9 + delay, transform: last, opacity: face ? 0 : 1 },
          { offset: 1, transform: last, opacity: face ? 0 : 1 },
        ];
      };
      play(stripe, track(b, false));
      play(place(card.el.cloneNode(true), a), track(a, true));
    }
    if (!animations.length) return;
    page.setAttribute('data-flying', '');
    document.body.append(layer);
    // Keep the controls responsive during the flight. Captions follow the
    // pictures and the footer settles with the shorter layout.
    play(grid, [{ opacity: 1 }, { offset: .24, opacity: 0 }, { opacity: 0 }]);
    const reveal = [{ opacity: 0 }, { offset: .57, opacity: 0 }, { opacity: 1 }];
    play(chart, reveal);
    const footer = document.querySelector('footer.foot');
    if (footer) play(footer, reveal);
    flight = { layer, animations };
    animations[0].onfinish = () => { if (flight?.layer === layer) finish(); };
  }

  for (const event of ['resize', 'scroll', 'pagehide']) window.addEventListener(event, finish, { passive: true });
  document.addEventListener('site:language', finish);
  document.addEventListener('pointerdown', e => { if (!views.contains(e.target)) finish(); }, true);
  document.addEventListener('keydown', e => { if (!views.contains(e.target) || e.key === 'Tab') finish(); }, true);
  reduced.addEventListener('change', finish);

  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify([page.hasAttribute('data-timeline'), names.checked]));
    } catch {}
  }
  try {
    const [timeline, labeled] = JSON.parse(sessionStorage.getItem(key) || '[]');
    names.checked = labeled === true;
    select(timeline === true);
  } catch {}
  views.hidden = false;
  views.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    switchTo(button.getAttribute('aria-controls') === 'timeline');
    save();
  });
  names.addEventListener('change', save);
})();
