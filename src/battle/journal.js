import { damageLine, eventDetail } from './event-text.js';
import { icon } from './art.js';
import { kitArt } from './kit-art.js';
import { esc, effect } from './hud.js';
import { cardName, damageSteps, logTurns } from './engine.js';
import { movePrint } from './move-art.js';
import { printSource } from './sprites.js';

const fighter = (state, uid) => {
  const [side, slot] = uid.split(':');
  return state.sides[side].team[slot];
};
const chip = (label, tone = '') => `<span class="tag ${tone}">${esc(label)}</span>`;
const image = (url) => `<img loading="lazy" decoding="async" src="${esc(url)}" alt="">`;

export function battleJournal(events, E, t, describe) {
  const side = (s) => t(s === 'player' ? 'side.you' : 'side.rival');
  const title = (f) => E.fighterDef(f.id).title;
  const who = (state, uid) => title(fighter(state, uid));
  const hp = (change) =>
    t(change > 0 ? 'chip.hpUp' : change < 0 ? 'chip.hpDown' : 'engine.hp', { n: Math.abs(change) });
  const note = (e) => describe(e, E, t);
  const turns = logTurns(events);

  function health(e) {
    const target = fighter(e.state, e.target || e.fighter);
    const [before, after] = e.hp;
    const percent = (value) => Math.max(0, Math.min(100, (100 * value) / target.maxHp));
    const tone = after > before ? 'gain' : 'loss';
    return `<span class="change ${tone}">
      <strong>${esc(hp(after - before))}</strong>
      <span class="meter" aria-hidden="true" style="--base:${percent(Math.min(before, after))}%;--total:${percent(Math.max(before, after))}%"></span>
      <span>${before} → ${after}</span>
    </span>`;
  }

  function row(group) {
    // A stun check and a trait can precede the actual command.
    const action = group.find((e) => ['move', 'guard', 'switch', 'item', 'transform'].includes(e.kind)) || group[0];
    const { state, kind } = action;
    const uid = action.actor || action.fighter || action.from || action.to;
    const actor = fighter(state, uid);
    const hit = group.find((e) => e.kind === 'hit');
    const miss = group.some((e) => e.kind === 'miss');
    const primary = hit || group.find((e) => e.hp && e.hp[0] !== e.hp[1]);
    const target = primary?.target || primary?.fighter || (kind === 'switch' ? action.to : action.target);
    const tags = [];
    const details = [];
    const extra = [];
    let name, art;
    if (kind === 'move') {
      name = cardName(action.move.name);
      art = image(movePrint(action.card, action.move.id));
    } else if (kind === 'guard') {
      name = t('scene.guard');
      tags.push(chip('−50%'));
      art = icon('guard');
    } else if (kind === 'item') {
      name = t('item.name.' + action.item);
      if (!primary) tags.push(chip(eventDetail(action, t)));
      art = kitArt(action.item);
    } else if (kind === 'switch') {
      name = t('verb.switch');
      art = icon('switch');
    } else if (kind === 'transform') {
      name = cardName(action.name);
      tags.push(chip(t('level', { n: action.to.level })));
      art = icon('tower');
    } else if (kind === 'trait') {
      name = cardName(action.trait);
      const detail = eventDetail(action, t);
      if (detail) tags.push(chip(detail));
    } else if (action.change === 'tick') {
      name = t('status.' + action.status);
    } else name = note(action);
    if (!name) return '';

    if (hit?.crit) tags.push(chip(t('chip.critical'), 'critical'));
    if (hit?.hits > 1) {
      tags.push(chip(t('chip.hits.n', {}, hit.hits)));
      details.push(
        damageSteps(hit)
          .map((s) => hp(-s.damage))
          .join(' · '),
      );
    }
    if (miss) tags.push(chip(t('scene.miss')));
    if (hit?.ko || primary?.hp[1] === 0) tags.push(chip(t('scene.ko'), 'out'));
    if (hit?.receipt?.line) details.push(damageLine(hit.receipt.line, t));
    for (const e of group) {
      if (e === action) continue;
      if (e.kind === 'effect') {
        if (!e.hp) tags.push(chip(effect(t, { type: e.effect, amount: e.amount }), 'buff'));
        else if (e !== primary)
          extra.push(
            who(e.state, e.fighter) +
              ' · ' +
              effect(t, { type: e.effect, amount: e.amount }) +
              ' ' +
              hp(e.hp[1] - e.hp[0]),
          );
      } else if (e.kind === 'trait') {
        const line = [who(e.state, e.fighter), cardName(e.trait), eventDetail(e, t)].filter(Boolean).join(' · ');
        // Survival and prevention explain a surprising health change.
        if (e.side !== action.side) extra.push(line);
        else details.push(line);
      } else if (e.kind === 'status') {
        const line = note(e);
        if (line) extra.push(line);
      } else if (e.kind === 'ko' && e.fighter !== target) extra.push(note(e));
    }
    const recipient = target && target !== uid && (primary || miss || kind === 'item' || kind === 'switch');
    const label = `<span class="entry-art">${art || icon('spd')}</span>
      <span class="entry-info">
        <span class="byline"><b>${esc(side(action.side))}</b> ${esc(title(actor))}</span>
        <strong>${esc(name)}</strong>
        ${recipient ? `<span class="recipient">→ ${esc(who(state, target))}</span>` : ''}
        ${tags.length ? `<span class="tags">${tags.join('')}</span>` : ''}
      </span>
      ${primary ? health(primary) : ''}
      ${extra.length ? `<span class="extras">${extra.map((s) => esc(s)).join('<br>')}</span>` : ''}`;
    const attr = `class="entry" data-team="${esc(action.side)}"`;
    if (!details.length) return `<div ${attr}><div class="entry-line">${label}</div></div>`;
    return `<details ${attr}><summary class="entry-line">${label}</summary>
      <div class="breakdown">${details.map((d) => `<div>${esc(d)}</div>`).join('')}</div></details>`;
  }

  const result = events.at(-1);
  const banner =
    result?.kind === 'result'
      ? `<div class="outcome">${esc(t('log.result', { result: t(result.winner === 'player' ? 'result.victory' : result.winner === 'rival' ? 'result.defeat' : 'result.draw') }, result.turns))}</div>`
      : '';
  const lineup = events.find((e) => e.reason === 'lead')?.state;
  const leads = lineup
    ? `<section>
    <h3>${esc(t('log.lineups'))}</h3>
    <div class="lineups">${['player', 'rival']
      .map(
        (s) => `<div data-team="${s}">
      <b>${esc(side(s))}</b>
      ${lineup.sides[s].team.map((f) => `<span>${image(printSource(f))}${esc(title(f))}</span>`).join('')}
    </div>`,
      )
      .join('')}</div>
  </section>`
    : '';
  return `<div class="journal">${banner}${turns
    .map(
      ({ turn, actions }) => `<section>
    <h3>${esc(t('log.turn', { n: turn }))}</h3>
    <div class="entries">${actions.map(row).join('')}</div>
  </section>`,
    )
    .join('')}${leads}</div>`;
}

// Only mount a turn menu for longer matches. Its rows reuse the localized
// headings, including Lineups, and mark the section now at the top.
export function turnPicker(content, t) {
  const headings = [...content.querySelectorAll('.journal h3')];
  if (headings.length < 5) return;
  const picker = document.createElement('div');
  picker.className = 'turn-picker';
  picker.innerHTML = `<button type="button" class="turn-key" popovertarget="turn-menu" aria-expanded="false">${esc(t('turn.word').trim())}</button>
    <div class="turn-menu" id="turn-menu" popover>${headings.map((h) => `<button type="button">${esc(h.textContent)}</button>`).join('')}</div>`;
  const [key, menu] = picker.children;
  const rows = [...menu.children];
  menu.onbeforetoggle = (e) => {
    const open = e.newState === 'open';
    key.setAttribute('aria-expanded', open);
    if (!open) return;
    const top = content.getBoundingClientRect().top + 48;
    const now = headings.findLastIndex((h) => h.parentElement.getBoundingClientRect().top < top);
    for (const row of rows) row.removeAttribute('aria-current');
    rows[Math.max(0, now)].setAttribute('aria-current', 'true');
    const at = key.getBoundingClientRect();
    menu.style.right = document.documentElement.clientWidth - at.right + 'px';
    menu.style.top = at.bottom + 6 + 'px';
    menu.style.maxHeight = innerHeight - at.bottom - 18 + 'px';
  };
  menu.ontoggle = (e) => {
    if (e.newState === 'open') menu.querySelector('[aria-current]').focus();
  };
  menu.onkeydown = (e) => {
    const i = rows.indexOf(document.activeElement);
    const to = { ArrowDown: Math.min(rows.length - 1, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: rows.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    rows[to].focus();
  };
  menu.onclick = (e) => {
    const i = rows.indexOf(e.target.closest('button'));
    if (i < 0) return;
    menu.hidePopover();
    const section = headings[i].parentElement;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  };
  return picker;
}
