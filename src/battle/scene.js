import { $, active, esc, effect, glyph } from './hud.js';
import { beats, damageSteps } from './engine.js';
import { icon, sigil } from './art.js';
import { shotTime, fireAt } from './motion.js';
import { exchange, cueTime, exchangeTime } from './exchange.js';
import { approach, contactTime, repeatTime } from './melee.js';
import { gaitOf } from './travel.js';
import { volley } from './ranged.js';
import { pose, leadToRest, strikePoses, cancelMotion } from './sprites.js';
import { coach, respond } from './trainers.js';
import { signature } from './attacks.js';
import { entrance } from './entrance.js';
import { perform } from './particles.js';

const hues = {
  Game: '#ffbe64',
  Shader: '#f09aff',
  Agent: '#9ea3ff',
  Infra: '#6bbaff',
  Type: '#ffe282',
  Interface: '#64ecff',
  Data: '#60ffd5',
};
const rival = (s) => (s === 'player' ? 'rival' : 'player');
const actor = (s) => $(`.side[data-side="${s}"] .actor`);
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
      return t('log.move', { side, card: E.fighterDef(e.card).title, move: e.move.name });
    case 'hit':
      return t(e.ko ? 'log.hit.out' : 'log.hit', {
        target: who(e.target),
        damage: e.damage,
        share: e.crit ? t('chip.critical') : '',
      });
    case 'miss':
      return t('live.miss', { move: e.move.name });
    case 'switch':
      return t(e.reason === 'lead' ? 'log.switch.lead' : 'log.switch.in', { side, card: E.fighterDef(e.card).title });
    case 'item':
      return t('log.item', { side, item: e.name, target: who(e.target), detail: e.detail });
    case 'guard':
      return t('log.guard', { who: who(e.fighter), chip: '−50%' });
    case 'ko':
      return t('log.ko', { who: who(e.fighter) });
    case 'trait':
      return side + e.trait + ' ' + (e.detail ?? '');
    case 'transform':
      return side + e.name + ' · ' + t('level', { n: e.to.level });
    case 'effect':
      return (
        who(e.fighter) +
        ' · ' +
        effect(t, { type: e.effect, amount: e.amount }) +
        (e.hp ? ' ' + (e.hp[1] - e.hp[0]) + ' HP' : '')
      );
    case 'status':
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

// The full field and move preview share the exact same foot and strike marks.
function closeIn(attacker, defender, side, box, recipe, hits, miss, animate) {
  const dir = side === 'player' ? 1 : -1;
  const feet = (node) => {
    const bounds = node.getBoundingClientRect();
    return {
      id: node.querySelector('.figure').dataset.model,
      x: bounds.left - box.left + bounds.width / 2,
      y: bounds.top - box.top + bounds.height * 0.875,
      width: bounds.width,
    };
  };
  const a = feet(attacker),
    b = feet(defender);
  const plan = approach(a, b, dir, box, recipe, hits);
  const sprite = attacker.querySelector('.figure');
  const layer = attacker.closest('.actor') || attacker;
  // Only the sprite and its shadow cross the floor. The pad stays home.
  animate(layer, [{ zIndex: 5 }, { zIndex: 5 }], plan.duration, 'linear');
  plan.clock = animate(attacker, plan.ground, plan.duration, 'linear');
  animate(sprite, plan.body, plan.duration, 'linear');
  strikePoses(sprite, side, plan, animate);
  coach(attacker.closest('.side')?.querySelector('.trainer'), dir === 1, 'cast', plan.duration, animate);
  if (miss) {
    // Sidestep before contact, in front of the reserve health bars.
    const x = dir * b.width * 0.22;
    const mark = defender.closest('.actor');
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
  const layer = node.closest('.actor');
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
    return { id: el.dataset.model, x: left - box.left, y: top - box.top, width, height };
  }
  const flight = volley(bounds(me), bounds(foe), side, recipe, hits, miss);
  flight.clock = pose(side, 'cast', flight.duration, animate, scope, flight.hold);
  const { x, y } = flight.brace;
  if (x || y) {
    const braced = `translate(${x}px,${y}px)`;
    animate(
      me.parentElement,
      [
        { transform: 'none', easing: 'ease-in-out' },
        { transform: braced, offset: (flight.first - 35) / flight.duration },
        { transform: braced, offset: (flight.first + flight.hold + 45) / flight.duration, easing: 'ease-in-out' },
        { transform: 'none', offset: 0.9 },
        { transform: 'none' },
      ],
      flight.duration,
      'linear',
    );
  }
  if (miss) {
    const dir = side === 'player' ? 1 : -1;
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
  scope = document,
  onHit,
  finish,
}) {
  const hits = hit?.hits || 1;
  const plan = recipe.melee && closeIn(me.parentElement, foe.parentElement, side, box, recipe, hits, !hit, animate);
  const flight = !plan && shoot(me, foe, side, box, recipe, hits, !hit, animate, scope);
  const timing = plan || flight;
  timing.onImpact = (i) => {
    const last = i === hits - 1;
    if (hit) {
      react(foe.parentElement, rival(side), hit, last && ko, !last, animate, scope);
      onHit?.(i);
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
  const layer = $('.effects'),
    reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const short = new URLSearchParams(location.search).get('reduced') === '1';
  const animations = new Set();
  let rate = 1,
    dispose,
    timer,
    release,
    skipped = false;
  const calm = () => reduced.matches || short || document.documentElement.hasAttribute('data-paused');
  function wait(ms) {
    return new Promise((resolve) => {
      release = resolve;
      timer = setTimeout(resolve, ms / rate);
    });
  }
  function animate(node, frames, ms, easing = 'ease-out', fill = 'none') {
    if (calm()) return;
    const a = node.animate(frames, { duration: ms / rate, easing, fill });
    animations.add(a);
    a.oncancel = () => animations.delete(a);
    if (fill === 'none' || fill === 'backwards') a.onfinish = a.oncancel;
    return a;
  }
  function clear() {
    dispose?.();
    dispose = undefined;
    for (const a of animations) cancelMotion(a);
    animations.clear();
    layer.replaceChildren();
  }
  function skip() {
    skipped = true;
    clearTimeout(timer);
    release?.();
    clear();
  }
  function fx(cls, pos, html = '') {
    const el = document.createElement('div');
    el.className = cls;
    el.style.cssText = `left:${pos.x}px;top:${pos.y}px`;
    el.innerHTML = html;
    layer.append(el);
    return el;
  }
  async function shot(group) {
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
    const strike = !!(hit || miss);
    const target = strike ? rival(side) : side;
    const point = (el) => {
      const pos = center(el);
      return { x: pos.x - origin.left, y: pos.y - origin.top };
    };
    const arena = $('#app').dataset.mode === 'arena';
    const transform = find('transform');
    if (transform) paint(transform.state);
    const origin = layer.getBoundingClientRect(),
      start = point(actor(side)),
      end = point(actor(target));
    const title =
      move?.move.name ||
      item?.name ||
      (find('guard') && t('scene.guard')) ||
      (e.card && E.fighterDef(e.card).title) ||
      describe(e, E, t);
    const user = active(e.state, side);
    const moveDef = move && E.fighterDef(move.card, user).moves[move.move.index];
    const mark = moveDef ? glyph(moveDef) : 'pulse';
    const recipe = move
      ? signature(move.card, move.move.id)
      : find('guard')
        ? { path: 'shield', icon: 'plate', n: 6, color: '#94caff' }
        : item
          ? { path: 'rise', icon: 'plus', n: 6, color: '#74ffca' }
          : null;
    const hue = (arena && recipe ? recipe.color : hues[move?.move.discipline]) ?? (strike ? '#ffbc73' : '#85ffe1');
    layer.style.setProperty('--spark', hue);
    const badge = fx(
      find('switch') ? 'cast switch' : 'cast',
      { x: origin.width / 2, y: origin.height * 0.87 },
      `<span>${t(side === 'player' ? 'side.you' : 'side.rival')}</span>${esc(title)}`,
    );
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
    const chain = hit?.hits > 1 ? damageSteps(hit) : null;
    const defender = chain && active(hit.state, target);
    const high =
      chain &&
      (arena ? Math.max(origin.height * 0.29, end.y - actor(target).getBoundingClientRect().height * 0.39) : end.y - 22);
    let swap,
      recovery = 0,
      landed = 0;
    function land(i) {
      if (skipped || !badge.isConnected) return;
      if (arena && !calm()) {
        if (hit.crit && !i) respond(side, 'crit', animate);
        if (!i && !(hit.ko && !chain)) respond(target, 'hurt', animate);
      }
      if (!chain) return;
      const { hp, damage } = chain[i];
      landed++;
      health(target, hp, defender.maxHp, calm() ? 0 : 100 / rate);
      if (calm()) layer.querySelector('.combo')?.remove();
      if (i === chain.length - 1) return; // The last number carries the result label.
      play('bt.hit.light');
      const lane = [0, -1, 1][(chain.length - 1 - i) % 3] * dir;
      const x = end.x + lane * Math.min(origin.width * 0.158, origin.height * 0.19, 132);
      const score = fx('impact-text combo', { x, y: high }, damage ? '−' + damage : '0');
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
    if (arena && !calm()) {
      const role = find('guard') ? 'guard' : 'support';
      if (strike && recipe) {
        await new Promise((resolve) => {
          const action = strikeAnimation({
            layer,
            box: origin,
            start,
            me: actor(side).querySelector('.figure'),
            foe: actor(target).querySelector('.figure'),
            side,
            recipe,
            hit,
            ko: hit?.ko,
            weight: move?.wght,
            animate,
            rate,
            onHit: land,
            finish: resolve,
          });
          recovery = action.recovery;
          dispose = action.clear;
        });
      } else if (recipe) {
        pose(side, role, shotTime, animate);
        const figure = actor(side).querySelector('.fighter');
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
        swap = exchange(actor(side).closest('.side'), find('switch'), animate);
        if (swap) {
          dispose = swap.clear;
          // Give a cold connection a short head start, bounded even on a failed request.
          await Promise.all([
            wait(cueTime),
            Promise.race([swap.ready, new Promise((resolve) => setTimeout(resolve, 300))]),
          ]);
          if (!skipped && dispose === swap.clear) {
            swap.start();
            await wait(exchangeTime);
          }
        }
      }
      if (skipped) return;
    } else if (!calm()) {
      if (move && !strike) {
        const seal = fx('ward', start, sigil(mark));
        animate(
          seal,
          [
            { opacity: 0, transform: 'scale(.5)' },
            { opacity: 1, offset: 0.5 },
            { opacity: 0, transform: 'scale(1.6)' },
          ],
          780,
        );
      }
      const lunge = dir * Math.min(origin.width * 0.06, 84);
      animate(
        actor(side),
        [
          { transform: 'none' },
          { transform: `translateX(${-lunge * 0.25}px) scale(1.06)`, offset: 0.34 },
          { transform: `translateX(${strike ? lunge : 0}px) scale(1.09)`, offset: 0.61 },
          { transform: 'none' },
        ],
        610,
        'ease-in-out',
      );
      const ring = fx('charge', start, sigil(mark));
      animate(
        ring,
        [
          { opacity: 0, transform: 'scale(.28)' },
          { opacity: 1, offset: 0.55 },
          { opacity: 0, transform: 'scale(1.4)' },
        ],
        450,
      );
      await wait(180);
      if (skipped) return;
      if (strike) {
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const bolt = fx('bolt', start, sigil(mark));
        const path = (p, y) => `translate(${(end.x - start.x) * p}px,${(end.y - start.y) * p + y}px) rotate(${angle}rad)`;
        function fly(node, curve) {
          animate(
            node,
            [
              { opacity: 1, transform: path(0.04, 0) },
              { transform: path(0.55, curve) },
              { opacity: 1, transform: path(1, miss ? -60 : 0) },
            ],
            190,
            'ease-in',
          );
        }
        fly(bolt, -12);
      }
      await wait(190);
      if (skipped) return;
      if (chain && badge.isConnected) {
        land(0);
        for (let i = 1; i < chain.length; i++) {
          animate(
            actor(target),
            [{ transform: 'none' }, { transform: `translateX(${dir * 9}px)`, offset: 0.32 }, { transform: 'none' }],
            repeatTime - 10,
          );
          const next = fx('bolt extra', start, sigil(mark));
          animate(
            next,
            [
              { opacity: 1, transform: `translateY(${i % 2 ? 22 : -22}px)` },
              { opacity: 1, transform: `translate(${end.x - start.x}px,${end.y - start.y}px)` },
            ],
            repeatTime,
            'ease-in',
          );
          await wait(repeatTime);
          if (skipped) return;
          if (!badge.isConnected) break;
          land(i);
        }
      }
    } else if (chain) {
      for (let i = 0; i < chain.length; i++) {
        if (i) await wait(repeatTime);
        if (skipped) return;
        if (!badge.isConnected) break;
        land(i);
      }
    }
    // Recoil, poison and even a double KO can knock out someone other than the target.
    if (arena && !calm() && badge.isConnected) {
      for (const event of group) if (event.kind === 'ko') respond(event.side, 'out', animate);
    }
    paint(group.at(-1).state);
    if (swap) {
      swap.landed();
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
    const detail = ko
      ? t('scene.ko')
      : hit?.crit
        ? t('chip.critical')
        : hit?.hits > 1
          ? t('engine.hits', { n: hit.hits })
          : hit?.effectiveness > 1
            ? t('ring.up')
            : hit?.effectiveness < 1
              ? t('ring.down')
              : find('status')
                ? t('status.' + find('status').status)
                : '';
    if (amount && !hit && item && item.target !== user.uid) {
      const bench = $(`.side[data-side="${side}"] [data-slot="${item.target.split(':')[1]}"]`);
      if (bench) Object.assign(end, point(bench));
    }
    if (hit || miss) {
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
      const x = dir * (miss ? 46 : 15);
      if (!arena)
        animate(
          actor(target),
          [
            { transform: 'none', easing: 'ease-out' },
            { transform: `translateX(${x}px) rotate(${dir * (miss ? 4 : 2)}deg)`, offset: 0.25, easing: 'ease-in-out' },
            { transform: `translateX(${-x / 5}px)`, offset: 0.7, easing: 'ease-out' },
            { transform: 'none' },
          ],
          345,
          'linear',
        );
      if (hit && !calm() && !arena) {
        const burst = fx('impact', end, icon('star'));
        animate(
          burst,
          [
            { opacity: 1, transform: 'scale(.4) rotate(-10deg)' },
            { opacity: 0, transform: 'scale(1.7) rotate(23deg)' },
          ],
          360,
        );
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4,
            d = origin.width < 700 ? 60 : 110 + i * 5;
          animate(
            fx('shard', end),
            [
              { opacity: 1 },
              { opacity: 0, transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${i * 73}deg)` },
            ],
            360 + i * 15,
          );
        }
      }
    }
    if (text || detail) {
      const scoreY = landed
        ? high
        : arena && strike
          ? Math.max(origin.height * 0.27, end.y - actor(target).getBoundingClientRect().height * 0.39)
          : end.y - (arena ? Math.min(origin.height * 0.09, 50) : 22);
      const score = fx(
        landed ? 'impact-text finisher' : 'impact-text',
        { x: end.x, y: scoreY },
        `${esc(text)}<small>${esc(detail)}</small>`,
      );
      animate(
        score,
        [
          { transform: 'scale(.55)' },
          { transform: 'scale(1.14)', offset: 0.2 },
          { transform: 'translateY(-20px)', opacity: 1, offset: 0.83 },
          { transform: 'translateY(-26px)', opacity: 0 },
        ],
        570,
      );
    }
    if (recovery) recovery += actor(side).querySelector('.figure')?.dataset.rest === 'idle' ? 45 : 180;
    await wait(calm() ? 280 : Math.max(recovery, ko ? 770 : swap && !text && !detail ? 105 : 585));
    clear();
  }
  function result(winner) {
    if (calm() || skipped || $('#app').dataset.mode !== 'arena') return;
    rate = speed();
    for (const side of ['player', 'rival'])
      respond(side, winner === side ? 'win' : ['rival', 'player'].includes(winner) ? 'lose' : 'draw', animate);
  }
  function enter() {
    if (calm() || $('#app').dataset.mode !== 'arena') return;
    rate = speed();
    const intro = entrance(layer, animate, rate, play);
    dispose = intro.clear;
    intro.finished.then(
      () => {
        if (dispose === intro.clear) clear();
      },
      () => {},
    ); // Taking a command cancels the sequence immediately.
  }
  // A Skip can arrive while the browser paints the command, before the first shot.
  function prepare() {
    clear();
    skipped = false;
  }
  async function present(events) {
    try {
      for (const group of beats(events)) {
        if (skipped) break;
        await shot(group);
      }
    } finally {
      clear();
    }
  }
  // The detail sheet uses the same loaded fighters and the same shot, without touching the match.
  function sample(stage, card, move, weight) {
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
        hit: { damage: move.power, hits: move.hits?.min || 1 },
        weight,
        animate: playFrame,
        scope: stage,
      }).clear;
    } else {
      stopParticles = perform(stage, box, at(me), at(me), recipe, 1200, false, weight);
      pose('player', 'support', 1200, playFrame, stage);
    }
    return () => {
      stopParticles();
      for (const anim of motion) cancelMotion(anim);
    };
  }
  return { result, enter, prepare, present, skip, clear, sample, calm, animate };
}
