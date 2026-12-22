import { switchPath, moveCamera } from './camera.js';
import { recall } from './entrance.js';
import { crossing, gaitOf, stride, travelRows } from './travel.js';
import { coach } from './trainers.js';
import { source, leadToRest, printSource } from './sprites.js';

export const cueTime = 130;
export const exchangeTime = 1040;

function anchor(el, box, small = false) {
  const rect = el.getBoundingClientRect();
  return {
    x: rect.x - box.x + rect.width / 2,
    y: rect.y - box.y + rect.height * 0.875,
    width: rect.width * (small ? 1.25 : 1),
  };
}

function load(src) {
  const img = new Image();
  img.src = src;
  const ready = img.decode().catch(() => {});
  return { img, ready };
}

// Keep the existing art on screen if the larger destination atlas is still
// in flight at landing. Its opening frame is identical to the idle strip.
function holdUntilReady(node, asset, previous) {
  const { img, ready } = asset;
  if (!node || node.dataset.src !== img.getAttribute('src') || img.naturalWidth) return;
  node.classList.add('awaiting');
  node.style.setProperty('--fallback', previous);
  ready.then(() => {
    if (img.naturalWidth) {
      node.classList.remove('awaiting');
      node.style.removeProperty('--fallback');
    }
  });
}

function travel(node, img, route, width, animate, fallen) {
  const wrapper = document.createElement('span');
  wrapper.className = 'exchange';
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.style.width = width + 'px';
  wrapper.dataset.depth = route.high ? 'back' : 'front';
  const body = document.createElement('span');
  const shadow = document.createElement('span');
  wrapper.append(shadow, body);
  node.closest('.side').append(wrapper);
  if (!fallen && img.complete && img.naturalWidth) {
    body.style.backgroundImage = `url("${img.src}")`;
    body.style.backgroundSize = `${stride * 100}% ${travelRows * 100}%`;
    const keys = route.poses.map(({ cell, offset }) => ({
      offset,
      easing: 'step-end',
      backgroundPosition: `${((cell % stride) * 100) / (stride - 1)}% ${(Math.floor(cell / stride) * 100) / (travelRows - 1)}%`,
    }));
    body.style.backgroundPosition = keys.at(-1).backgroundPosition;
    animate(body, keys, exchangeTime, 'linear', 'both');
  } else {
    const sourceEl = node.querySelector('.figure,.portrait');
    body.style.backgroundImage = sourceEl.style.backgroundImage;
    body.style.backgroundSize = sourceEl.matches('.figure') ? '800% 800%' : '800% 100%';
    if (fallen) {
      body.style.backgroundPosition = getComputedStyle(sourceEl).backgroundPosition;
      body.dataset.out = 'true';
      recall(body, route, exchangeTime, animate);
    }
  }
  node.dataset.moving = '';
  animate(shadow, route.ground, exchangeTime, 'linear', 'both');
  animate(body, route.body, exchangeTime, 'linear', 'both');
  return () => {
    wrapper.remove();
    delete node.dataset.moving;
  };
}

const layoutOf = (side) => document.querySelector(`.side[data-side="${side}"] .figure`)?.dataset.layout;

// On a knockout the engine may already have picked the replacement. Decode
// just that fighter while the camera is still on the finishing blow.
export function preloadReplacement({ side, state }) {
  const layout = layoutOf(side);
  const group = state.sides[side];
  const incoming = group.team[group.active];
  return {
    print: load(printSource(incoming)),
    forward: load(source(incoming, side, 'travel', layout)),
    leadArt: load(source(incoming, side, 'sheets', layout)),
  };
}

export function exchange(zone, event, animate, rate, prepared) {
  const { side, from, state } = event;
  const group = state.sides[side];
  const slot = group.team.findIndex((f) => f.uid === from);
  const outgoing = group.team[slot],
    incoming = group.team[group.active];
  const card = zone.querySelector('.fighter');
  const replacement = zone.querySelector(`.reserve[data-slot="${group.active}"]`);
  if (!outgoing || !replacement || !card.querySelector('.figure')) return;
  // Only the two moving fighters fetch travel rows. The trainer signals
  // while those decode and the lead settles from its current idle phase.
  const { print, forward, leadArt } = prepared ?? preloadReplacement(event);
  const back = outgoing.hp ? load(source(outgoing, side, 'travel', layoutOf(side))) : null;
  const reserveArt = load(source(outgoing, side, 'portraits', layoutOf(side)));
  const oldLead = card.querySelector('.figure').style.backgroundImage;
  const oldBench = replacement.querySelector('.portrait').style.backgroundImage;
  coach(zone.querySelector('.trainer'), side === 'player', 'enter', exchangeTime, animate);
  if (outgoing.hp) leadToRest(card.querySelector('.figure'), cueTime, animate);
  // Walk the visible eight-cell portrait back to the same neutral pose.
  const portrait = replacement.querySelector('.portrait');
  const x = parseFloat(getComputedStyle(portrait).backgroundPositionX);
  const cell = Math.round((x - 1.388889) * 0.072);
  if (cell > 0)
    animate(
      portrait,
      [{ backgroundPositionX: x + '%' }, { backgroundPositionX: '1.388889%' }],
      cueTime,
      `steps(${cell},end)`,
      'both',
    );
  const remove = [];
  return {
    ready: Promise.all([back?.ready, forward.ready]),
    start(held) {
      const box = zone.getBoundingClientRect();
      const lead = anchor(card, box),
        bench = anchor(replacement, box, true);
      const params = { lead, bench, side, height: box.height };
      const a = back ? gaitOf(outgoing.id) : 'down',
        b = gaitOf(incoming.id);
      const retreat = crossing({ ...params, arriving: false, gait: a, other: b });
      const advance = crossing({ ...params, arriving: true, gait: b, other: a });
      const world = zone.closest('.world');
      const view = world.getBoundingClientRect();
      const frames = switchPath(view, box, retreat.focus, advance.focus, rate, held);
      const oldCard = document.querySelector(`.plate[data-side="${side}"] .print`);
      if (print.img.naturalWidth) {
        const next = print.img;
        next.className = 'print';
        next.alt = '';
        oldCard.after(next);
        remove.push(() => next.remove());
        const rest = 'rotate(var(--turn))';
        const edge = `perspective(320px) rotateY(${side === 'player' ? -90 : 90}deg)`;
        animate(
          oldCard,
          [
            { transform: rest },
            { transform: rest, offset: 0.52, easing: 'ease-in' },
            { transform: edge, offset: 0.72 },
            { transform: edge },
          ],
          exchangeTime,
          'linear',
          'both',
        );
        animate(
          next,
          [{ transform: edge }, { transform: edge, offset: 0.72, easing: 'ease-out' }, { transform: rest }],
          exchangeTime,
          'linear',
          'both',
        );
      }
      if (!back) {
        const ring = document.createElement('span');
        ring.className = 'launch-ring';
        zone.querySelector('.pad').append(ring);
        remove.push(() => ring.remove());
        animate(
          ring,
          [
            { opacity: 0, transform: 'scale(.18)' },
            { opacity: 0, transform: 'scale(.18)', offset: 0.68, easing: 'ease-out' },
            { opacity: 1, transform: 'scale(.88)', offset: 0.85 },
            { opacity: 0, transform: 'scale(1.21)' },
          ],
          exchangeTime,
          'linear',
          'both',
        );
      }
      remove.push(travel(card, back?.img, retreat, lead.width, animate, !back));
      remove.push(travel(replacement, forward.img, advance, lead.width, animate, false));
      return moveCamera(world, { frames, duration: exchangeTime }, animate, view);
    },
    landed() {
      holdUntilReady(card.querySelector('.figure'), leadArt, oldBench);
      holdUntilReady(zone.querySelector(`.reserve[data-slot="${slot}"] .portrait`), reserveArt, oldLead);
    },
    clear() {
      for (const fn of remove.splice(0)) fn();
    },
  };
}
