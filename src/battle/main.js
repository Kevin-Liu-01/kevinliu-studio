import { openingArt, printSource, personSource, portrait, sprite, cardFace } from './sprites.js';
import { cardName, loadBattle, address, deal, maps, settings } from './engine.js';
import { $, createHud, esc, stats, statuses, active, pct } from './hud.js';
import { createScene, describe, loopSample } from './scene.js';
import { connect } from './audio.js';
import { attachAim, moveButton } from './aim.js';
import { icon } from './art.js';
import { badge, outlook } from './matchup.js';
import { battleJournal, turnPicker } from './journal.js';
import { installTips } from '../scripts/tip.js';
import { kitList, kitTargets } from './kit.js';
import { projection } from './facing.js';

const root = $('#app'),
  sheet = $('#sheet'),
  content = $('#contents');
const speeds = [1, 1.5, 2, 3],
  speedKey = 'kevin-liu-studio:battle-speed';
const pressed = (el, value) => el.setAttribute('aria-pressed', String(value));
// The header prints the match's keys twice, in its pill and in the More sheet (Header.astro). Both copies are one control.
const keys = (name) => [...document.querySelectorAll(`header.top [data-key="${name}"]`)];
const onKey = (name, fn) => {
  for (const key of keys(name))
    key.onclick = () => {
      $('#more-sheet:popover-open')?.hidePopover();
      fn();
    };
};
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const afterPaint = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
const notify = (text) => {
  $('#error').textContent = text;
};
const ready = () => {
  delete document.documentElement.dataset.boot;
};

installTips();
async function boot() {
  const { rules, refused, t, cardText, relabel } = await loadBattle(root.dataset);
  const moveFeature = (id, m) => cardText(m.id === 'hard-reset' ? 'shared' : id, `move.${m.name}.feature`, m.feature);
  const E = rules.engine,
    hud = createHud(rules, t, moveFeature);
  const initial = deal(rules, location.hash, refused, t);
  const lastMap = 'kevin-liu-studio:last-arena';
  let previous;
  try {
    previous = sessionStorage.getItem(lastMap);
  } catch {
    // The map in a shared link works without storage.
  }
  const config = settings(location.hash, root.dataset.mode, initial.match.seed, previous);
  let match = initial.match,
    sound,
    speed = 1,
    auto = false,
    timer,
    busy = false,
    last,
    visible;
  let shown = match.events.length,
    weight = 600;
  const vertical = matchMedia('(max-width: 940px) and (orientation: portrait)');
  const board = $('#board');
  let aspect, layout;
  const play = (cue) => sound?.play(cue);
  const modeMusic = () => sound?.music(`mus.${config.mode}`, { fade: 450 });
  function paint(state) {
    visible = state;
    layout = projection(config.mode, vertical.matches, aspect);
    hud.field(state, config.mode, busy ? scene.animate : null, layout);
    document.querySelectorAll('.trainer').forEach((el, i) => {
      // Trainers flank the cards, looking across a shallower diagonal.
      const src = personSource(config.leaders[i], layout === 'mat' ? 'diagonal' : layout);
      if (el.dataset.src === src) return;
      el.dataset.src = src;
      el.dataset.gaze = personSource(config.leaders[i], 'gaze');
      for (const image of el.querySelectorAll('img')) image.src = src;
    });
  }
  const scene = createScene(E, t, paint, play, () => speed, hud.health);
  const end = () => match.phase === 'over';
  const sideName = (side) => t(side === 'player' ? 'side.you' : 'side.rival');
  const referrer = document.referrer && new URL(document.referrer);
  const homeSearch =
    referrer && referrer.origin === location.origin && referrer.pathname === root.dataset.home
      ? referrer.search
      : '';
  function save() {
    const url = location.pathname + location.search + address(rules, match, config);
    history.replaceState(history.state, '', url);
    // the 3D battle opens on the turn this one has reached, towers and all
    const hand = address(rules, match, config).replace(/&(?:mode|map|leaders|mat)=[^&]*/g, '');
    for (const a of document.querySelectorAll('.modes [data-where=arena]')) a.href = root.dataset.battle + hand + `&trainer=${config.leaders[0]}`;
    for (const a of document.querySelectorAll('.modes [data-view]')) a.href = location.pathname + location.search + address(rules, match, { ...config, mode: a.dataset.view });
    const back = root.dataset.home + homeSearch + `#you=${match.team.join(',')}&rival=${match.rival.join(',')}&seed=${match.seed}`;
    for (const a of document.querySelectorAll('header.top .brand, header.top [data-home]')) a.href = back;
    // The current place and another language both keep the match in hand.
    for (const a of document.querySelectorAll('header.top .links [aria-current=page]')) a.hash = location.hash;
    // Language links resume turn one and finished games too. The public
    // address of a finished game remains a shareable replay.
    const resume = location.hash.includes('&resume=1') ? location.hash : location.hash + '&resume=1';
    for (const a of document.querySelectorAll('#lang-menu a')) a.hash = resume;
  }
  const floors = import.meta.glob('./mobile/*.webp', { eager: true, query: '?url', import: 'default' });
  const previews = import.meta.glob('./locations/*.webp', { eager: true, query: '?url', import: 'default' });
  const mapTitle = (id) => t('map.' + id);
  const locationButton = $('#location');
  const sky = $('.sky');
  const floor = (id = config.map) =>
    vertical.matches ? floors[`./mobile/${id}.webp`] : `/battle/assets/maps/${id}.webp`;
  let fade;
  function setFloor() {
    fade?.cancel();
    root.dataset.map = config.map;
    sky.style.backgroundImage = config.mode === 'arena' ? `url("${floor()}")` : '';
    if (config.mode !== 'arena') return;
    $('span', locationButton).style.backgroundImage = sky.style.backgroundImage;
    $('b', locationButton).textContent = mapTitle(config.map);
    try {
      sessionStorage.setItem(lastMap, config.map);
    } catch {
      // The next rematch still rotates within this page.
    }
  }
  vertical.addEventListener('change', setFloor);
  new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.height) return;
    aspect = contentRect.width / contentRect.height;
    // Don't replace a running strike or reset a victory pose. A running
    // turn repaints with the current geometry at its next beat.
    if (visible && !busy && !end() && projection(config.mode, vertical.matches, aspect) !== layout) paint(visible);
  }).observe(board);
  locationButton.onclick = () => {
    if (busy || end()) return;
    panel(
      locationButton.title,
      `<div class="locations">${maps
        .map(
          (id) =>
            `<button type="button" data-floor="${id}" aria-pressed="${id === config.map}">
        <img width="288" height="160" alt="" src="${previews[`./locations/${id}.webp`]}">
        <b>${esc(mapTitle(id))}</b></button>`,
        )
        .join('')}</div>`,
    );
    const choices = $('.locations', content);
    $('[aria-pressed=true]', choices).focus({ preventScroll: true });
    let pending;
    choices.onclick = async (event) => {
      const id = event.target.closest('[data-floor]')?.dataset.floor;
      if (!maps.includes(id)) return;
      if (id === config.map) return sheet.close();
      // Only decode the chosen painting. A late decode after dismissal,
      // another choice or a change of mode must not revive an old scene.
      const image = (pending = new Image());
      image.src = floor(id);
      choices.setAttribute('aria-busy', 'true');
      try {
        await image.decode();
      } catch {
        if (pending === image) choices.removeAttribute('aria-busy');
        return;
      }
      if (pending !== image || !sheet.open || !choices.isConnected || config.mode !== 'arena') return;
      const previousSky = sky.cloneNode();
      config.map = id;
      setFloor();
      save();
      sheet.close();
      play('bt.ui.mode');
      if (scene.calm()) return;
      sky.after(previousSky);
      fade = previousSky.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-in-out' });
      fade.onfinish = fade.oncancel = () => previousSky.remove();
    };
  };
  function selectMat(id) {
    root.dataset.mat = config.mat = id;
    for (const button of document.querySelectorAll('[data-cloth]')) pressed(button, button.dataset.cloth === id);
  }
  $('.swatches').onclick = (event) => {
    event.stopPropagation();
    const id = event.target.closest('[data-cloth]')?.dataset.cloth;
    if (id && id !== config.mat) {
      selectMat(id);
      save();
      play('bt.ui.mode');
    }
  };
  selectMat(config.mat);
  function setMode(mode) {
    cancelAim();
    scene.clear();
    config.mode = root.dataset.mode = mode;
    for (const a of document.querySelectorAll('.modes [data-view]')) if (a.dataset.view === mode) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    setFloor();
    if (visible) {
      paint(visible);
      save();
      play('bt.ui.mode');
      if (!end()) modeMusic();
    }
  }
  function setSpeed(n) {
    speed = speeds.includes(n) ? n : 1;
    for (const key of keys('speed')) {
      $('b', key).textContent = t('speed.key', { n: speed });
      key.setAttribute('aria-label', t('speed.aria', { n: speed }));
    }
    try {
      localStorage.setItem(speedKey, String(speed));
    } catch {
      /* storage disabled */
    }
  }

  // One modal handles keyboard focus and touch targets for inspection and decisions.
  function panel(title, body, forced = false) {
    $('.turn-picker', sheet)?.remove();
    stopSample?.();
    stopSample = undefined;
    cancelAim();
    if (!busy) scene.clear();
    hud.aim(null);
    clearTimeout(timer);
    $('#sheet-title').textContent = title;
    $('#close').hidden = forced;
    sheet.oncancel = (event) => {
      if (forced) event.preventDefault();
    };
    content.innerHTML = body;
    if (!sheet.open) sheet.showModal();
    content.scrollTop = 0;
    $('button:not(:disabled)', content)?.focus({ preventScroll: true });
    play('bt.ui.open');
  }
  sheet.onclick = (e) => {
    if (e.target === sheet && !$('#close').hidden) sheet.close();
  };
  $('#close').onclick = () => sheet.close();
  let stopSample;
  sheet.onclose = () => {
    // This event comes a task late. A sheet opened in between keeps its content.
    if (sheet.open) return;
    $('.turn-picker', sheet)?.remove();
    stopSample?.();
    stopSample = undefined;
    content.replaceChildren();
    if (!busy) schedule();
  };

  function log() {
    panel(t('log.title'), battleJournal(match.events.slice(0, shown), E, t, describe));
    const picker = turnPicker(content, t);
    if (picker) $('#close').before(picker);
  }
  const pick = (html, fn) => {
    const b = document.createElement('button');
    b.innerHTML = html;
    b.onclick = fn;
    content.append(b);
    return b;
  };
  function choose(chosen = undefined) {
    const forced = match.mustReplace;
    panel(t(forced ? 'panel.sendIn' : 'panel.switch'), '', forced);
    const choices = forced
      ? match.reserves()
      : match.legal().filter((a) => a.kind === 'switch').map((a) => a.to);
    for (const i of choices) {
      const f = match.state.sides.player.team[i],
        d = E.fighterDef(f.id, f);
      const b = pick(
        `${cardFace(f)}<span>${esc(d.title)}<small>${d.disciplines.map((k) => t('discipline.' + k)).join(' · ')} · ${esc(cardName(d.trait.name))}</small>${outlook(E, t, f, match.active('rival'))}</span><b>${t('hp.short', { hp: f.hp, max: f.maxHp })}</b>`,
        () => run(() => forced ? match.replace(i) : match.act({ kind: 'switch', to: i })),
      );
      if (i === (chosen ?? choices[0])) b.focus();
    }
  }
  function kit(previous = '') {
    const items = match.kit();
    panel(t('panel.kit'), kitList(items, E.KIT_USES, match.state.stats.player.items, sheet.dataset.health, t));
    for (const button of content.querySelectorAll('[data-item]:enabled')) {
      const item = items.find((it) => it.id === button.dataset.item);
      if (item.id === previous) button.focus();
      button.onclick = () => {
        panel(t('panel.kitOn', { item: t('item.name.' + item.id) }), kitTargets(item, match.state.sides.player.team, E, t));
        $('.kit-back', content).onclick = () => kit(item.id);
        for (const target of content.querySelectorAll('[data-target]')) {
          target.onclick = () => run(() => match.act({ kind: 'item', item: item.id, target: Number(target.dataset.target) }));
        }
      };
    }
  }
  function tower() {
    panel(t('tower.panel'), `<p>${t('tower.left', { all: 3 }, match.active('player').upgrades)}</p>`);
    for (const a of match
      .legal()
      .filter((a) => ['upgrade', 'build'].includes(a.kind))
      .reverse()) {
      const v = rules.towerPreview(match.state, 'player', a);
      const face = portrait({ id: 'princeton-td', form: v.form });
      pick(
        `${face}<span>${t('verb.' + a.kind)} · ${esc(cardName(v.name))} · ${t('level', { n: v.level })}<small>${esc(cardName(v.moves[0].name))} · ${t('tower.power', { n: v.numbers[0].power })} · ${pct(v.numbers[0].accuracy)}%</small></span>`,
        () => run(() => match.act(a)),
      );
    }
    $('button', content)?.focus();
  }
  function inspect(side, slot) {
    const f = slot == null ? active(visible, side) : visible.sides[side].team[slot],
      def = E.fighterDef(f.id, f);
    const conditions = statuses(f, t);
    const facing = active(visible, side === 'player' ? 'rival' : 'player');
    const against = E.fighterDef(facing.id, facing).disciplines;
    panel(
      sideName(side) + ' · ' + def.title,
      `<div class="sheet-face">${cardFace(f, true)}<div class="readout"><strong>${t('hp.short', { hp: f.hp, max: f.maxHp })}</strong>
        <div class="stats">${stats(def)}</div></div></div>
        <p>${conditions.join(' · ')} ${f.status ? t('status.' + f.status + '.text') : ''}</p>
        <h3>${t('plate.trait')} · ${esc(cardName(def.trait.name))}</h3><p>${esc(cardText(f.id, 'trait.rule', def.trait.rule))}</p>` +
        [...def.moves, ...(f.form || !def.ability ? [] : [def.ability])]
          .map((m, i) => `<p><b>${esc(cardName(m.name))} · ${f.pp[i]}/${m.pp} ${esc(t('tip.pp'))}</b>${m.power && facing.hp ? badge(t, E.matchup(m.discipline, against)) : ''}<small>${esc(moveFeature(f.id, m))}</small></p>`)
          .join(''),
    );
  }
  const pair = () =>
    ['player', 'rival']
      .map((side) => `<span class="sprite-pair" data-side="${side}">${sprite(match.active(side), side)}</span>`)
      .join('');
  function preview(button, { m }) {
    if (scene.calm()) return;
    const layer = document.createElement('span');
    layer.className = 'move-film';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = pair();
    moves.children[button.dataset.i].append(layer);
    const clear = loopSample(layer, match.active('player').id, m, weight, scene.calm);
    return () => {
      clear();
      layer.remove();
    };
  }
  function detail(at) {
    const i = Number(at);
    const { m, n, about, ring } = hud.move(i);
    const id = match.active('player').id;
    const axis = m.axis;
    panel(
      cardName(m.name),
      `<button id="sample" aria-label="${esc(keys('replay')[0].getAttribute('aria-label'))}">
        ${pair()}${icon('replay')}</button>` +
        `<p>${esc(moveFeature(id, m))}</p><h3>${t('discipline.' + m.discipline)} · ${pct(n.accuracy)}% ${ring}</h3><p class="details">${esc(about)}</p>` +
        (axis
          ? `<label>${esc(cardName(m.name))} <output>${weight}</output><input type="range" class="slider" min="${axis.min}" max="${axis.max}" step="${axis.step}" value="${weight}"></label>`
          : ''),
    );
    const stage = $('#sample');
    stage.style.backgroundImage = $('.sky').style.backgroundImage;
    stage.onclick = () => {
      stopSample?.();
      stopSample = scene.sample(stage, id, m, weight);
    };
    if (!scene.calm()) stage.click();
    if (axis) {
      const slider = $('input', content);
      const fill = () => slider.style.setProperty('--at', (weight - axis.min) / (axis.max - axis.min));
      fill();
      slider.oninput = (e) => {
        weight = Number(e.target.value);
        fill();
        $('output', content).textContent = weight;
        hud.commands(match, weight);
        $('.details', content).textContent = hud.move(i).about;
        $('h3', content).firstChild.data = t('discipline.' + m.discipline) + ' · ' + pct(hud.move(i).n.accuracy) + '% ';
      };
    }
    if (i !== E.ABILITY || special.ariaDisabled !== 'true') pick(icon('atk') + esc(cardName(m.name)), () => cast(i)).id = 'cast';
  }

  function showResult() {
    const { winner, turn, sides } = match.state;
    const out = (side) => sides[side].team.filter((f) => !f.hp).length;
    const win = winner === 'player';
    const r = $('#result');
    if (!r.hidden) {
      $('h2', r).textContent = t(win ? 'result.victory' : winner === 'rival' ? 'result.defeat' : 'result.draw');
      $('p', r).textContent = t('result.summary', { turns: turn, rivalOut: out('rival'), yoursOut: out('player') }, turn);
      for (const key of ['rematch', 'newRival', 'watchReplay']) $('#' + key).textContent = t('result.' + key);
      return;
    }
    r.hidden = false;
    r.innerHTML = `<div>${icon('crest')}<h2>${t(win ? 'result.victory' : winner === 'rival' ? 'result.defeat' : 'result.draw')}</h2>
      <p>${t('result.summary', { turns: turn, rivalOut: out('rival'), yoursOut: out('player') }, turn)}</p>
      <div>${['rematch', 'newRival', 'watchReplay'].map((k) => `<button id="${k}">${t('result.' + k)}</button>`).join('')}</div></div>`;
    $('#rematch').onclick = () => restart(match.rival);
    $('#newRival').onclick = () => restart();
    $('#watchReplay').onclick = () => replay(match.events);
    $('#rematch').focus({ preventScroll: true });
    play(win ? 'bt.result.win' : 'bt.result.lose');
    sound?.music(win ? 'mus.victory' : 'mus.defeat', { fade: 300 });
  }
  function restart(rival) {
    match = rules.start({ team: match.team, rival, seed: seed() });
    Object.assign(config, settings('', config.mode, match.seed, config.map), { mat: config.mat });
    last = null;
    $('#result').hidden = true;
    visible = null;
    setMode(config.mode);
    modeMusic();
    finish();
    scene.enter();
    $('.cmove').focus({ preventScroll: true });
  }
  function schedule() {
    clearTimeout(timer);
    if (!auto || busy || end() || sheet.open || document.hidden) return;
    timer = setTimeout(() => run(() => match.step()), 460 / speed);
  }
  function automate(value) {
    auto = value;
    pressed($('#auto'), auto);
    schedule();
  }
  function setPhase(next) {
    // WebKit can retain the previous CSS loop when a gesture hands a
    // sprite back to CSS. Retire it before changing the result layout.
    if ((root.dataset.phase === 'result') !== (next === 'result')) {
      for (const motion of board.getAnimations({ subtree: true }))
        if ('animationName' in motion && motion.effect?.getTiming().iterations === Infinity) motion.cancel();
    }
    root.dataset.phase = next;
  }
  function finish(composition, opening = false) {
    busy = false;
    root.dataset.busy = 'false';
    setPhase(end() ? 'result' : 'live');
    $('#skip').hidden = true;
    for (const key of keys('replay')) key.disabled = !last;
    $('#auto').disabled = end();
    shown = match.events.length;
    if (!opening) paint(match.state);
    save();
    weight = 600;
    if (!opening) hud.commands(match);
    if (end()) {
      automate(false);
      showResult();
      scene.result(match.state.winner, composition);
    } else if (match.mustReplace && !auto) choose();
    else schedule();
  }
  async function run(act, replaying = false, slot = undefined) {
    if (busy) return;
    if ($('#error').textContent) notify('');
    // Take the card from its actual hovered or dragged position.
    scene.prepare(slot);
    cancelAim();
    busy = true;
    setPhase('playing');
    for (const key of keys('replay')) key.disabled = true;
    clearTimeout(timer);
    sheet.close();
    $('#result').hidden = true;
    hud.aim(null);
    root.dataset.busy = 'true';
    $('#skip').hidden = false;
    $('#order').textContent = '';
    if (!replaying) play('bt.ui.confirm');
    await afterPaint();
    let composition;
    try {
      const before = visible;
      const events = act();
      if (!replaying) {
        last = { before, events };
        save();
      }
      // The engine resolves both commands before playback. Expose only
      // completed actions in the log, including when watching a shared replay.
      composition = await scene.present(events, (event) => {
        shown = match.events.indexOf(event, shown) + 1;
      });
    } catch (error) {
      scene.clear();
      console.error(error);
      notify(t('action.failed'));
    } finally {
      finish(composition);
    }
  }
  function replay(events, start = events[1]?.state) {
    if (busy) return;
    automate(false);
    shown = Math.max(2, match.events.length - events.length);
    paint(start);
    run(() => events, true);
  }
  for (const key of keys('speed')) key.onclick = () => setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length]);
  $('#skip').onclick = scene.skip;
  // The header's own script saves the choice (scripts/frame.js). Settle whatever is moving when it pauses.
  new MutationObserver(() => {
    cancelAim();
    if (document.documentElement.hasAttribute('data-paused')) scene.clear();
  }).observe(document.documentElement, { attributeFilter: ['data-paused'] });
  onKey('log', log);
  onKey('replay', () => {
    if (last) replay(last.events, last.before);
  });
  $('#auto').onclick = () => automate(!auto);
  // the mat and the pixel arena are this one page: they change in place, and any of them opens in a tab
  for (const a of document.querySelectorAll('.modes [data-view]'))
    a.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      $('#more-sheet:popover-open')?.hidePopover();
      if (a.dataset.view !== config.mode) setMode(a.dataset.view);
    };
  $('#turn').onclick = () =>
    !busy &&
    panel(
      t('tip.order.head'),
      `<p>${t('tip.order.pace', { you: sideName('player'), youN: Math.round(E.effectiveSpeed(active(visible, 'player'))), rival: sideName('rival'), rivalN: Math.round(E.effectiveSpeed(active(visible, 'rival'))) })}</p><p>${t('tip.order')}</p><p>${t('tip.disc.note')}</p>`,
    );
  $('#guard').onclick = () => run(() => match.act({ kind: 'guard' }));
  $('#kit').onclick = () => {
    if (!busy) kit();
  };
  $('#switch').onclick = () => {
    if (!busy) choose();
  };
  const special = $('#ability');
  special.onclick = (e) => {
    if (busy || end()) return;
    if (special.dataset.kind === 'tower') tower();
    else if (e.shiftKey || special.ariaDisabled === 'true') detail(E.ABILITY);
    else cast(E.ABILITY);
  };
  $('#board').onclick = (e) => {
    if (e.target.closest('#result,.hand')) return;
    if (!busy && !$('#skip').hidden && !e.target.closest('button,.stand')) scene.skip();
    if (busy) {
      scene.skip();
      return;
    }
    const stand = e.target.closest('.stand');
    if (stand) return inspect(stand.closest('.side').dataset.side);
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.inspect) inspect(b.dataset.inspect);
    if (b.dataset.slot) {
      const side = b.closest('.side').dataset.side,
        i = Number(b.dataset.slot);
      if (side === 'player' && !$('#switch').disabled && b.dataset.out !== 'true') choose(i);
      else inspect(side, i);
    }
  };
  const moves = $('#moves');
  const index = (e) => moveButton(e.target)?.dataset.i;
  const cast = (i) => run(() => match.act(hud.move(i).action), false, i);
  const useMove = (i) => {
    if (hud.move(i).m.axis) detail(i);
    else cast(i);
  };
  const cancelAim = attachAim(root, hud, useMove, () => !busy && !sheet.open && !end(), preview, scene.calm);
  for (const dock of [moves, $('.side[data-side=player] .hand'), special]) {
    if (dock !== special) dock.onclick = (e) => {
      const i = index(e);
      if (busy || i == null) return;
      if (e.target.closest('.jewel') || e.shiftKey) detail(i);
      else useMove(i);
    };
    dock.onpointerover = dock.onfocusin = (e) => {
      if (!busy && e.pointerType !== 'touch' && !sheet.open) hud.aim(dock === special ? special.dataset.i : index(e));
    };
    dock.onpointerleave = dock.onfocusout = () => hud.aim(null);
    dock.oncontextmenu = (e) => {
      e.preventDefault();
      if (e.pointerType !== 'touch' && !busy && index(e) != null && !$('.aiming')) detail(index(e));
    };
  }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || sheet.open || $('header.top [popover]:popover-open')) return;
    if (root.dataset.phase === 'boot') return;
    const k = e.key.toLowerCase();
    const opening = !busy && !$('#skip').hidden;
    if ((busy || opening) && [' ', 'escape', 'enter'].includes(k)) {
      if (opening && k !== 'escape' && e.target.closest('button,a')) return;
      e.preventDefault();
      scene.skip();
      return;
    }
    const btn = {
      n: 'sound',
      x: 'speed',
      l: 'log',
      r: 'replay',
      a: 'auto',
      ...(!busy && !end() ? { g: 'guard', s: 'switch', k: 'kit' } : {}),
    }[k];
    if (btn) {
      e.preventDefault();
      $('#' + btn).click();
    }
    if (k === 'm') setMode(config.mode === 'mat' ? 'arena' : 'mat');
    // Shift+1 reports "!" on a US layout. Use the physical number row for inspect.
    const digit = e.shiftKey && e.code.startsWith('Digit') ? e.code.slice(5) : k;
    if (!busy && !end() && digit === '5') {
      if (e.shiftKey && special.dataset.i) detail(E.ABILITY);
      else if (!special.disabled && !special.hidden) special.click();
    }
    if (!busy && !end() && /^[1-4]$/.test(digit)) {
      const b = moves.children[Number(digit) - 1];
      if (b && !b.disabled) {
        if (e.shiftKey) detail(Number(digit) - 1);
        else b.click();
      }
    }
  });
  const prints = () => root.querySelectorAll('#board img[data-print]');
  document.addEventListener('site:prints', ({ detail }) => {
    const ids = new Set(Array.from(prints(), img => img.dataset.print));
    for (const id of ids) {
      const image = new Image();
      image.src = printSource({ id }, false, detail.prints);
      detail.waits.push(image.decode());
    }
  });
  document.addEventListener('site:language', () => {
    relabel();
    document.title = config.mode === 'mat' ? root.dataset.titleMat : root.dataset.titleArena;
    for (const img of prints()) img.src = printSource({ id: img.dataset.print });
    setSpeed(speed);
    $('b', locationButton).textContent = mapTitle(config.map);
    $('#skip').innerHTML = icon('fast') + t('skip.label');
    if (visible) {
      hud.relabel(visible);
      if (!busy) {
        paint(visible);
        hud.commands(match, weight);
        if (root.dataset.phase === 'result') showResult();
      }
    }
    save();
  });
  document.addEventListener('visibilitychange', schedule);
  addEventListener('hashchange', () => location.reload());
  try {
    speed = Number(localStorage.getItem(speedKey));
  } catch {
    /* private window */
  }
  setSpeed(speed);
  setMode(config.mode);
  aspect = board.clientWidth / board.clientHeight;
  $('#skip').innerHTML = icon('fast') + t('skip.label');
  notify(initial.warning);
  connect(root.dataset.sound, $('#sound'))
    .then((s) => {
      sound = s;
      modeMusic();
    })
    .catch(() => {
      $('#sound').disabled = true;
    });
  const lastTurn = match.events.findLastIndex((e) => e.kind === 'turn');
  if (lastTurn > 0) last = { before: match.events[lastTurn - 1].state, events: match.events.slice(lastTurn) };
  const watch = match.record().log && !config.resume;
  paint(watch ? match.events[1].state : match.state);
  // Start fetching the command art while the first sprites decode. The live
  // board uses this exact snapshot, so it needs no second construction.
  hud.commands(match);
  const media = [...document.querySelectorAll('#board .print'), ...openingArt()];
  if (config.mode === 'arena') {
    const bg = new Image();
    bg.src = floor();
    media.push(bg);
  }
  const decoded = media.map((i) => i.decode());
  if (config.resume) decoded.push(document.fonts.ready);
  await Promise.race([Promise.allSettled(decoded), new Promise((r) => setTimeout(r, 1800))]);
  ready();
  if (watch) replay(match.events);
  else {
    finish(undefined, true);
    if (!config.resume && !match.record().log) scene.enter();
  }
}

boot().catch((error) => {
  ready();
  notify($('#error').dataset.unavailable);
  console.error(error);
});
