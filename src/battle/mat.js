import { moveCamera } from './camera.js';
import { repeatTime } from './melee.js';

export function lifeTone(hp, max) {
  return hp <= 0 ? 'out' : hp <= max * 0.25 ? 'low' : hp <= max * 0.5 ? 'half' : 'full';
}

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
}

// The table is already projected by the tray. A hand is upright, so it
// starts at the projected deck centre and sheds the tilt as it reaches us.
export function dealPath({ x, y, scale, angle, pitch, width, dir, flip, hand }) {
  const turn = flip ? dir * 180 : 0;
  const lift = width * (hand ? 0.66 : 0.42);
  return [
    { transform: place(x, y, scale, 0, 0, pitch, turn), offset: 0, easing: 'ease-in' },
    {
      transform: place(x * 0.82, y * 0.82 - lift * 0.45, scale * 1.08, -dir * 8, lift * 0.7, pitch - 9, turn * 0.91),
      offset: 0.25,
      easing: 'linear',
    },
    {
      transform: place(x * 0.48, y * 0.48 - lift * 0.68, (scale + 1) * 0.55, dir * 5, lift, -14, turn * 0.49),
      offset: 0.46,
      easing: 'cubic-bezier(.16,.62,.25,1)',
    },
    { transform: place(-x * 0.009, -y * 0.009, 1.01, angle + dir * 1.8, 2, 2), offset: 0.87, easing: 'ease-in-out' },
    { transform: place(0, 0, 1, angle), offset: 1 },
  ];
}

function deliveries(zone) {
  const deck = zone.querySelector('.draw-stack');
  const source = deck.getBoundingClientRect();
  const dir = zone.dataset.side === 'player' ? 1 : -1;
  const tilt = parseFloat(getComputedStyle(deck).getPropertyValue('--tilt'));
  return [...zone.querySelectorAll('.reserve,.actor,.in-hand')].map((card, i) => {
    const hand = card.classList.contains('in-hand');
    const stock = hand ? card : card.querySelector('.stock');
    const dest = hand && card.getBoundingClientRect();
    const width = card.offsetWidth;
    const flip = !hand || dir === 1;
    const frames = dealPath({
      x: hand ? source.x + source.width / 2 - dest.x - dest.width / 2 : deck.offsetLeft - card.offsetLeft,
      y: hand ? source.y + source.height / 2 - dest.y - dest.height / 2 : deck.offsetTop - card.offsetTop,
      scale: (hand ? source.width : deck.offsetWidth) / width,
      angle: hand ? parseFloat(getComputedStyle(card).rotate) || 0 : 0,
      pitch: hand ? tilt : 0,
      width,
      dir,
      flip,
      hand,
    });
    const delay = (hand ? 615 + (i - 3) * 102 : i * 144) + (dir === 1 ? 75 : 0);
    return { card, stock, frames, delay, flip, hand };
  });
}

export function dealCards(animate) {
  const zones = [...document.querySelectorAll('.plane .side')];
  const cards = zones.flatMap(deliveries);
  const backs = [];
  const motions = [];
  for (const { card, stock, frames, delay, flip, hand } of cards) {
    if (flip) {
      const back = document.createElement('span');
      back.className = 'sleeve reverse';
      stock.append(back);
      backs.push(back);
    }
    const duration = hand ? 545 : 620;
    // The fan's CSS rotate would turn a screen-space translation around
    // the destination. Fold it into the final transform for this flight.
    if (hand) for (const frame of frames) frame.rotate = '0deg';
    // A backwards fill holds each card on top of its own deck. The effect
    // shares the scene playback rate and cancellation path, including Skip.
    const flight = animate(stock, frames, duration, 'linear', 'backwards', delay);
    motions.push(flight.finished);
    if (!hand) {
      animate(
        card.querySelector('.card-shadow'),
        [{ opacity: 0 }, { opacity: 0, offset: 0.69 }, { opacity: 1 }],
        delay + duration,
      );
      shine(card, delay + duration + 215, animate);
    }
  }
  for (const zone of zones) summon(zone, zone.getAttribute('data-side') === 'player' ? 1430 : 1290, animate);
  return {
    finished: Promise.allSettled(motions),
    clear() {
      for (const back of backs) back.remove();
    },
  };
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
  sheet.decode().catch(() => {});
  const fold = animate(
    zone.querySelector('.summon'),
    [rest, { transform: 'scale(.5,.02)', opacity: 0 }],
    foldTime,
    'ease-in',
    'forwards',
  );
  return {
    start(held) {
      fold?.cancel();
      paint(event.state);
      summon(zone, slideTime + 70, animate);
      if (held) {
        const frames = Array.from({ length: 21 }, (_, i) => {
          const offset = i / 20;
          const gain = 1 - offset * offset * (3 - 2 * offset);
          return { offset, x: held.x * gain, y: held.y * gain, zoom: 1 + (held.zoom - 1) * gain };
        });
        tableView(zone, { frames, duration: slideTime }, animate);
      }
      const bench = zone.querySelector(`.reserve[data-slot="${slot}"]`);
      if (!bench) return;
      for (const [slot, track] of [
        [lead, path.incoming],
        [bench, path.outgoing],
      ]) {
        animate(slot.querySelector('.stock'), track.stock, slideTime, 'linear');
        animate(slot.querySelector('.card-shadow'), track.shadow, slideTime, 'linear');
        shine(slot, slideTime, animate);
      }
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

function tableView(zone, { frames, duration }, animate, handoff) {
  const world = zone.closest('.world');
  const card = zone.querySelector('.actor');
  // The two lead slots are opposite one another. Orbit around their shared
  // diagonal in *table space*, so neither projection slides off its card.
  const dir = zone.dataset.side === 'player' ? 1 : -1;
  const ax = dir * (zone.offsetWidth / 2 - card.offsetLeft);
  const ay = dir * (zone.offsetHeight / 2 - card.offsetTop);
  const orbit = frames.map(({ offset, zoom }) => ({
    offset,
    transform: `var(--view) rotate3d(${ax},${ay},0,${(zoom - 1) * 17}deg)`,
  }));
  const done = moveCamera(world, { frames, duration }, animate, undefined, handoff);
  for (const surface of world.querySelectorAll('.cloth,.tray')) {
    const motion = animate(surface, orbit, duration, 'linear', handoff ? 'forwards' : 'none');
    handoff?.animations.push(motion);
  }
  return done;
}

export function playMatAttack(zone, timing, animate, handoff) {
  const done = timing.framing && tableView(zone, timing.framing, animate, handoff);
  playStock(zone.querySelector('.actor'), zone.dataset.side === 'player' ? 1 : -1, timing, animate);
  return done;
}
