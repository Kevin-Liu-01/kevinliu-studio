import { lifeTone } from './mat.js';
import { reserveOrder } from './travel.js';
import { icon, sigil } from './art.js';
import { sprite, portrait, stance, cardFace } from './sprites.js';
import { movePrint } from './move-art.js';
import { cardName, forecast, print } from './engine.js';
import { advance, moveLabel } from './labels.js';
import { signature } from './attacks.js';
import { badge, reach, tone, word } from './matchup.js';

export const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const $ = (selector, parent = document) => parent.querySelector(selector);
export const active = (state, side) => state.sides[side].team[state.sides[side].active];
export const pct = (x) => Math.round(100 * x);
export const glyph = (m) =>
  m.piercing
    ? 'dart'
    : m.executeThreshold
      ? 'aim'
      : m.hits
        ? 'volley'
        : m.selfEffect?.type === 'defUp' || m.selfEffect?.type === 'barrier'
          ? 'ward'
          : !m.power
            ? 'bloom'
            : m.priority || m.effect
              ? 'pulse'
              : 'blade';
const colors = {
  dart: '#ffb75b',
  aim: '#ce99ff',
  volley: '#ff8677',
  ward: '#5be0ca',
  bloom: '#91de83',
  pulse: '#78d6ff',
  blade: '#ffc478',
};

export function effect(t, fx) {
  if (!fx) return '';
  const { type, amount } = fx;
  if (['atkUp', 'defUp', 'spdUp'].includes(type))
    return t('short.stat', { stat: t('stat.' + type.slice(0, 3)), n: amount });
  if (type === 'heal') return t('short.heal', { n: amount });
  if (type === 'barrier') return t('short.barrier', { n: pct(amount) });
  if (type === 'critUp') return t('short.critUp');
  if (type.endsWith('Down')) return `${t('stat.' + type.slice(0, 3))} −${amount}`;
  if (type === 'cure') return t('engine.cure');
  if (type === 'team') return t('ability.bench', { n: amount });
  if (type === 'refill' || type === 'wipe') return t('ability.' + type, { n: amount });
  if (type === 'drain' || type === 'recoil') return t('short.' + type);
  if (fx.chance == null) return t('status.' + type);
  return t('tip.effect', { status: t('status.' + type), n: pct(fx.chance) });
}

export function statuses(f, t) {
  return [
    f.status && t('status.' + f.status),
    f.barrier > 0 && t('chip.barrierPct', { n: pct(f.barrier) }),
    f.critBoost > 0 && t('chip.critPct', { n: pct(f.critBoost) }),
    ...Object.entries(f.stages)
      .filter(([, n]) => n)
      .map(([k, n]) => t('stat.' + k) + (n > 0 ? ' +' : ' ') + n),
  ].filter(Boolean);
}

export function stats(def) {
  return ['atk', 'def', 'spd'].map((k) => `<span>${icon(k === 'def' ? 'guard' : k)}${def.stats[k]}</span>`).join('');
}

function reserveHealth(f) {
  return `<span class="mini-hp"><i style="width:${pct(f.hp / f.maxHp)}%"></i></span>`;
}

// These labels sit on the print for the bench and on the upright projection
// for the active fighter. Both use the same live health thresholds.
function life(f) {
  return `<span class="life" aria-hidden="true" data-tone="${lifeTone(f.hp, f.maxHp)}" style="--hp:${f.hp / f.maxHp}">
    <b>${f.hp}</b><span class="life-track"><i></i><em></em></span>
  </span>`;
}

function face(f, def, t, small) {
  const title = f.form ? cardName(def.moves[0].name) : def.title;
  const tower = f.form && moveLabel(title);
  const level = f.form ? icon('tower') + esc(t('level', { n: f.level })) : '';
  return `<span class="card-shadow"></span><span class="stock"><span class="card">
    ${cardFace(f)}
    <strong class="card-title ${title.length > 16 ? 'long' : ''}">${level}${tower
      ? `<span style="--fit:${tower.fit}">${esc(tower.caption)}</span>`
      : esc(title)}</strong>
    <span class="discs" aria-hidden="true">${def.disciplines.map((d) => icon(d)).join('')}</span>
    <span class="laminate"><i></i></span>
  </span>${small ? life(f) : ''}</span>`;
}

const powerLabel = (power, m, t) => power
  ? `${power}${m.hits ? '×' + (m.hits.min === m.hits.max ? m.hits.min : t('range.short', { lo: m.hits.min, hi: m.hits.max })) : ''}`
  : effect(t, m.selfEffect || m.effect || m.also?.[0]) || t('tip.support');

// Keep unchanged move art, icons and labels mounted across turn updates.
const printed = new WeakMap();
function markup(node, html) {
  if (printed.get(node) === html) return;
  node.innerHTML = html;
  printed.set(node, html);
}
function text(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

function titleBox(name) {
  const { caption, fit } = moveLabel(name);
  return `<span class="title-box"><b style="--fit:${fit}">${esc(caption)}</b></span>`;
}

// The fan and the revealed rival card share the same print, including
// multi-hit ranges, upgraded moves and the live charge counter.
function printMove(card, { m, power, count, damaging }) {
  const title = $('b', card);
  const { caption, fit } = moveLabel(cardName(m.name));
  text(title, caption);
  title.style.setProperty('--fit', fit);
  markup($('span', card), icon(m.discipline) + (damaging ? esc(power) : icon('star')));
  text($('small', card), count);
}
const paper = '<b></b><span></span><small></small>';

export function rivalMove(E, t, event) {
  const fighter = active(event.state, 'rival');
  const def = E.fighterDef(event.card, fighter);
  const move = def.moves.find((m) => m.id === event.move.id) || event.move;
  const face = document.createElement('span');
  face.className = 'move-card';
  face.innerHTML = paper;
  printMove(face, {
    m: move, power: powerLabel(event.power, move, t), damaging: event.power,
    count: move.pp && event.pp && !event.struggle ? `${event.pp[0]}/${move.pp}` : '',
  });
  return { face, art: movePrint(event.card, event.move.id), color: colors[glyph(move)] };
}

// What an ability does to the other card is marked as the rival's.
const onFoe = (type) => type === 'wipe' || type.endsWith('Down');
const extras = (t, m) => (m.also || []).map((x) => (onFoe(x.type) ? t('side.rival') + ': ' : '') + effect(t, x));

function moveView(E, t, me, foe, m, index, weight) {
  const action = { kind: 'move', index, ...(m.axis ? { wght: weight } : {}) };
  const n = forecast(E, me, foe, m, weight);
  const key = glyph(m),
    color = colors[key],
    prio = E.priorityOf(me, action);
  const dmg = n.lo === n.hi ? n.lo : t('range.short', { lo: n.lo, hi: n.hi });
  const power = powerLabel(n.power, m, t);
  const share =
    n.power &&
    t('tip.damage', {
      dmg,
      pct:
        (n.lo === n.hi
          ? pct(n.hi / foe.maxHp)
          : t('range.short', { lo: pct(n.lo / foe.maxHp), hi: pct(n.hi / foe.maxHp) })) + '%',
      card: E.fighterDef(foe.id).title,
    });
  const about = [
    n.power ? share : power,
    n.relaunch && t('tip.relaunch'),
    n.power && effect(t, m.selfEffect),
    n.power && effect(t, m.effect),
    ...extras(t, m).slice(n.power ? 0 : 1),
    prio && t('turn.priority', { n: prio }),
    m.executeThreshold && t('tip.execute', { n: pct(m.executeThreshold) }),
    m.piercing && t('flag.pierce'),
  ]
    .filter(Boolean)
    .join(' · ');
  const count = index < 0 ? '' : `${me.pp[index]}/${m.pp}`;
  const label = [
    cardName(m.name),
    t('discipline.' + m.discipline),
    n.power && t('move.aria.power', { n: n.power }),
    pct(n.accuracy) + '%',
    count,
    n.power && word(t, n.ring),
    about,
  ]
    .filter(Boolean)
    .join(', ');
  return {
    action,
    id: me.id,
    art: movePrint(me.id, m.id),
    color,
    power,
    count,
    n,
    m,
    foe,
    about,
    label,
    ring: n.power ? badge(t, n.ring) : '',
    html: `<span class="jewel">${sigil(key)}</span><span class="move-copy">${titleBox(cardName(m.name))}
    <span class="numbers"><span>${icon(n.power ? 'atk' : 'star')}${esc(!n.power && advance(power) > 7.5 ? t('tip.support') : power)}</span>
    ${n.power || n.accuracy < 1 ? `<span>${icon('aim')}${pct(n.accuracy)}%</span>` : ''}
    ${count ? `<span class="points">${icon('pp')}<span>${me.pp[index]}<span class="limit">/${m.pp}</span></span></span>` : ''}</span></span>`,
  };
}

export function createHud(rules, t, moveFeature) {
  const E = rules.engine;
  const plate = (side) => $(`.plate[data-side="${side}"]`);
  const sideEl = (side) => $(`.side[data-side="${side}"]`);
  let moves = [];
  let ability;
  const view = (i) => (Number(i) === E.ABILITY ? ability : moves[i]);
  let aimed;
  const stateKey = (f) => [f.id, f.form, f.level].join('/');
  function health(side, hp, max, ms) {
    const label = $('.summon .life', sideEl(side));
    if (label) {
      const value = $('b', label);
      if (hp !== Number(value.textContent) || label.style.getPropertyValue('--hp') !== String(hp / max)) {
        label.dataset.tone = lifeTone(hp, max);
        label.style.setProperty('--hp', String(hp / max));
        label.style.setProperty('--drain', (ms ?? 145) + 'ms');
        value.textContent = hp;
      }
      return;
    }
    const hud = plate(side);
    const bar = $('.meter i', hud);
    text($('.hearts strong', hud), String(hp));
    bar.style.transitionDuration = ms == null ? '' : ms + 'ms';
    bar.style.transform = `scaleX(${hp / max})`;
  }
  // A locale change keeps the existing card, sprite and health animations.
  function relabel(state) {
    for (const side of ['player', 'rival']) {
      const zone = sideEl(side), hud = plate(side), group = state.sides[side];
      const me = side === 'player', f = active(state, side);
      text($('.identity small', hud), t(me ? 'side.you' : 'side.rival'));
      const hearts = $('.hearts', hud);
      if (hearts) hearts.lastChild.data = ' / ' + f.maxHp + ' ' + t('health.unit');
      for (const node of zone.querySelectorAll('.fighter,.reserve')) {
        const x = node.matches('.reserve') ? group.team[node.dataset.slot] : f;
        const d = E.fighterDef(x.id, x);
        if (node.matches('.reserve')) {
          node.title = me && x.hp ? t('mat.switchTo', { card: d.title }) : d.title;
          node.ariaLabel = node.title + ', ' + t('hp.short', { hp: x.hp, max: x.maxHp });
        }
        const title = $('.card-title', node);
        if (title && x.form) {
          const copy = document.createElement('template');
          copy.innerHTML = face(x, d, t, false);
          title.replaceWith($('.card-title', copy.content));
        }
      }
    }
  }
  function field(state, mode, animate, layout = 'wide') {
    for (const side of ['player', 'rival']) {
      const me = side === 'player',
        group = state.sides[side];
      const f = active(state, side),
        def = E.fighterDef(f.id, f);
      const mat = mode === 'mat';
      const zone = sideEl(side),
        card = $('.fighter', zone);
      const key = mode + layout + (mode === 'arena' ? f.id + '/' + f.form : stateKey(f));
      if (card.dataset.key !== key) {
        card.dataset.key = key;
        card.innerHTML = mat ? face(f, def, t, false) : sprite(f, side, layout);
        $('.stand', zone).innerHTML = mat ? sprite(f, side, layout) : '';
        $('.summon .life', zone)?.remove();
        if (mat) $('.summon', zone).insertAdjacentHTML('beforeend', life(f));
      }
      const name = t('arena.card.active', { card: def.title, hp: f.hp, max: f.maxHp });
      card.setAttribute('aria-label', name);
      card.dataset.inspect = side;
      zone.dataset.down = String(f.hp <= 0);
      zone.dataset.stance = !f.hp
        ? 'down'
        : state.winner === side
          ? 'won'
          : f.status === 'sleep'
            ? 'sleep'
            : f.hp <= f.maxHp * 0.28
              ? 'tired'
              : f.barrier
                ? 'guard'
                : 'idle';
      stance($('.figure', zone), zone.dataset.stance, animate);
      zone.dataset.level = f.level || '';
      const bench = $('.reserves', zone);
      const previous = Array.from(bench.children, (node) => Number(node.dataset.slot));
      const order = reserveOrder(group.team.length, group.active, previous);
      order.forEach((slot, index) => {
        const x = group.team[slot],
          old = bench.children[index];
        const key = mode + layout + stateKey(x) + ':' + x.hp + ':' + slot;
        if (old?.dataset.key === key) return;
        const d = E.fighterDef(x.id, x);
        const label = me && x.hp ? t('mat.switchTo', { card: d.title }) : d.title;
        const html = `<button class="reserve" data-slot="${slot}" title="${esc(label)}" aria-label="${esc(label + ', ' + t('hp.short', { hp: x.hp, max: x.maxHp }))}" data-out="${!x.hp}">
          ${mode === 'mat' ? face(x, d, t, true) : portrait(x, side, layout) + reserveHealth(x)}</button>`;
        if (old) old.outerHTML = html;
        else bench.insertAdjacentHTML('beforeend', html);
        bench.children[index].dataset.key = key;
      });
      // Point out the reserves whose attacks beat the fighter now in front of you.
      const rivalLead = active(state, 'rival');
      if (me)
        order.forEach((slot, index) => {
          const x = group.team[slot];
          const node = bench.children[index];
          const ring = x.hp && rivalLead.hp ? reach(E, x, rivalLead) : 1;
          node.dataset.ring = tone(ring);
          node.setAttribute('aria-description', tone(ring) && t('tip.disc.attacks', { up: word(t, ring), down: '' }));
        });
      if (!me && mat) {
        const hand = $('.hand', zone);
        if (hand.childElementCount !== def.moves.length)
          hand.innerHTML = def.moves.map((_, i) =>
            `<span class="in-hand" style="--slot:${i - (def.moves.length - 1) / 2}"><span class="sleeve"></span></span>`
          ).join('');
      }
      const hud = plate(side);
      if (hud.dataset.card !== key) {
        hud.dataset.card = key;
        hud.dataset.inspect = side;
        const readout = mat
          ? '<span class="tally" role="img"></span>'
          : `<span class="hearts"><strong></strong> / ${f.maxHp} ${esc(t('health.unit'))}</span><span class="meter"><i></i><em></em></span>`;
        hud.innerHTML = `${mat ? '' : cardFace(f)}<span class="identity"><small>${t(me ? 'side.you' : 'side.rival')}</small>
          <b class="${def.title.length >= 16 ? 'lengthy' : ''}">${esc(def.title)}</b></span>${readout}<span class="conditions"></span>`;
      }
      if (mat) {
        const opponents = state.sides[me ? 'rival' : 'player'].team;
        const points = opponents.filter((x) => x.hp === 0).length;
        const tally = $('.tally', hud);
        const score = t('scene.ko') + ' ' + points + '/' + opponents.length;
        if (tally.title !== score) {
          const previous = tally.querySelectorAll('.won').length;
          const earned = tally.title && points > previous;
          tally.title = score;
          tally.setAttribute('aria-label', score);
          tally.innerHTML = opponents
            .map((_, i) => `<i${i < points ? ' class="won"' : ''}>${i + 1}</i>`)
            .join('');
          if (earned) animate?.(tally.children[points - 1], [{ scale: 0.7 }, { scale: 1.35 }, { scale: 1 }], 330);
        }
        hud.title = name + ' · ' + score;
      } else hud.removeAttribute('title');
      health(side, f.hp, f.maxHp);
      text($('.conditions', hud), f.hp ? statuses(f, t).join(' · ') : '');
    }
    markup($('#turn'), `<span>${esc(t('log.turn', { n: state.turn }))}</span>`);
  }

  function commands(match, weight = 600) {
    const me = match.active('player'),
      foe = match.active('rival'),
      legal = match.legal();
    const can = (kind) => legal.some((x) => x.kind === kind);
    const diff = E.effectiveSpeed(me) - E.effectiveSpeed(foe);
    $('#prompt').textContent = t(match.mustReplace ? 'turn.sendIn' : 'turn.yourMove');
    $('#order').textContent = t('turn.first.' + (diff > 0 ? 'you' : diff < 0 ? 'rival' : 'tie'));
    for (const kind of ['guard', 'switch', 'kit'])
      $('#' + kind).disabled = !can(kind === 'kit' ? 'item' : kind) && !(kind === 'switch' && match.mustReplace);
    feature(match, legal, me, foe);
    const struggle = legal.some((a) => a.kind === 'move' && a.index === -1);
    const list = struggle ? [E.STRUGGLE] : E.fighterDef(me.id, me).moves;
    moves = list.map((m, i) => moveView(E, t, me, foe, m, struggle ? -1 : i, weight));
    const dock = $('#moves');
    if (dock.childElementCount !== moves.length)
      dock.innerHTML = moves
        .map((_, i) => `<button class="cmove" data-i="${i}" aria-keyshortcuts="${i + 1}"></button>`)
        .join('');
    moves.forEach(({ action, art, color, label, html, ring }, i) => {
      const b = dock.children[i];
      b.style.setProperty('--accent', color);
      b.style.setProperty('--move-art', `url("${art}")`);
      b.disabled = !legal.some((a) => a.kind === 'move' && a.index === action.index);
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-keyshortcuts', `${i + 1} Shift+${i + 1}`);
      markup(b, html + `<kbd>${i + 1}</kbd>` + ring);
    });
    // Each hand card is a shortcut to its real command, including upgrades,
    // exhausted moves and the single Hard Reset fallback.
    const hand = $('.hand', sideEl('player'));
    const deal = moves.map(({ m }) => m.id).join(',');
    if (hand.dataset.deal !== deal) {
      const changed = hand.dataset.deal && hand.closest('[data-mode=mat]');
      hand.dataset.deal = deal;
      hand.innerHTML = moves
        .map(
          (_, i) =>
            `<button type="button" class="in-hand" data-i="${i}" tabindex="-1"><span class="move-card${changed ? ' dealt' : ''}" style="--order:${i}">${paper}</span></button>`,
        )
        .join('');
    }
    moves.forEach(({ art, color, label, m, n, power, count }, i) => {
      const b = hand.children[i];
      b.dataset.move = m.id;
      b.style.setProperty('--move-art', `url("${art}")`);
      b.style.setProperty('--accent', color);
      b.disabled = dock.children[i].disabled;
      b.dataset.ring = n.power ? tone(n.ring) : '';
      b.setAttribute('aria-label', label);
      printMove($('.move-card', b), { m, damaging: n.power, power, count });
    });
  }

  // The card's one special command: its signature ability, or Princeton TD's towers.
  function feature(match, legal, me, foe) {
    const b = $('#ability');
    const special = !me.form && E.fighterDef(me.id).ability;
    b.hidden = !special && !me.form; // an old replay's engine has no abilities
    ability = undefined;
    if (b.hidden) return;
    let name, line, label, state;
    if (special) {
      ability = moveView(E, t, me, foe, special, E.ABILITY, 600);
      ability.color = signature(me.id, special.id).color;
      state = !me.pp[E.ABILITY] ? 'used' : E.abilityReady(me) ? 'ready' : 'charging';
      name = cardName(special.name);
      const extra = effect(t, special.effect) || extras(t, special)[ability.n.power ? 0 : 1];
      line = state === 'ready'
        ? `${icon(ability.n.power ? 'atk' : 'star')}<span>${esc(ability.power)}</span>${extra ? `<span class="extra">·&nbsp;${esc(extra)}</span>` : ''}`
        : `<span>${esc(t('ability.' + state))}</span>`;
      label = [t('ability.name'), state !== 'ready' && t('ability.' + state), ability.label].filter(Boolean).join(', ');
      b.dataset.i = E.ABILITY;
      b.setAttribute('aria-disabled', String(!legal.some((a) => a.kind === 'move' && a.index === E.ABILITY)));
      b.disabled = match.mustReplace || match.phase === 'over';
    } else {
      const left = me.upgrades;
      state = left ? 'ready' : 'used';
      name = t('tower.key');
      line = `${icon('tower')}<span>${left}/3</span>`;
      label = name + ', ' + t('tower.left', { all: 3 }, left);
      delete b.dataset.i;
      b.removeAttribute('aria-disabled');
      b.disabled = !legal.some((a) => a.kind === 'build' || a.kind === 'upgrade');
    }
    b.dataset.state = state;
    b.dataset.kind = special ? 'ability' : 'tower';
    b.style.setProperty('--accent', signature(me.id, '').color);
    b.setAttribute('aria-label', label);
    markup(b, `<span class="edge"><i></i></span><span class="glass"><i></i></span><img alt="" draggable="false" src="${print(me.id, true)}">
      <span class="copy">${titleBox(name)}<span class="line">${line}</span></span><kbd>5</kbd>${state === 'ready' && ability?.ring || ''}`);
  }

  function aim(i) {
    const v = view(i);
    // pointerover fires again as the pointer crosses each child of the card.
    if (v === aimed) return;
    aimed = v;
    const box = $('#forecast');
    box.hidden = !v;
    for (const card of document.querySelectorAll('.in-hand[data-i]'))
      card.classList.toggle('chosen', !!v && card.dataset.i === String(i));
    const bar = $('.summon .life-track em', sideEl('rival')) || $('.meter em', plate('rival'));
    if (bar) bar.style.width = '0';
    if (!v) return;
    box.style.setProperty('--accent', v.color);
    box.innerHTML = `<b>${esc(cardName(v.m.name))}</b>${v.ring}<span>${esc(v.about || moveFeature(v.id, v.m))}</span>`;
    if (bar && v.n.power) {
      const { hp: current, maxHp: max } = v.foe;
      bar.style.left = (100 * v.n.floor) / max + '%';
      bar.style.width = (100 * (current - v.n.floor)) / max + '%';
    }
  }
  return { commands, field, health, relabel, aim, move: view };
}
