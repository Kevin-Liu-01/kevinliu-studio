import { eventDetail } from './event-text.js';
import { $, active, esc, effect, rivalMove } from './hud.js';
import { beats, cardName, damageSteps, print } from './engine.js';
import { dealCards, playMatAttack, bendCard, slideTime } from './mat.js';
import { playCard } from './hand.js';
import { attackCamera, knockoutLabelY, moveCamera } from './camera.js';
import { accentFor, impactClock, accentHit } from './impact.js';
import { shotTime, fireAt } from './motion.js';
import { exchange, matExchange, cueTime, preloadReplacement } from './exchange.js';
import { approach, contactTime, repeatTime } from './melee.js';
import { gaitOf } from './travel.js';
import { firingMotion, volley } from './ranged.js';
import { pose, leadToRest, prepareTravel, strikePoses, cancelMotion } from './sprites.js';
import { coach, respond } from './trainers.js';
import { watch } from './gaze.js';
import { signature } from './attacks.js';
import { entrance } from './entrance.js';
import { finale, revealResults } from './finale.js';
import { perform } from './particles.js';
import { word } from './matchup.js';

const rival = (s) => (s === 'player' ? 'rival' : 'player');
const actor = (s) => $(`.side[data-side="${s}"] .figure`).closest('.actor,.summon');
const center = (el) => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

export function describe(e, E, t) {
  const who = (uid) => {
    const [side, i] = uid.split(':');
    return E.fighterDef(e.state.sides[side].team[i].id).title;
  };
  const side = t(e.side === 'player' ? 'side.you' : 'side.rival') + ' · ';
  switch (e.kind) {
    case 'move':
      return t('log.move', { side, card: E.fighterDef(e.card).title, move: cardName(e.move.name) });
    case 'hit':
      return t(e.ko ? 'log.hit.out' : 'log.hit', {
        target: who(e.target),
        damage: e.damage,
        share: e.crit ? t('chip.critical') : '',
      });
    case 'miss':
      return t('live.miss', { move: cardName(e.move.name) });
    case 'switch':
      return t(e.reason === 'lead' ? 'log.switch.lead' : 'log.switch.in', { side, card: E.fighterDef(e.card).title });
    case 'item':
      return t('log.item', { side, item: t('item.name.' + e.item), target: who(e.target), detail: eventDetail(e, t) });
    case 'guard':
      return t('log.guard', { who: who(e.fighter), chip: '−50%' });
    case 'ko':
      return t('log.ko', { who: who(e.fighter) });
    case 'trait':
      return side + cardName(e.trait) + ' ' + eventDetail(e, t);
    case 'transform':
      return side + cardName(e.name) + ' · ' + t('level', { n: e.to.level });
    case 'effect':
      return (
        who(e.fighter) +
        ' · ' +
        effect(t, { type: e.effect, amount: e.amount }) +
        (e.hp ? ' ' + t('engine.hp', { n: e.hp[1] - e.hp[0] }) : '')
      );
    case 'status':
      if (e.change === 'continue') return '';
      return t('log.status.' + (e.change === 'skip' ? (e.status === 'sleep' ? 'asleep' : 'stunned') : e.change), {
        who: who(e.fighter),
        name: t('status.' + e.status),
        status: t('status.' + e.status),
        damage: e.damage,
      });
    default:
      return '';
  }
}

// A sidestep is a glance, without a second command gesture.
function dodge(node, box, rear, duration, animate, route) {
  const trainer = node.closest('.side')?.querySelector('.trainer');
  if (!trainer) return;
  const rest = [0, 1].map((offset) => ({ offset, cell: rear ? 12 : 0, opacity: 1 }));
  watch(trainer, rear, duration, animate, [rest], { box, route });
}

// The full field and move preview share the exact same foot and strike marks.
function closeIn(attacker, defender, side, box, recipe, hits, miss, animate) {
  const dir = side === 'player' ? 1 : -1;
  const feet = (node) => {
    const bounds = node.getBoundingClientRect();
    return {
      id: node.querySelector('.figure').dataset.model,
      layout: node.querySelector('.figure').dataset.layout,
      x: bounds.left - box.left + bounds.width / 2,
      y: bounds.top - box.top + bounds.height * 0.875,
      width: bounds.width,
    };
  };
  const a = feet(attacker),
    b = feet(defender);
  const plan = approach(a, b, dir, box, recipe, hits);
  const sprite = attacker.querySelector('.figure');
  const layer = attacker.closest('.actor,.summon') || attacker;
  // Only the sprite and its shadow cross the floor. The pad stays home.
  animate(layer, [{ zIndex: 5 }, { zIndex: 5 }], plan.duration, 'linear');
  plan.clock = animate(attacker, plan.ground, plan.duration, 'linear');
  animate(sprite, plan.body, plan.duration, 'linear');
  strikePoses(sprite, side, plan, animate, recipe.move);
  const trainer = attacker.closest('.side')?.querySelector('.trainer');
  if (trainer) {
    const count = Math.ceil(plan.duration / 20);
    const route = Array.from({ length: count + 1 }, (_, i) => {
      const p = plan.sample((i * plan.duration) / count);
      const floor = a.y + p.y;
      return { x: a.x + p.x, floor, y: floor - p.lift - a.width * p.scale * 0.3 };
    });
    coach(trainer, dir === 1, 'cast', plan.duration, animate, 0, { box, route });
  }
  if (miss) {
    // Sidestep before contact, in front of the reserve health bars.
    const x = dir * b.width * 0.22;
    const home = { x: b.x, y: b.y - b.width * 0.3, floor: b.y };
    const step = { ...home, x: b.x + x };
    dodge(defender, box, dir < 0, contactTime + 390, animate, [
      { ...home, offset: 0 }, { ...home, offset: 0.32 }, { ...step, offset: 0.54, y: step.y - b.width * 0.064 },
      { ...step, offset: 0.72 }, { ...home, offset: 1 },
    ]);
    const mark = defender.closest('.actor,.summon');
    if (mark) animate(mark, [{ zIndex: 5 }, { zIndex: 5 }], contactTime + 390, 'linear');
    animate(
      defender,
      [
        { offset: 0, transform: 'translate(0,0) rotate(0deg)' },
        { offset: 0.32, transform: 'translate(0,0) rotate(0deg)', easing: 'ease-out' },
        { offset: 0.54, transform: `translate(${x}px,-8%) rotate(${dir * 8}deg)` },
        { offset: 0.72, transform: `translate(${x}px,0) rotate(${dir * 5}deg)`, easing: 'ease-in-out' },
        { transform: 'translate(0,0) rotate(0deg)' },
      ],
      contactTime + 390,
      'linear',
    );
  }
  return plan;
}

// Heavy rigs skid on the floor, airborne ones tumble, and runners brace.
// Repeated blows interrupt the recovery without resetting the feet.
function react(node, side, hit, ko, quick, animate, scope) {
  const sprite = node.querySelector('.figure');
  if (!sprite) return; // The player may have changed to Mat on the approach.
  const gait = gaitOf(sprite.dataset.model);
  const air = gait === 'fly' || gait === 'float';
  const heavy = gait === 'drive' || gait === 'bound';
  const dir = side === 'player' ? -1 : 1;
  const duration = ko ? 635 : 470;
  const power = ko || hit.crit ? 1.25 : Math.min(1.12, 0.68 + hit.damage / 250);
  const distance = dir * power * (heavy ? 9 : air ? 16 : 13);
  const angle = dir * power * (heavy ? 4 : air ? 15 : 10);
  const up = power * (heavy ? 1 : air ? 11 : 6);
  const kick = quick ? 0.62 : 1;
  const keys = [
    { offset: 0, transform: 'none', easing: 'ease-out' },
    {
      offset: 42 / duration,
      transform: `translateX(${distance * 0.42}%) rotate(${angle * 0.45}deg) scale(1.05,.87)`,
      easing: 'ease-out',
    },
    {
      offset: 102 / duration,
      transform: `translate(${distance * kick}%,${-up * kick}%) rotate(${angle * kick}deg)`,
      easing: 'ease-in-out',
    },
    {
      offset: 1 - 225 / duration,
      transform: `translateX(${distance * 0.15}%) rotate(${-angle * 0.23}deg) scale(1.04,.94)`,
      easing: 'ease-out',
    },
    {
      offset: 1 - 120 / duration,
      transform: `translateX(${-distance * 0.07}%) rotate(${angle * 0.08}deg)`,
      easing: 'ease-in-out',
    },
    { offset: 1, transform: 'none' },
  ];
  const length = quick ? repeatTime - 10 : duration;
  const layer = node.closest('.actor,.summon');
  if (layer) animate(layer, [{ zIndex: 5 }, { zIndex: 5 }], length, 'linear');
  animate(node, keys, length, 'linear');
  animate(
    sprite,
    [
      { filter: 'brightness(1.65)' },
      { filter: 'brightness(2.35) saturate(.4)', offset: 0.22 },
      { filter: 'brightness(1)' },
    ],
    128,
    'ease-out',
    'backwards',
  );
  pose(side, ko ? 'out' : 'hurt', length, animate, scope);
}

// Match and detail preview both measure the two visible sprite cells once.
// The canvas announces arrivals as it draws them, including each follow-up.
function shoot(me, foe, side, box, recipe, hits, miss, animate, scope) {
  function bounds(el) {
    const { left, top, width, height } = el.getBoundingClientRect();
    return { id: el.dataset.model, layout: el.dataset.layout, x: left - box.left, y: top - box.top, width, height };
  }
  const a = bounds(me), b = bounds(foe);
  const flight = volley(a, b, side, recipe, hits, miss);
  const { x, y } = flight.brace;
  const mark = (r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, floor: r.y + r.height * 0.875 });
  let tracking;
  if (x || y || hits > 1) {
    const home = mark(a);
    const gait = gaitOf(a.id);
    const keys = firingMotion(flight, a.width, side === 'player' ? 1 : -1, gait === 'fly' || gait === 'float');
    tracking = {
      box,
      route: keys.map(({ offset, x, y }) => ({ offset, x: home.x + x, y: home.y + y, floor: home.floor + y })),
    };
    animate(
      me.parentElement,
      keys.map(({ offset, x, y, tilt, easing }) => ({
        offset, easing, transform: `translate(${x}px,${y}px) rotate(${tilt}deg)`,
      })),
      flight.duration,
      'linear',
    );
  }
  flight.clock = pose(side, 'cast', flight.duration, animate, scope, { flight, tracking, move: recipe.move });
  if (miss) {
    const dir = side === 'player' ? 1 : -1;
    const home = mark(b);
    dodge(foe, box, dir < 0, flight.duration, animate, [
      { ...home, offset: 0 }, { ...home, offset: 0.27 },
      { ...home, offset: 0.51, x: home.x + dir * 0.19 * b.width, y: home.y + b.height * 0.04 },
      { ...home, offset: 0.67, x: home.x + dir * 0.16 * b.width, y: home.y + b.height * 0.02 },
      { ...home, offset: 1 },
    ]);
    animate(
      foe.parentElement,
      [
        { offset: 0, transform: 'none' },
        { offset: 0.27, transform: 'none', easing: 'ease-out' },
        { offset: 0.51, transform: `translate(${dir * 19}%,4%) rotate(${dir * 9}deg)` },
        { offset: 0.67, transform: `translate(${dir * 16}%,2%) rotate(${dir * 6}deg)`, easing: 'ease-in-out' },
        { transform: 'none' },
      ],
      flight.duration,
      'linear',
    );
  } else {
    leadToRest(foe, 175, animate, flight.arrivals[0]);
  }
  return flight;
}

// All attack types use the same contact callback. The detail sheet uses the
// same choreography without publishing HP changes to the match.
function strikeAnimation({
  layer,
  box,
  start,
  me,
  foe,
  side,
  recipe,
  hit,
  ko,
  weight,
  animate,
  rate = 1,
  mat = false,
  scope = document,
  handoff,
  onHit,
  finish,
}) {
  const hits = hit?.hits || 1;
  const plan = recipe.melee && closeIn(me.parentElement, foe.parentElement, side, box, recipe, hits, !hit, animate);
  const flight = !plan && shoot(me, foe, side, box, recipe, hits, !hit, animate, scope);
  const timing = plan || flight;
  const zone = me.closest('.side');
  if (zone) {
    timing.accent = accentFor(hit, hits - 1);
    timing.framing = attackCamera(box, timing, rate, !mat, !!handoff);
    if (handoff && timing.framing) handoff.view = timing.framing.frames.at(-1);
    if (mat) timing.camera = playMatAttack(zone, timing, animate, handoff);
    else if (timing.framing) timing.camera = moveCamera(zone.closest('.world'), timing.framing, animate, box, handoff);
  }
  timing.onImpact = (i) => {
    const last = i === hits - 1;
    if (hit) {
      if (mat) bendCard(foe.closest('.side').querySelector('.actor'), side, !last, ko || hit.crit, animate);
      react(foe.parentElement, rival(side), hit, last && ko, !last, animate, scope);
      onHit?.(i, timing);
    }
    if (last) finish?.();
  };
  const stop = perform(
    layer,
    box,
    plan ? start : flight.sources[0],
    timing.impact,
    { ...recipe, plan, flight },
    timing.duration / rate,
    !hit,
    weight,
  );
  return {
    camera: timing.camera,
    recovery: plan ? plan.duration - plan.arrivals.at(-1) : 0,
    clear() {
      stop();
      // View changes may remove the canvas before its last contact.
      finish?.();
    },
  };
}

// Idle poses are CSS only. Shots own their temporary drawing surface and animation handles.
export function createScene(E, t, paint, play, speed, health) {
  const board = $('#board'),
    layer = $('.effects', board),
    reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const short = new URLSearchParams(location.search).get('reduced') === '1';
  board.toggleAttribute('data-reduced', short);
  const animations = new Set();
  let rate = 1,
    dispose,
    timer,
    release,
    held,
    card,
    rivalCard,
    submitted,
    skipped = false;
  const calm = () => reduced.matches || short || document.documentElement.hasAttribute('data-paused');
  function wait(ms) {
    return new Promise((resolve) => {
      release = resolve;
      timer = setTimeout(resolve, ms / rate);
    });
  }
  function animate(node, frames, ms, easing = 'ease-out', fill = 'none', delay = 0) {
    if (calm()) return;
    const a = node.animate(frames, { duration: ms / rate, delay: delay / rate, easing, fill });
    animations.add(a);
    a.oncancel = () => animations.delete(a);
    if (fill === 'none' || fill === 'backwards') a.onfinish = a.oncancel;
    return a;
  }
  // Retain only the camera between a KO and the replacement or final shot.
  // Release and re-measure in the same task so no wide frame can slip in.
  function releaseView() {
    const view = held?.view;
    if (held) for (const a of held.animations) cancelMotion(a);
    held = undefined;
    return view;
  }
  function clearCard() {
    card?.clear();
    card = undefined;
    rivalCard?.clear();
    rivalCard = undefined;
    window.removeEventListener('resize', clearCard);
    reduced.removeEventListener('change', clearCard);
  }
  function clear() {
    clearCard();
    clearShot();
  }
  function clearShot(keep) {
    dispose?.();
    dispose = undefined;
    held = keep;
    for (const a of animations) {
      if (held?.animations.includes(a)) continue;
      cancelMotion(a);
      animations.delete(a);
    }
    layer.replaceChildren();
    $('.cast', board)?.remove();
    $('.cutin', board)?.remove();
  }
  function skip() {
    skipped = true;
    clearTimeout(timer);
    release?.();
    clear();
  }
  function fx(cls, pos, html = '', parent = layer) {
    const el = document.createElement('div');
    el.className = cls;
    el.style.cssText = `left:${pos.x}px;top:${pos.y}px`;
    el.innerHTML = html;
    parent.append(el);
    return el;
  }
  // An ability is announced: the project's own art crosses the board with its name before the strike.
  async function cutIn({ side, card, move }) {
    const dir = side === 'player' ? 1 : -1;
    const el = document.createElement('div');
    el.className = 'cutin';
    el.dataset.side = side;
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--accent', signature(card, move.id).color);
    el.innerHTML = `<div class="band"><i></i></div><img alt="" src="${print(card)}"><b>${esc(cardName(move.name))}</b>`;
    const [band, art, name] = el.children;
    await Promise.race([art.decode().catch(() => {}), wait(260)]);
    clearTimeout(timer);
    if (skipped || calm()) return;
    board.append(el);
    play('bt.launch');
    const ms = 860;
    const slide = (x, y = 0) => `translate3d(${x * dir}cqw,${y}px,0)`;
    animate(band, [
      { transform: 'scaleY(0)', easing: 'cubic-bezier(.16,1,.3,1)' },
      { transform: 'scaleY(1)', offset: 0.2 },
      { transform: 'scaleY(1)', offset: 0.82, easing: 'ease-in' },
      { transform: 'scaleY(0)' },
    ], ms, 'linear', 'both');
    animate(band.firstChild, [{ transform: slide(-22) }, { transform: slide(22) }], ms, 'linear', 'both');
    // Both cross fast, hang for a moment in the middle, and leave the same way.
    const cross = (from, to) => [
      { transform: slide(from), easing: 'cubic-bezier(.12,.9,.3,1)' },
      { transform: slide(from * -0.02), offset: 0.3, easing: 'linear' },
      { transform: slide(to * 0.05), offset: 0.76, easing: 'cubic-bezier(.7,0,.9,.4)' },
      { transform: slide(to) },
    ];
    animate(art, cross(-80, 95), ms, 'linear', 'both');
    animate(name, cross(90, -100), ms, 'linear', 'both');
    await wait(ms);
    el.remove();
  }
  async function shot(group, next, final) {
    // Apply speed changes at the next beat so they can't cut a return trip short.
    rate = speed();
    const find = (key) => group.find((x) => x.kind === key);
    const move = find('move'),
      hit = find('hit'),
      miss = find('miss'),
      ko = find('ko'),
      item = find('item');
    const e = move || group[0],
      side = e.side,
      dir = side === 'player' ? 1 : -1;
    if (move?.move.index === E.ABILITY && !calm()) {
      await cutIn(move);
      if (skipped) return;
    }
    const strike = !!(hit || miss);
    const target = strike ? rival(side) : side;
    const point = (el) => {
      const pos = center(el);
      return { x: pos.x - origin.left, y: pos.y - origin.top };
    };
    const arena = $('#app').dataset.mode === 'arena';
    const transform = find('transform');
    if (transform) paint(transform.state);
    const origin = (held ? board : layer).getBoundingClientRect(),
      start = point(actor(side)),
      end = point(actor(target));
    const title =
      (move && cardName(move.move.name)) ||
      (item && t('item.name.' + item.item)) ||
      (find('guard') && t('scene.guard')) ||
      (e.card && E.fighterDef(e.card).title) ||
      describe(e, E, t);
    const user = active(e.state, side);
    const recipe = move
      ? signature(move.card, move.move.id)
      : find('guard')
        ? { path: 'shield', icon: 'plate', n: 6, color: '#94caff' }
        : item
          ? { path: 'rise', icon: 'plus', n: 6, color: '#74ffca' }
          : null;
    const hue = recipe?.color ?? (strike ? '#ffbc73' : '#85ffe1');
    board.style.setProperty('--spark', hue);
    const badge = fx(
      find('switch') ? 'cast switch' : 'cast',
      { x: origin.width / 2, y: origin.height * 0.87 },
      `<span>${t(side === 'player' ? 'side.you' : 'side.rival')}</span>${esc(title)}`,
      board,
    );
    badge.setAttribute('aria-hidden', 'true');
    $('#live').textContent = group
      .map((x) => describe(x, E, t))
      .filter(Boolean)
      .join('. ');
    $('#prompt').textContent = t('turn.playing');
    animate(
      badge,
      [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      160,
    );
    const cue = move
      ? 'bt.disc.' + move.move.discipline.toLowerCase() + '.charge'
      : item
        ? 'bt.item.' + item.item
        : find('guard')
          ? 'bt.guard'
          : find('switch')
            ? 'bt.launch'
            : 'bt.support';
    play(cue);
    const recoil = ko && group.find((e) => e.effect === 'recoil' && e.hp?.[1] === 0);
    const chain = hit?.hits > 1 ? damageSteps(hit) : null;
    const defender = chain && active(hit.state, target);
    // Leave the centre of the zoomed-in fighter clear for the hit animation.
    const scoreX = strike && !arena ? end.x - dir * Math.min(origin.width * 0.07, origin.height * 0.12) : end.x;
    // Reserve the label's upward drift and scaled font size under the fixed HP bars.
    const header = arena && strike ? $('.score', board).getBoundingClientRect().bottom - origin.top : 0;
    const safe = header ? header + 46 + Math.min(origin.width * 0.041, 67) : 0;
    let high =
      strike && Math.max(safe, origin.height * 0.29, end.y - actor(target).getBoundingClientRect().height * 0.39);
    const replace = hit?.ko && next?.kind === 'switch' && next.reason === 'replace' && next.side === target;
    const handoff = replace || (final && hit?.ko) ? { animations: [] } : null;
    let swap,
      camera,
      accent,
      extra = 0,
      recovery = 0,
      landed = 0;
    function emphasize(kind, location, attacker) {
      let slow;
      if (CSS.supports('animation-timing-function', 'linear(0,1)')) {
        slow = impactClock(kind);
        extra = slow.extra;
        for (const a of animations) slow.stretch(a, rate);
      }
      accentHit(layer.parentElement, layer, origin, location, attacker, kind, rate, animate);
      return slow;
    }
    function land(i, timing) {
      if (skipped || !badge.isConnected) return;
      if (!calm() && timing) {
        accent = accentFor(hit, i);
        if (accent) {
          if (arena && accent === 'ko') {
            high = Math.max(high, knockoutLabelY(origin, header, timing.framing, timing.arrivals[i]));
          }
          timing.slow = emphasize(accent, timing.impact, side);
          if (arena && replace) handoff.assets = preloadReplacement(next);
        } else if (recoil && i === (hit.hits || 1) - 1) {
          timing.slow = emphasize('ko', start, rival(side));
        }
        if (hit.crit && !i) respond(side, 'crit', animate);
        const followUps = (chain?.length || 1) - 1;
        if (!hit.ko || i < followUps) {
          if (i) respond(target, 'stagger', animate);
          else respond(target, 'hurt', animate, followUps * repeatTime);
        }
      }
      if (!chain) return;
      const { hp, damage } = chain[i];
      landed++;
      health(target, hp, defender.maxHp, calm() ? 0 : 100 / rate);
      if (calm()) layer.querySelector('.combo')?.remove();
      if (i === chain.length - 1) return; // The last number carries the result label.
      play('bt.hit.light');
      const index = (chain.length - 1 - i) % 3;
      const lane = [0, -1, 1][index] * dir;
      const x = scoreX + lane * Math.min(origin.width * 0.158, origin.height * 0.19, 132);
      const score = fx('impact-text combo', { x, y: high }, damage ? '−' + damage : '0');
      if (!arena) score.dataset.change = 'damage';
      animate(
        score,
        [
          { transform: 'scale(.65)', opacity: 1 },
          { transform: 'translateY(-5px) scale(1.12)', offset: 0.18 },
          { transform: 'translateY(-17px)', opacity: 1, offset: 0.66 },
          { transform: 'translateY(-32px) scale(.82)', opacity: 0 },
        ],
        400,
        'ease-out',
        'both',
      );
    }
    if (!calm()) {
      const role = find('guard') ? 'guard' : 'support';
      if (strike && recipe) {
        await new Promise((resolve) => {
          const action = strikeAnimation({
            layer,
            box: origin,
            start,
            mat: !arena,
            me: actor(side).querySelector('.figure'),
            foe: actor(target).querySelector('.figure'),
            side,
            recipe,
            hit,
            ko: hit?.ko,
            weight: move?.wght,
            animate,
            rate,
            handoff,
            onHit: land,
            finish: resolve,
          });
          camera = action.camera;
          recovery = action.recovery;
          dispose = action.clear;
        });
      } else if (recipe) {
        pose(side, role, shotTime, animate, document, { move: recipe.move });
        const figure = actor(side).querySelector('.fighter,.stand');
        const offset = dir * figure.getBoundingClientRect().width * 0.065;
        animate(
          figure,
          [
            { transform: 'none', easing: 'ease-in-out' },
            { transform: `translateX(${-offset * 0.24}px)`, offset: fireAt - 0.04, easing: 'cubic-bezier(.32,0,.22,1)' },
            { transform: `translateX(${offset}px)`, offset: 0.44, easing: 'ease-in-out' },
            { transform: 'none' },
          ],
          shotTime * 0.85,
          'linear',
        );
        dispose = perform(layer, origin, start, end, recipe, shotTime / rate, miss, move?.wght);
        await wait(shotTime / 2);
      } else if (find('switch')) {
        const zone = actor(side).closest('.side');
        swap = arena
          ? exchange(zone, find('switch'), animate, rate, held?.assets)
          : matExchange(zone, find('switch'), paint, animate);
        if (swap) {
          dispose = swap.clear;
          // Give a cold connection a short head start, bounded even on a failed request.
          await Promise.all([
            wait(cueTime),
            Promise.race([swap.ready, new Promise((resolve) => setTimeout(resolve, 300))]),
          ]);
          if (!skipped && dispose === swap.clear) {
            await swap.start(releaseView());
            if (!arena) await wait(slideTime);
          }
        }
      }
      if (skipped) return;
    } else if (chain) {
      for (let i = 0; i < chain.length; i++) {
        if (i) await wait(repeatTime);
        if (skipped) return;
        if (!badge.isConnected) break;
        land(i);
      }
    }
    // Recoil, poison and even a double KO can knock out someone other than the target.
    paint(group.at(-1).state);
    if (ko && !calm() && badge.isConnected) {
      if (!accent && !strike) {
        accent = 'ko';
        emphasize(accent, point(actor(ko.side)), rival(ko.side));
      }
      for (const event of group)
        if (event.kind === 'ko') {
          respond(event.side, 'out', animate);
          // Let the fighter finish its fall before it turns to the reserve grey.
          animate(
            actor(event.side).querySelector('.figure').parentElement,
            [{ filter: 'none' }, { filter: 'none', offset: 0.31 }, { filter: 'grayscale(1) brightness(.54)' }],
            520 + extra,
            'ease-in',
          );
        }
    }
    if (swap) {
      swap.landed?.();
      swap.clear();
      dispose = undefined;
    }
    const change = group.find((x) => x.hp && x.hp[0] !== x.hp[1]);
    const amount = change ? change.hp[1] - change.hp[0] : 0;
    const text = hit
      ? '−' + (landed ? chain.at(-1).damage : hit.damage)
      : miss
        ? t('scene.miss')
        : amount
          ? (amount > 0 ? '+' : '') + amount
          : find('effect')
            ? effect(t, { type: find('effect').effect, amount: find('effect').amount })
            : '';
    const strength = hit ? word(t, hit.effectiveness) : '';
    const detail = (strike ? hit?.ko : ko)
      ? t('scene.ko')
      : hit?.crit
        ? t('chip.critical')
        : hit?.hits > 1
          ? t('engine.hits', { n: hit.hits })
          : find('status') && !strength
            ? t('status.' + find('status').status)
            : '';
    if (amount && !hit && item && item.target !== user.uid) {
      const bench = $(`.side[data-side="${side}"] [data-slot="${item.target.split(':')[1]}"]`);
      if (bench) Object.assign(end, point(bench));
    }
    if (hit || miss || ko) {
      play(
        ko
          ? 'bt.ko'
          : miss
            ? 'bt.miss'
            : hit.crit
              ? 'bt.crit'
              : hit.hits > 1
                ? 'bt.hit.multi'
                : hit.damage > 90
                  ? 'bt.hit.heavy'
                  : 'bt.hit.medium',
      );
    }
    if (recoil) {
      const loss = fx(
        'impact-text',
        { x: start.x, y: start.y - 30 },
        `−${recoil.hp[0]}<small>${esc(t('scene.ko'))}</small>`,
      );
      loss.dataset.hit = 'ko';
      animate(
        loss,
        [{ opacity: 1 }, { opacity: 1, offset: 0.74 }, { opacity: 0, transform: 'translateY(-20px)' }],
        570 + extra,
      );
    }
    if (text || detail || strength) {
      const scoreY = strike ? high : end.y - (arena ? Math.min(origin.height * 0.09, 50) : 22);
      const score = fx(
        landed ? 'impact-text finisher' : 'impact-text',
        { x: strike ? scoreX : end.x, y: scoreY },
        `${esc(text)}<small>${esc([detail, !ko && strength].filter(Boolean).join(' · '))}</small>`,
      );
      if (accent) score.dataset.hit = accent;
      else if (!arena && (hit || amount)) score.dataset.change = hit || amount < 0 ? 'damage' : 'heal';
      animate(
        score,
        [
          { transform: 'scale(.55)' },
          { transform: 'scale(1.14)', offset: 0.2 },
          { transform: 'translateY(-20px)', opacity: 1, offset: 0.83 },
          { transform: 'translateY(-26px)', opacity: 0 },
        ],
        570 + extra,
      );
    }
    if (recovery) recovery += actor(side).querySelector('.figure')?.dataset.rest === 'idle' ? 45 : 180;
    const settle = calm() ? 280 : Math.max(recovery, ko ? 770 : find('switch') && !text && !detail ? 105 : 585);
    await Promise.all([wait(settle + extra), camera]);
    clearShot(!skipped && !calm() && badge.isConnected && handoff?.animations.length ? handoff : undefined);
  }
  function result(winner, composition) {
    if (calm() || skipped) return;
    rate = speed();
    if (composition) return revealResults(board, composition, animate);
    for (const side of ['player', 'rival'])
      respond(side, winner === side ? 'win' : ['rival', 'player'].includes(winner) ? 'lose' : 'draw', animate);
  }
  function enter() {
    if (calm()) return;
    rate = speed();
    const intro = $('#app').dataset.mode === 'mat' ? dealCards(animate) : entrance(layer, animate, rate, play);
    const skipButton = $('#skip');
    skipButton.hidden = false;
    const finish = () => {
      if (dispose === close) clear();
    };
    function close() {
      skipButton.hidden = true;
      window.removeEventListener('resize', finish);
      reduced.removeEventListener('change', finish);
      intro.clear();
    }
    dispose = close;
    window.addEventListener('resize', finish);
    reduced.addEventListener('change', finish);
    intro.finished.then(finish); // Taking a command cancels the sequence immediately.
  }
  function layDown(button, rival = undefined) {
    if (!button || calm() || $('#app').dataset.mode !== 'mat') return;
    rate = speed();
    const pending = playCard(button, animate, rival && rivalMove(E, t, rival));
    if (rival) rivalCard = pending;
    else card = pending;
    $('#prompt').textContent = t('turn.playing');
    window.addEventListener('resize', clearCard);
    reduced.addEventListener('change', clearCard);
    pending.landed.then(() => {
      if ((pending === card || pending === rivalCard) && !calm()) play('bt.deal');
    });
  }
  // Start immediately on input, even when the opponent has priority.
  function prepare(slot) {
    clear();
    skipped = false;
    submitted = slot != null;
    if (submitted) layDown($('button.in-hand[data-i="' + slot + '"]', board));
  }
  async function present(events, onAction) {
    try {
      const groups = beats(events);
      // Give the second attacker the first action's duration to decode.
      if (!calm()) {
        for (const group of groups) {
          const move = group.find((e) => e.kind === 'move');
          if (!move || !signature(move.card, move.move.id).melee) continue;
          if (!group.some((e) => e.kind === 'hit' || e.kind === 'miss')) continue;
          const figure = actor(move.side).querySelector('.figure');
          if (figure.dataset.unit === move.card) prepareTravel(figure, move.side);
        }
      }
      const outcome = events.findLast((e) => e.kind === 'result');
      const winner = outcome?.winner;
      const celebrate = ['player', 'rival'].includes(winner) && active(outcome.state, winner).hp > 0;
      const arena = () => $('#app').dataset.mode === 'arena';
      const myMove = (e) => e.kind === 'move' && e.side === 'player';
      const interrupted = card && !events.some(myMove);
      if (card) await card.landed;
      for (const [i, group] of groups.entries()) {
        if (skipped) break;
        const next = groups[i + 1]?.[0];
        const move = group.find(myMove);
        if (move && !submitted && !arena() && !calm()) {
          // Auto and replay have no pointer. Only lift a matching face.
          const hand = board.querySelectorAll('button.in-hand');
          layDown([...hand].find((b) => b.dataset.move === move.move.id));
          if (card) await card.landed;
          if (skipped) break;
        }
        const rival = group.find((e) => e.kind === 'move' && e.side === 'rival');
        if (rival && rival.move.index !== E.ABILITY && !arena() && !calm()) {
          const hand = board.querySelectorAll('[data-side=rival] .hand .in-hand');
          layDown(hand[rival.move.index] || hand[0], rival);
          if (rivalCard) await rivalCard.landed;
          if (skipped) break;
          if (!calm()) rivalCard?.activate(rival.pp);
        }
        if (move && !calm()) card?.activate(move.pp);
        await shot(group, next, !next && celebrate && arena());
        onAction(group.at(-1));
        if (rivalCard) {
          if (!calm()) await rivalCard.returnToHand();
          rivalCard?.clear();
          rivalCard = undefined;
        }
        if (card && (move || interrupted)) {
          if (!calm()) await card.returnToHand();
          clearCard();
        }
      }
      if (celebrate && arena() && !skipped && !calm()) {
        const ending = finale(board, winner, releaseView(), animate, rate);
        dispose = ending.clear;
        window.addEventListener('resize', skip);
        reduced.addEventListener('change', skip);
        try {
          await ending.finished;
          if (dispose === ending.clear && !calm()) return ending.capture();
        } finally {
          window.removeEventListener('resize', skip);
          reduced.removeEventListener('change', skip);
        }
      }
    } finally {
      clear();
    }
  }
  return { result, enter, prepare, present, skip, clear, sample, calm, animate };
}

// The detail sheet uses the same loaded fighters and the same shot, without touching the match.
export function sample(stage, card, move, weight) {
  const [me, foe] = stage.querySelectorAll('.figure');
  const box = stage.getBoundingClientRect();
  const at = (el) => {
    const { x, y } = center(el);
    return { x: x - box.left, y: y - box.top };
  };
  const motion = [];
  const playFrame = (el, keyframes, duration, easing = 'ease-out', fill = 'none') => {
    const entry = el.animate(keyframes, { duration, easing, fill });
    motion.push(entry);
    return entry;
  };
  const recipe = signature(card, move.id);
  let stopParticles;
  if (move.power) {
    stopParticles = strikeAnimation({
      layer: stage,
      box,
      start: at(me),
      me,
      foe,
      side: 'player',
      recipe,
      hit: { damage: move.power, hits: move.hits?.max || 1 },
      weight,
      animate: playFrame,
      scope: stage,
    }).clear;
  } else {
    stopParticles = perform(stage, box, at(me), at(me), recipe, 1200, false, weight);
    pose('player', 'support', 1200, playFrame, stage, { move: recipe.move });
  }
  return () => {
    stopParticles();
    for (const anim of motion) cancelMotion(anim);
  };
}

// A hover can outlast the action. Replay just this stage, and release the
// previous canvas and every pose before starting the next run.
export function loopSample(stage, card, move, weight, calm) {
  let clear, timer;
  function run() {
    clear?.();
    clear = sample(stage, card, move, weight);
    if (!calm()) timer = setTimeout(run, 2250);
  }
  run();
  return () => {
    clearTimeout(timer);
    clear?.();
  };
}
