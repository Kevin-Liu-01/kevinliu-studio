import { trajectory } from './ranged.js';
import { repeatTime } from './melee.js';
import { figure, print } from './engine.js';

const smooth = 'cubic-bezier(.22,.76,.26,1)';
const rest = { transform: 'none' };
const place = (x, y, scale = 1, angle = 0) => `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale})`;

export function dealCards(animate) {
  for (const zone of document.querySelectorAll('.plane .side')) {
    const dir = zone.getAttribute('data-side') === 'player' ? 1 : -1;
    const cards = [...zone.querySelectorAll('.reserve,.actor')];
    for (const [i, card] of cards.entries()) {
      const lead = card.classList.contains('actor');
      const t = 0.06 * i;
      animate(
        card,
        [
          { opacity: 0, offset: 0 },
          {
            transform: `translate(${-dir * (lead ? 65 : 110)}%,20%) rotate(${-dir * 15}deg) scale(.8)`,
            opacity: 0,
            offset: t,
            easing: smooth,
          },
          { opacity: 1, offset: t + 0.22 },
          { transform: `translateX(${dir * 1.7}%) rotate(${dir * 1.5}deg)`, offset: 0.78, easing: 'ease-in-out' },
          rest,
        ],
        480 + i * 55,
        'linear',
      );
    }
  }
  animate(
    document.querySelector('.versus'),
    [
      { opacity: 0, offset: 0 },
      { opacity: 0, transform: 'scale(.4)', offset: 0.35 },
      { opacity: 1, transform: 'scale(1.12)', offset: 0.75 },
      rest,
    ],
    600,
    'linear',
  );
}

const center = (el) => {
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: el.offsetWidth };
};
export const slideTime = 570;

// Measure the two printed cards before the swap. Bring the full print in
// above the retiring card, leaving the other reserve exactly where it was.
export function slideCards(zone, event, paint, animate) {
  const { team, active } = event.state.sides[event.side];
  const lead = zone.querySelector('.actor');
  const pick = zone.querySelector(`.reserve[data-slot="${active}"]`);
  if (!pick) return;
  const a = center(lead),
    b = center(pick);
  const incoming = team[active],
    slot = team.findIndex((f) => f.uid === event.from);
  const art = new Image();
  art.src = incoming.form ? figure(incoming, 'front', true) : print(incoming.id, false);
  const preview = pick.querySelector('img').src;
  const outgoing = lead.querySelector('img').src;
  const dir = event.side === 'player' ? 1 : -1;
  return {
    ready: art.decode().catch(() => {}),
    start() {
      paint(event.state);
      const bench = zone.querySelector(`.reserve[data-slot="${slot}"]`);
      const image = lead.querySelector('img');
      if (!bench || !image) return;
      // A freshly benched lead already has a full print in memory.
      const thumb = bench.querySelector('img');
      if (!thumb.naturalWidth) thumb.src = outgoing;
      if (!art.naturalWidth) {
        image.src = preview;
        art
          .decode()
          .then(() => {
            if (image.isConnected && image.src === preview) image.src = art.src;
          })
          .catch(() => {});
      }
      const dx = b.x - a.x,
        dy = b.y - a.y;
      animate(
        lead,
        [
          { transform: place(dx, dy, b.w / a.w), easing: 'ease-in' },
          { transform: place(dx * 0.59, dy * 0.59 - a.w * 0.23, 0.84, dir * 9), offset: 0.42, easing: smooth },
          { transform: place(-dx * 0.02, -dy * 0.02, 1.035, -dir * 2), offset: 0.85 },
          rest,
        ],
        slideTime,
        'linear',
      );
      animate(
        bench,
        [
          { transform: place(-dx, -dy, a.w / b.w), easing: 'ease-in-out' },
          { transform: place(-dx * 0.39, -dy * 0.39 + a.w * 0.18, 1.22, -dir * 8), offset: 0.5, easing: smooth },
          rest,
        ],
        slideTime,
        'linear',
      );
      for (const el of zone.querySelectorAll('.actor .stats,.actor .types'))
        animate(el, [{ opacity: 0 }, { opacity: 1 }], slideTime * 0.7);
    },
  };
}

// A physical card strikes with its leading edge. Ranged projects fire
// out of the raised print. Both share the canvas impact and recoil clock.
export function playCard(me, foe, side, box, recipe, hits, miss, animate) {
  const dir = side === 'player' ? 1 : -1;
  const a = center(me),
    b = center(foe),
    w = a.w;
  const source = { x: a.x - box.left + dir * w * 0.29, y: a.y - box.top - w * 0.18 };
  const impact = {
    x: b.x - box.left - dir * w * (recipe.melee ? 0.47 : 0.23),
    y: b.y - box.top - w * (miss ? 0.84 : 0.18),
    nx: -dir,
    ny: 0,
  };
  const hold = (hits - 1) * repeatTime;
  let timing;
  if (recipe.melee) {
    const first = 350;
    const arrivals = Array.from({ length: hits }, (_, i) => first + i * repeatTime);
    const duration = first + hold + 400;
    const dx = b.x - a.x - dir * w * (miss ? 1.15 : 0.93);
    const frames = [
      { ...rest, offset: 0, easing: 'ease-out' },
      { offset: 150 / duration, transform: place(-dir * w * 0.13, -w * 0.05, 1.05, -dir * 7), easing: 'ease-in' },
    ];
    for (const ms of arrivals) {
      if (ms > first)
        frames.push({
          offset: (ms - 86) / duration,
          transform: place(dx - dir * w * 0.19, -w * 0.07, 1.05),
          easing: 'ease-in',
        });
      frames.push({ offset: ms / duration, transform: place(dx, -w * 0.02, 1.01, dir * 6), easing: smooth });
    }
    frames.push({ ...rest, offset: 1, easing: 'linear' });
    timing = { first, duration, arrivals, impact, sources: [source], shots: [] };
    timing.clock = animate(me, frames, duration, 'linear');
  } else {
    timing = trajectory(w, dir, recipe, hits, miss, [source], impact);
    const { first, duration } = timing;
    const pose = place(0, -w * 0.04, 1.03, dir * 3);
    timing.clock = animate(
      me,
      [
        { ...rest, easing: 'ease-in-out' },
        { offset: (first - 75) / duration, transform: place(-dir * w * 0.06, 0, 1, -dir * 3) },
        { offset: first / duration, transform: pose },
        { offset: (first + hold + 55) / duration, transform: pose, easing: smooth },
        rest,
      ],
      duration,
      'linear',
    );
  }
  animate(me, [{ zIndex: 6 }, { zIndex: 6 }], timing.duration, 'linear');
  animate(
    me.querySelector('.print'),
    [rest, { transform: 'translateY(-5%) scale(1.09)', offset: 0.32 }, rest],
    timing.duration,
    'ease-in-out',
  );
  if (miss)
    animate(
      foe,
      [rest, { transform: place(dir * w * 0.08, w * 0.17, 0.91, dir * 13), offset: 0.48 }, rest],
      timing.duration,
      'ease-in-out',
    );
  return timing;
}

export function bendCard(foe, side, quick, heavy, animate) {
  const dir = side === 'player' ? 1 : -1;
  const n = dir * (heavy ? 1.35 : quick ? 0.78 : 1);
  animate(
    foe,
    [
      rest,
      { transform: `translateX(${n * 6}%) rotate(${n * 5}deg) scale(.964)`, offset: 0.24, easing: smooth },
      { transform: `translateX(${-n * 1.4}%) rotate(${-n}deg)`, offset: 0.72 },
      rest,
    ],
    quick ? repeatTime - 8 : 350,
    'ease-out',
  );
  animate(foe.querySelector('.print'), [{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], 130);
}
