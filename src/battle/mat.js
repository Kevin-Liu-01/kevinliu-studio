import { repeatTime } from './melee.js';

const smooth = 'cubic-bezier(.22,.76,.26,1)';
const rest = { transform: 'none' };
const place = (x, y, scale = 1, angle = 0, z = 0, pitch = 0, roll = 0) =>
  `translate3d(${x}px,${y}px,${z}px) rotate(${angle}deg) scale(${scale}) rotateX(${pitch}deg) rotateY(${roll}deg)`;

function shine(card, ms, animate) {
  animate(
    card.querySelector('.laminate i'),
    [{ transform: 'translateX(-115%) skewX(-21deg)' }, { transform: 'translateX(115%) skewX(-21deg)' }],
    ms,
    'ease-in-out',
  );
}

function summon(zone, ms, animate) {
  animate(
    zone.querySelector('.summon'),
    [
      { transform: 'scale(.35,.02)', opacity: 0, offset: 0 },
      { transform: 'scale(.35,.02)', opacity: 0, offset: 0.56, easing: smooth },
      { transform: 'scale(.93,1.07)', opacity: 1, offset: 0.86, easing: 'ease-out' },
      rest,
    ],
    ms,
    'linear',
  );
  animate(zone.querySelector('.actor .print'), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, {}], ms, 'linear');
}

export function dealCards(animate) {
  for (const zone of document.querySelectorAll('.plane .side')) {
    const dir = zone.getAttribute('data-side') === 'player' ? 1 : -1;
    const cards = [...zone.querySelectorAll('.reserve,.actor')];
    for (const [i, card] of cards.entries()) {
      const lead = card.classList.contains('actor');
      const t = 0.06 * i;
      const stock = card.querySelector('.stock');
      animate(
        stock,
        [
          { opacity: 0, offset: 0 },
          {
            transform: `translate3d(${-dir * (lead ? 65 : 110)}%,20%,55px) rotate(${-dir * 15}deg) rotateY(${dir * 42}deg) rotateX(-14deg) scale(.8)`,
            opacity: 0,
            offset: t,
            easing: smooth,
          },
          { opacity: 1, offset: t + 0.22 },
          { transform: place(2 * dir, 0, 1, dir * 1.5, 1, 2), offset: 0.76, easing: 'ease-in-out' },
          { transform: place(0, 0, 1, 0, 3, -1.6), offset: 0.87 },
          rest,
        ],
        480 + i * 55,
        'linear',
      );
      animate(
        card.querySelector('.card-shadow'),
        [{ opacity: 0 }, { opacity: 0, offset: 0.36 }, { opacity: 1 }],
        420 + i * 55,
      );
      shine(card, 610 + i * 75, animate);
    }
    summon(zone, 795, animate);
  }
}

// Both slots are centered by translate: -50% -50%. Measure in the tray's
// local coordinates so perspective is only applied once, even on portrait mats.
export function exchangePath(lead, reserve, dir) {
  const dx = reserve.offsetLeft - lead.offsetLeft,
    dy = reserve.offsetTop - lead.offsetTop;
  const w = lead.offsetWidth,
    ratio = reserve.offsetWidth / w;
  // Project a second copy of the path onto the cloth. It spreads and fades
  // with height instead of riding along on the back of the lifted card.
  function arc(x, y, startScale, { progress, offset, angle, rise, pitch, roll, peak, easing }) {
    const start = { transform: place(x, y, startScale), easing };
    const mx = x * progress,
      my = y * progress + offset * w,
      scale = (1 + startScale) / 2;
    const apex = { offset: peak, easing: smooth };
    return {
      stock: [
        start,
        { ...apex, transform: place(mx, my, scale, angle, w * rise, pitch, roll) },
        { transform: place(-x * 0.016, -y * 0.016, 1.012, -angle * 0.19, w * 0.035, 3, -roll * 0.2), offset: 0.85 },
        rest,
      ],
      shadow: [
        { ...start, opacity: 1 },
        {
          ...apex,
          transform: place(mx + w * rise * 0.22, my + w * rise * 0.35, scale * 1.05, angle),
          opacity: 1 - rise * 1.36,
        },
        { transform: place(-x * 0.016, -y * 0.016), opacity: 1, offset: 0.85 },
        {},
      ],
    };
  }
  return {
    incoming: arc(dx, dy, ratio, {
      progress: 0.59,
      offset: -0.18,
      angle: dir * 9,
      rise: 0.48,
      pitch: -14,
      roll: dir * 19,
      peak: 0.42,
      easing: 'ease-in',
    }),
    outgoing: arc(-dx, -dy, 1 / ratio, {
      progress: 0.39,
      offset: 0.1,
      angle: -dir * 6,
      rise: 0.15,
      pitch: -6,
      roll: -dir * 10,
      peak: 0.5,
      easing: 'ease-in-out',
    }),
  };
}
export const foldTime = 145;
export const slideTime = 570;

// Fold the outgoing projection onto its print while the incoming sheet decodes.
export function slideCards(zone, event, paint, animate, source) {
  const { team, active } = event.state.sides[event.side];
  const lead = zone.querySelector('.actor');
  const pick = zone.querySelector(`.reserve[data-slot="${active}"]`);
  if (!pick) return;
  const path = exchangePath(lead, pick, event.side === 'player' ? 1 : -1);
  const incoming = team[active],
    slot = team.findIndex((f) => f.uid === event.from);
  const sheet = new Image();
  sheet.src = source(incoming, event.side);
  const ready = sheet.decode().catch(() => {});
  const fold = animate(
    zone.querySelector('.summon'),
    [rest, { transform: 'scale(.5,.02)', opacity: 0 }],
    foldTime,
    'ease-in',
    'forwards',
  );
  animate(lead.querySelector('.print'), [{ opacity: 0 }, { opacity: 1 }], foldTime, 'ease-in', 'forwards');
  return {
    start() {
      fold?.cancel();
      paint(event.state);
      const bench = zone.querySelector(`.reserve[data-slot="${slot}"]`);
      if (!bench) return;
      // Leave the printed illustration visible when the sheet is still loading.
      if (!sheet.naturalWidth) {
        const print = lead.querySelector('.print');
        print.style.opacity = '1';
        ready.then(() => {
          if (sheet.naturalWidth) print.style.removeProperty('opacity');
        });
      }
      for (const [slot, track] of [
        [lead, path.incoming],
        [bench, path.outgoing],
      ]) {
        animate(slot.querySelector('.stock'), track.stock, slideTime, 'linear');
        animate(slot.querySelector('.card-shadow'), track.shadow, slideTime, 'linear');
        shine(slot, slideTime, animate);
      }
      animate(lead.querySelector('.stats'), [{ opacity: 0 }, { opacity: 1 }], slideTime * 0.7);
    },
  };
}

// Tip the launch edge into the cloth, then set the card down as its fighter
// lands. A volley stays braced until the last projectile has left the joint.
function playStock(card, dir, timing, animate) {
  const { back, home, first, hold, duration } = timing;
  const wind = back ? 112 : first - 65;
  const lift = back ? 285 : first + hold + 65;
  const land = home ?? duration - 130;
  const w = card.offsetWidth;
  const pose = (at, height, pitch, roll) => ({
    offset: at / duration,
    transform: place(0, 0, 1, 0, w * height, pitch, dir * roll),
    easing: 'ease-in-out',
  });
  animate(
    card.querySelector('.stock'),
    [
      { ...rest, offset: 0, easing: 'ease-out' },
      pose(wind, 0.07, -6, -5),
      pose(lift, 0.1, 7, 5),
      pose(land - 100, 0.045, -2, -2),
      pose(land, 0, 1, 0),
      pose(land + 50, 0.019, -1, 0),
      rest,
    ],
    duration,
    'linear',
  );
  animate(
    card.querySelector('.card-shadow'),
    [
      rest,
      { transform: 'translate(4%,5%) scale(.96)', offset: lift / duration },
      { ...rest, offset: land / duration },
      rest,
    ],
    duration,
  );
  shine(card, Math.min(580, lift + 160), animate);
}

export function bendCard(foe, side, quick, heavy, animate) {
  const dir = side === 'player' ? 1 : -1;
  const n = dir * (heavy ? 1.25 : quick ? 0.75 : 1);
  const duration = quick ? repeatTime - 8 : 380;
  const w = foe.offsetWidth;
  animate(
    foe.querySelector('.stock'),
    [
      rest,
      {
        transform: place(w * n * 0.05, -w * n * 0.03, 1, n * 4, w * Math.abs(n) * 0.15, n * 9, -n * 12),
        offset: 0.22,
        easing: smooth,
      },
      { transform: place(-w * n * 0.01, 0, 1, -n, w * 0.024, -n * 2, n * 2), offset: 0.64 },
      { transform: place(0, 0, 1, 0, w * 0.03, n, 0), offset: 0.81 },
      rest,
    ],
    duration,
    'ease-out',
  );
  animate(
    foe.querySelector('.card-shadow'),
    [rest, { transform: 'translate(4%,7%) scale(.92)', offset: 0.25 }, rest],
    duration,
  );
  if (!quick) shine(foe, duration, animate);
}

// Compose once in board coordinates. Keyframe interpolation, including speed
// changes between actions, is owned by the same timeline as the fighter.
function ease(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

export function cameraPath({ width, height }, start, timing, rate) {
  const { arrivals, impact, back, home } = timing;
  const first = arrivals[0],
    last = arrivals.at(-1);
  const melee = back != null;
  const pull = melee ? back - 115 : last + 84;
  const duration = melee ? home + 62 : timing.duration;
  const reach = ((melee ? 0.54 : 0.32) * (width < height ? 0.75 : 1)) / Math.sqrt(rate);
  const frames = [];
  // Anchor the move wide enough to keep the muzzle and target in shot.
  // A close attack follows the runner the rest of the way to contact.
  const bound = (n) => Math.max(-0.465, Math.min(0.465, n));
  const sample = (ms) => {
    const follow = ease((ms - first * 0.18) / (first * 0.85));
    const blend = melee ? 0.1 + follow * 0.9 : 0.34 + follow * 0.32;
    const px = (start.x + (impact.x - start.x) * blend) / width;
    const py = (start.y + (impact.y - start.y) * blend) / height;
    const inView = ease(ms / (first + 38));
    const out = ease((ms - pull) / (duration - pull));
    const push = inView * (1 - out) * reach;
    const x = bound((0.5 - px) * 1.65) * push;
    const y = bound((0.5 - py) * 1.65 + 0.16) * push;
    return { offset: ms / duration, zoom: 1 + push, x, y };
  };
  // One continuous hold across a whole combo. Start easing back before the
  // return stride, arriving at the wide shot as the fighter settles.
  for (let ms = 0; ms < first + 38; ms += 32) frames.push(sample(ms));
  frames.push(sample(first + 38));
  for (let ms = pull; ms < duration; ms += 32) frames.push(sample(ms));
  frames.push(sample(duration));
  return { duration, frames };
}

export function followAttack(zone, box, start, timing, rate, animate) {
  const world = zone.closest('.world');
  const card = zone.querySelector('.actor');
  const { duration, frames } = cameraPath(box, start, timing, rate);
  const view = frames.map(({ offset, zoom, x, y }) => ({
    offset,
    transform: `translate3d(${x * 100}%,${y * 100}%,0) scale(${zoom})`,
  }));
  // The two lead slots are opposite one another. Orbit around their shared
  // diagonal in *table space*, so neither projection slides off its card.
  const dir = zone.dataset.side === 'player' ? 1 : -1;
  const ax = dir * (zone.offsetWidth / 2 - card.offsetLeft);
  const ay = dir * (zone.offsetHeight / 2 - card.offsetTop);
  const orbit = frames.map(({ offset, zoom }) => ({
    offset,
    transform: `var(--view) rotate3d(${ax},${ay},0,${(zoom - 1) * 17}deg)`,
  }));
  animate(world, view, duration, 'linear');
  for (const surface of world.querySelectorAll('.cloth,.tray')) animate(surface, orbit, duration, 'linear');
  playStock(card, dir, timing, animate);
}
