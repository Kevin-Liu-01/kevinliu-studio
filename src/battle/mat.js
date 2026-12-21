import { repeatTime } from './melee.js';

const smooth = 'cubic-bezier(.22,.76,.26,1)';
const rest = { transform: 'none' };
const place = (x, y, scale = 1, angle = 0, z = 0) =>
  `translate3d(${x}px,${y}px,${z}px) rotate(${angle}deg) scale(${scale})`;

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
  return {
    incoming: [
      { transform: place(dx, dy, ratio), easing: 'ease-in' },
      {
        transform: place(dx * 0.59, dy * 0.59 - w * 0.18, (1 + ratio) / 2, dir * 9, w * 0.48),
        offset: 0.42,
        easing: smooth,
      },
      { transform: place(-dx * 0.02, -dy * 0.02, 1.025, -dir * 2, w * 0.04), offset: 0.85 },
      rest,
    ],
    outgoing: [
      { transform: place(-dx, -dy, 1 / ratio), easing: 'ease-in-out' },
      {
        transform: place(-dx * 0.39, -dy * 0.39 + w * 0.1, (1 + 1 / ratio) / 2, -dir * 6, w * 0.11),
        offset: 0.5,
        easing: smooth,
      },
      rest,
    ],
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
      animate(lead, path.incoming, slideTime, 'linear');
      animate(bench, path.outgoing, slideTime, 'linear');
      summon(zone, slideTime, animate);
      for (const el of zone.querySelectorAll('.actor .stats,.actor .types'))
        animate(el, [{ opacity: 0 }, { opacity: 1 }], slideTime * 0.7);
    },
  };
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
}
