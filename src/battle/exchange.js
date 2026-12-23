import { switchPath, moveCamera } from './camera.js';
import { slideCards, slideTime } from './mat.js';
import { recall } from './entrance.js';
import { crossing, gaitOf } from './travel.js';
import { coach } from './trainers.js';
import { switchFocus } from './gaze.js';
import { source, leadToRest, printSource, rowsOf, travelTile, loadArt as load } from './sprites.js';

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

function travel(node, asset, route, width, animate, duration = exchangeTime, arriving) {
  const wrapper = document.createElement('span');
  wrapper.className = 'exchange';
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.style.width = width + 'px';
  wrapper.dataset.depth = route.high ? 'back' : 'front';
  const body = document.createElement('span');
  const shadow = document.createElement('span');
  wrapper.append(shadow, body);
  node.closest('.side').append(wrapper);
  const show = () => {
    const keys = route.poses.map(({ cell, offset }) => ({ offset, easing: 'step-end', ...travelTile(cell) }));
    body.style.backgroundImage = `url("${asset.img.src}")`;
    return keys;
  };
  if (asset?.decoded) {
    animate(body, show(), duration, 'linear', 'both');
  } else {
    const sourceEl = node.querySelector('.figure,.portrait');
    body.style.backgroundImage = sourceEl.style.backgroundImage;
    body.style.backgroundSize = sourceEl.matches('.figure') ? sourceEl.style.backgroundSize : '800% 100%';
    if (asset) {
      // Join an in-flight switch at its current step even on a slow connection.
      const clock = animate(body, [{}, {}], duration, 'linear', 'both');
      asset.ready.then(() => {
        if (asset.decoded && wrapper.isConnected) clock?.effect.setKeyframes(show());
      });
    } else {
      body.style.backgroundPosition = getComputedStyle(sourceEl).backgroundPosition;
      body.dataset.out = 'true';
      recall(body, route, duration, animate);
    }
  }
  if (arriving != null) {
    // The mat has no standing reserves. Emerge from or fold into the print.
    const fold = [
      { opacity: 0, scale: '.35 .05', offset: 0 },
      { opacity: 1, scale: '1 1', offset: 0.17 },
      { opacity: 1, scale: '1 1', offset: 1 },
    ];
    wrapper.style.transformOrigin = '50% 87.5%';
    if (!arriving) for (const k of fold.reverse()) k.offset = 1 - k.offset;
    animate(wrapper, fold, duration, 'linear', 'both');
  }
  node.dataset.moving = '';
  animate(shadow, route.ground, duration, 'linear', 'both');
  animate(body, route.body, duration, 'linear', 'both');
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
    forward: load(source(incoming, side, 'travel')),
    leadArt: load(source(incoming, side, 'sheets', layout)),
  };
}

function lanes(params, outgoing, incoming) {
  const a = outgoing.hp ? gaitOf(outgoing.id) : 'down';
  const b = gaitOf(incoming.id);
  return [
    crossing({ ...params, id: outgoing.id, arriving: false, gait: a, other: b }),
    crossing({ ...params, id: incoming.id, arriving: true, gait: b, other: a }),
  ];
}

function watchSwitch(zone, box, side, retreat, advance, duration, animate, fallen) {
  const route = switchFocus(retreat.focus, advance.focus, fallen);
  coach(zone.querySelector('.trainer'), side === 'player', 'enter', duration, animate, 0, { box, route });
}

export function matExchange(zone, event, paint, animate) {
  const slide = slideCards(zone, event, paint, animate);
  if (!slide) return;
  const { side, from, state } = event;
  const { team, active } = state.sides[side];
  const outgoing = team.find((f) => f.uid === from);
  const incoming = team[active];
  const stand = zone.querySelector('.stand');
  const reserve = zone.querySelector(`.reserve[data-slot="${active}"]`);
  const layout = layoutOf(side);
  const back = outgoing.hp ? load(source(outgoing, side, 'travel')) : null;
  const forward = load(source(incoming, side, 'travel'));
  const leadArt = load(source(incoming, side, 'sheets', layout));
  if (back) leadToRest(stand.querySelector('.figure'), cueTime, animate);
  else animate(stand, [{ opacity: 1 }, { opacity: 0 }], cueTime, 'ease-in', 'forwards');
  const remove = [];
  return {
    ready: Promise.all([back?.ready, forward.ready, leadArt.ready]),
    start(held) {
      // The stock is on a tilted tray, the projected fighters stand upright.
      const box = zone.getBoundingClientRect();
      const lead = anchor(stand, box);
      const rect = reserve.getBoundingClientRect();
      const bench = { x: rect.x - box.x + rect.width / 2, y: rect.y - box.y + rect.height / 2, width: rect.width };
      const [retreat, advance] = lanes({ lead, bench, side, height: box.height, layout }, outgoing, incoming);
      watchSwitch(zone, box, side, retreat, advance, slideTime, animate, !back);
      if (back) remove.push(travel(stand, back, retreat, lead.width, animate, slideTime, false));
      slide(held);
      remove.push(travel(stand, forward, advance, lead.width, animate, slideTime, true));
    },
    clear() {
      for (const fn of remove.splice(0)) fn();
    },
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
  const figure = card.querySelector('.figure');
  if (!outgoing || !replacement || !figure) return;
  // The lead settles while both travel sheets decode. Start the trainer's
  // signal together with the crossing so a slow fetch can't split them.
  const { print, forward, leadArt } = prepared ?? preloadReplacement(event);
  const back = outgoing.hp ? load(source(outgoing, side, 'travel')) : null;
  const reserveArt = load(source(outgoing, side, 'portraits', layoutOf(side)));
  const portrait = replacement.querySelector('.portrait');
  const oldLead = `${figure.style.backgroundImage} 1.388889% 0/1000% ${rowsOf(figure) * 100}%`;
  const oldBench = `${portrait.style.backgroundImage} 0 0/800% 100%`;
  if (outgoing.hp) leadToRest(figure, cueTime, animate);
  // Walk the visible eight-cell portrait back to the same neutral pose.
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
      const params = { lead, bench, side, height: box.height, layout: layoutOf(side) };
      const [retreat, advance] = lanes(params, outgoing, incoming);
      watchSwitch(zone, box, side, retreat, advance, exchangeTime, animate, !back);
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
      remove.push(travel(card, back, retreat, lead.width, animate));
      remove.push(travel(replacement, forward, advance, lead.width, animate));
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
