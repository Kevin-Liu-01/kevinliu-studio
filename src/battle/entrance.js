import { coach, throwTime, windup } from './trainers.js';
import { openingPath, moveCamera } from './camera.js';
import { gaitOf } from './travel.js';

// Center of the tiny thrown object in each 96 × 128 trainer cel.
// Front release is cell 6, rear release is cell 15.
const release = {
  bram: [11, 52, 89, 31],
  coda: [6, 53, 80, 26],
  iona: [8, 46, 84, 28],
  mae: [9, 48, 82, 38],
  noor: [9, 45, 81, 28],
  oren: [6, 47, 78, 25],
  sol: [6, 47, 82, 32],
  tavi: [6, 48, 86, 28],
};

// A star set in a split brass casing. Each half opens on touchdown.
const orb = `<svg viewBox="-20 -20 40 40" aria-hidden="true">
  <path fill="currentColor" d="M0-18 5-6 18 0 5 6 0 18-5 6-18 0-5-6Z"/>
  ${[1, -1]
    .map(
      (d) => `<g><g transform="scale(${d} 1)">
    <path fill="#10192d" d="M1-18H8L15-12 19-5V5L15 12 8 18H1V8L8 0 1-8Z"/>
    <path fill="#be7946" d="M3-16H8L15-9 17-3V4L13 11 7 16H3V9L10 0 3-9Z"/>
    <path fill="#ffdf90" d="M3-16H8L15-9 17-3 12-6 8-11 3-11ZM4 13 11 5 10 10 6 14H4Z"/>
    <path fill="currentColor" d="M7-9 14-6V4L8 9 12 0Z"/>
    <path fill="#fff8cc" d="M4-16H8L12-12H8L4-14Z"/>
  </g></g>`,
    )
    .join('')}
  <path fill="white" d="M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z"/>
</svg>`;

export function openingCue(player) {
  const lead = player ? 2330 : 460;
  const toss = lead + windup;
  return { lead, toss, land: toss + 505 };
}

function marks(zone, box, player) {
  const trainer = zone.querySelector('.trainer'),
    fighter = zone.querySelector('.fighter');
  const hand = trainer.getBoundingClientRect(),
    body = fighter.getBoundingClientRect();
  const id = trainer.dataset.src.split('/').pop().split('.')[0];
  const [x, y] = release[id].slice(player ? 2 : 0);
  const card = document.querySelector(`.plate[data-side="${zone.dataset.side}"] .print`);
  return {
    trainer,
    fighter,
    player,
    zone,
    card,
    slot: card?.getBoundingClientRect(),
    coachX: hand.left - box.left + hand.width / 2,
    coachY: hand.top - box.top + hand.height / 2,
    coachHeight: hand.height,
    ...openingCue(player),
    fromX: hand.left - box.left + (hand.width * x) / 96,
    fromY: hand.top - box.top + (hand.height * y) / 128,
    x: body.left - box.left + body.width / 2,
    y: body.top - box.top + body.height * 0.875,
    width: body.width,
    air: ['float', 'fly'].includes(gaitOf(fighter.querySelector('.figure').dataset.model)),
  };
}

export function entrance(layer, animate, rate, play) {
  const box = layer.getBoundingClientRect();
  const teams = ['rival', 'player'].map((side) =>
    marks(document.querySelector(`.side[data-side="${side}"]`), box, side === 'player'),
  );
  const nodes = [];
  const add = (parent, cls) => {
    const el = document.createElement('span');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    parent.append(el);
    nodes.push(el);
    return el;
  };
  // The controls are already live. All delayed effects belong to this one
  // cancellable sequence and use the same timeline as the trainers.
  function at(delay, el, frames, ms, easing = 'linear', fill = 'both') {
    const a = animate(el, frames, ms, easing, fill);
    a.effect.updateTiming({ delay: delay / rate });
    return a;
  }
  const camera = openingPath(box, teams);
  const { duration } = camera;
  const world = layer.parentElement;
  const finished = moveCamera(world, camera, animate, box);
  const matte = add(world.parentElement, 'opening-frame');
  at(
    0,
    matte,
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { opacity: 1, offset: 0.75 },
      { opacity: 0, offset: 0.91 },
      { opacity: 0 },
    ],
    duration,
  );
  at(duration - 590, document.querySelector('.score'), [{ opacity: 0 }, { opacity: 1 }], 350, 'ease-out');

  for (const { zone, trainer, fighter, player, air, fromX, fromY, x, y, width, lead, toss, land, card, slot } of teams) {
    const dir = player ? 1 : -1;
    const flight = land - toss;
    // Deal both prints into their HUD slots as the camera returns to the wide shot.
    if (card && slot) {
      const deal = duration - (player ? 580 : 645);
      const view = camera.sample(deal);
      const dx = box.left + box.width * (0.5 + view.x) + (x - box.width / 2) * view.zoom - slot.left - slot.width / 2;
      const dy = box.top + box.height * (0.5 + view.y) + (y - box.height / 2) * view.zoom - slot.top - slot.height / 2;
      const lift = Math.min(width * 0.35, box.height * 0.26);
      at(
        deal,
        card,
        [
          { opacity: 0, transform: `translate3d(${dx}px,${dy}px,0) rotateY(75deg) scale(.15)`, easing: 'ease-out' },
          {
            opacity: 1,
            transform: `translate3d(${dx}px,${dy - lift}px,0) rotate(${-dir * 9}deg) scale(1.72)`,
            offset: 0.33,
            easing: 'ease-in-out',
          },
          { opacity: 1, transform: 'rotate(var(--turn))', offset: 1 },
        ],
        560,
      );
    }
    for (const [i, reserve] of zone.querySelectorAll('.reserve').entries()) {
      at(
        duration - 860 + i * 120,
        reserve,
        [
          { opacity: 0, transform: `translate(${-dir * 22}%, -12%) scale(.76)` },
          { opacity: 1, transform: 'scale(1.05,.96)', offset: 0.72 },
          { opacity: 1, transform: 'none' },
        ],
        410,
        'ease-out',
      );
    }
    const height = Math.min(width * 0.36, box.height * 0.18, Math.min(fromY, y) - box.height * 0.2);
    const route = Array.from({ length: 41 }, (_, i) => {
      const t = Math.max(0, Math.min(1, ((i * throwTime) / 40 - windup) / flight));
      return {
        x: fromX + (x - fromX) * t,
        floor: y,
        y: fromY + (y - fromY) * t - 4 * t * (1 - t) * height,
      };
    });
    coach(trainer, player, 'throw', throwTime, (...args) => at(lead, ...args), 0, { box, route });
    const device = add(layer, 'launch-orb');
    device.dataset.side = zone.dataset.side;
    device.innerHTML = orb;
    const path = Array.from({ length: 21 }, (_, i) => {
      const u = i / 20;
      const px = fromX + (x - fromX) * u,
        py = fromY + (y - fromY) * u - 4 * u * (1 - u) * height;
      return {
        transform: `translate3d(${px}px,${py}px,0) rotate(${dir * (u - 1) * 450}deg) scale(${0.38 + 0.62 * u + 0.53 * Math.sin(Math.PI * u)})`,
      };
    });
    // A few fading points trace the arc even over a bright floor.
    for (const i of [4, 8, 12, 16]) {
      const trail = add(layer, 'launch-trail');
      trail.dataset.side = zone.dataset.side;
      trail.style.transform = path[i].transform;
      at(toss + (flight * i) / 20, trail, [{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0 }], 170);
    }
    const arc = at(toss, device, path, flight);
    arc.onfinish = () => play('bt.launch');
    at(
      toss,
      device.firstChild,
      [{ opacity: 0 }, { offset: 0.035, opacity: 1 }, { offset: 0.82, opacity: 1 }, { opacity: 0 }],
      flight + 160,
    );
    for (const [i, half] of device.querySelectorAll('svg>g').entries())
      at(
        land,
        half,
        [{ transform: 'none' }, { transform: `translate(${i ? -31 : 31}px,-10px) rotate(${i ? -68 : 68}deg)` }],
        165,
        'ease-out',
      );

    // The light and shockwave sit behind the emerging sprite. Nothing in
    // the throw changes the placement of its pad, reserves or nameplate.
    const pad = zone.querySelector('.pad');
    at(land - 170, pad, [{ opacity: 0 }, { opacity: 0.86 }], 230, 'ease-out');
    const beam = add(pad, 'launch-beam'),
      ring = add(pad, 'launch-ring');
    at(
      land,
      ring,
      [
        { opacity: 0, transform: 'scale(.05)' },
        { opacity: 1, offset: 0.08 },
        { opacity: 0.9, offset: 0.3 },
        { opacity: 0, transform: 'scale(1.24)' },
      ],
      460,
      'ease-out',
    );
    at(
      land,
      beam,
      [
        { opacity: 0, transform: 'scale(.1,.04)' },
        { opacity: 1, transform: 'scale(.28,1.13)', offset: 0.19 },
        { opacity: 0.86, transform: 'scale(1,1)', offset: 0.44 },
        { opacity: 0, transform: 'scale(1.13,.72)' },
      ],
      435,
    );
    for (let i = 0; i < 8; i++) {
      const spark = add(pad, 'launch-spark');
      const dx = (i % 2 ? 1 : -1) * width * (0.13 + 0.044 * i);
      const dy = width * (0.24 + ((i * 3) % 7) * 0.065);
      at(
        land + i * 9,
        spark,
        [
          { opacity: 0, transform: 'scale(.4)' },
          { opacity: 1, offset: 0.18 },
          { opacity: 0, transform: `translate(${dx}px,${-dy}px) rotate(180deg)` },
        ],
        385,
        'ease-out',
      );
    }
    at(
      land + 26,
      fighter,
      [
        { opacity: 0, transform: 'scale(.07,.08)', filter: 'brightness(3)', easing: 'ease-out' },
        {
          opacity: 1,
          transform: 'translateY(-6%) scale(.74,.81)',
          filter: 'brightness(2.35)',
          offset: 0.24,
          easing: 'ease-out',
        },
        {
          opacity: 1,
          transform: air ? 'translateY(-11%) scale(1.04)' : 'translateY(-4%) scale(.99,1.07)',
          filter: 'brightness(1)',
          offset: 0.46,
          easing: 'ease-in',
        },
        {
          opacity: 1,
          transform: air ? 'translateY(2%) scale(1.01,.98)' : 'scale(1.055,.91)',
          offset: 0.7,
          easing: 'ease-out',
        },
        { opacity: 1, transform: 'none', filter: 'brightness(1)' },
      ],
      510,
    );
  }
  return { finished, clear: () => nodes.forEach((n) => n.remove()) };
}

// A downed lead folds into its orb on the way to the empty reserve slot.
// Follow the exchange's existing lane, including its depth and perspective.
export function recall(body, route, ms, animate) {
  const token = document.createElement('span');
  token.className = 'recall';
  token.innerHTML = orb;
  body.before(token);
  animate(token, route.body, ms, 'linear', 'both');
  animate(
    token.firstChild,
    [
      { opacity: 0, transform: 'scale(.1)' },
      { opacity: 0, transform: 'scale(.1)', offset: 0.04 },
      { opacity: 1, transform: 'translateY(-55%) scale(1.1)', offset: 0.2, easing: 'ease-out' },
      { opacity: 1, transform: 'translateY(-155%) rotate(190deg)', offset: 0.48, easing: 'ease-in' },
      { opacity: 1, transform: 'translateY(-65%) rotate(350deg)', offset: 0.79 },
      { opacity: 0, transform: 'scale(.5) rotate(360deg)', offset: 0.91 },
      { opacity: 0, transform: 'scale(.5) rotate(360deg)' },
    ],
    ms,
    'linear',
    'both',
  );
  const gray = 'grayscale(1) brightness(.54)';
  const pose = body.style.backgroundPosition;
  animate(
    body,
    [
      { opacity: 1, backgroundPosition: pose, filter: gray },
      { opacity: 0.84, backgroundPosition: pose, filter: 'brightness(3)', offset: 0.09 },
      { opacity: 0, backgroundPosition: pose, filter: 'brightness(4)', offset: 0.18 },
      { opacity: 0, backgroundPosition: '0% 0%', filter: 'brightness(2)', offset: 0.8 },
      { opacity: 1, backgroundPosition: '0% 0%', filter: gray, offset: 0.95 },
      { opacity: 1, backgroundPosition: '0% 0%', filter: gray },
    ],
    ms,
    'linear',
    'both',
  );
}
