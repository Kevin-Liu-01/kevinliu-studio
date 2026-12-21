import { $, active, esc, effect, glyph } from './hud.js';
import { beats } from './engine.js';
import { icon, sigil } from './art.js';
import { shotTime, fireAt } from './motion.js';
import { pose, barrel, prepareSprite } from './sprites.js';
import { signature } from './attacks.js';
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

// Idle poses are CSS only. Shots own their temporary drawing surface and animation handles.
export function createScene(E, t, paint, play, speed) {
  const layer = $('.effects'),
    reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const short = new URLSearchParams(location.search).get('reduced') === '1';
  const animations = new Set();
  let dispose,
    timer,
    release,
    skipped = false;
  const calm = () => reduced.matches || short || document.documentElement.hasAttribute('data-paused');
  function wait(ms) {
    return new Promise((resolve) => {
      release = resolve;
      timer = setTimeout(resolve, ms / speed());
    });
  }
  function animate(node, frames, ms, easing = 'ease-out', fill = 'none') {
    if (calm()) return;
    const a = node.animate(frames, { duration: ms / speed(), easing, fill });
    animations.add(a);
    a.oncancel = () => animations.delete(a);
    if (fill === 'none' || fill === 'backwards') a.onfinish = a.oncancel;
    return a;
  }
  function clear() {
    dispose?.();
    dispose = undefined;
    for (const a of animations) a.cancel();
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
      'cast',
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
    let departing;
    if (arena && !calm()) {
      const role = find('guard') ? 'guard' : strike ? 'cast' : 'support';
      if (recipe) {
        pose(side, role, shotTime, animate);
        const figure = actor(side).querySelector('.fighter');
        const bounds = figure.getBoundingClientRect();
        const drive = recipe.path === 'dash' || recipe.path === 'track';
        const offset = dir * bounds.width * (drive ? 0.35 : 0.065);
        const tank = recipe.icon === 'shell' && move?.card === 'claude-of-tanks';
        const from = tank ? barrel(bounds, origin, side) : { ...start };
        if (strike && !tank) {
          from.x += dir * bounds.width * 0.12;
          from.y -= bounds.height * 0.035;
        }
        // Hold the gun still through ignition. The breech recoils after the
        // round exits. Move the fighter, leaving its floor marker in place.
        if (!tank)
          animate(
            figure,
            [
              { transform: 'none', easing: 'ease-in-out' },
              {
                transform: `translateX(${-offset * 0.24}px)`,
                offset: fireAt - 0.04,
                easing: 'cubic-bezier(.32,0,.22,1)',
              },
              { transform: `translate(${offset}px,${drive ? -12 : 0}px)`, offset: 0.44, easing: 'ease-in-out' },
              { transform: 'none' },
            ],
            shotTime * 0.85,
            'linear',
          );
        dispose = perform(layer, origin, from, end, recipe, shotTime / speed(), miss, move?.wght);
        await wait(shotTime / 2);
      } else if (find('switch')) {
        const ready = prepareSprite(active(group.at(-1).state, side), side);
        const timeout = new Promise((resolve) => setTimeout(resolve, 350));
        departing = animate(
          actor(side).querySelector('.fighter'),
          [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'translateY(-12px) scale(.75)' },
          ],
          190,
          'ease-in',
          'forwards',
        );
        await Promise.all([wait(190), Promise.race([ready, timeout])]);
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
        if (mark === 'volley') {
          fly(fx('bolt extra', start), -52);
          fly(fx('bolt extra', start), 30);
        }
      }
      await wait(190);
      if (skipped) return;
    }
    if (arena && !calm() && hit) pose(target, ko ? 'out' : 'hurt', ko ? 585 : 345, animate);
    paint(group.at(-1).state);
    departing?.cancel();
    if (arena && !calm() && find('switch')) {
      pose(side, 'enter', 440, animate);
      animate(
        actor(side).querySelector('.fighter'),
        [
          { opacity: 0, transform: 'translateY(-18px) scale(.84)' },
          { opacity: 1, transform: 'none' },
        ],
        295,
        'ease-out',
        'backwards',
      );
    }
    const change = group.find((x) => x.hp && x.hp[0] !== x.hp[1]);
    const amount = change ? change.hp[1] - change.hp[0] : 0;
    const text = hit
      ? '−' + hit.damage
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
      animate(
        arena ? actor(target).querySelector('.fighter') : actor(target),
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
      const score = fx(
        'impact-text',
        { x: end.x, y: end.y - (arena ? Math.min(origin.height * 0.09, 50) : 22) },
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
    await wait(calm() ? 280 : ko ? 770 : 585);
    clear();
  }
  // A Skip can arrive while the browser paints the command, before the first shot.
  function prepare() {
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
    let timer;
    const motion = [];
    const playFrame = (el, keyframes, duration, easing) => {
      const entry = el.animate(keyframes, { duration, easing });
      motion.push(entry);
      return entry;
    };
    const recipe = signature(card, move.id);
    const stopParticles = perform(
      stage,
      box,
      card === 'claude-of-tanks' && recipe.icon === 'shell' ? barrel(me.getBoundingClientRect(), box, 'player') : at(me),
      at(move.power ? foe : me),
      recipe,
      1200,
      false,
      weight,
    );
    pose('player', move.power ? 'cast' : 'support', 1200, playFrame, stage);
    timer = setTimeout(() => {
      if (move.power) pose('rival', 'hurt', 360, playFrame, stage);
    }, 600);
    return () => {
      clearTimeout(timer);
      stopParticles();
      for (const anim of motion) anim.cancel();
    };
  }
  return { prepare, present, skip, clear, sample, calm, animate };
}
