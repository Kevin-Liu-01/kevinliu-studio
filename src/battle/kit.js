import { moveLabel } from './labels.js';
import { kitArt, kitTint } from './kit-art.js';
import { kitEffect } from './engine.js';
import { cardFace } from './sprites.js';
import { esc, pct } from './hud.js';

function effectLabel(t, effect) {
  if (effect.stat) return t('engine.stat', { stat: t('stat.' + effect.stat), n: effect.gain });
  if (effect.cure) return t('engine.cure');
  if (effect.full) return t('engine.fullHp');
  if (effect.revive) return t('engine.revive', { n: effect.revive });
  return t('engine.hpUp', { n: effect.hp });
}

const piece = (id) => `<span class="kit-piece">${kitArt(id)}</span>`;

export function kitList(items, total, spent, health, t) {
  const left = total - spent;
  const pips = Array.from({ length: total }, (_, i) => `<i class="${i < left ? 'full' : ''}"></i>`).join('');
  const sections = [[], []];
  for (const { id, targets, left } of items) {
    const name = t('item.name.' + id);
    const { caption, fit } = moveLabel(name);
    const effect = kitEffect(id);
    const available = left && targets.length;
    const description = t('item.' + id);
    const label = available ? name : t(left ? 'item.notNeeded' : 'item.used', { name });
    const value = effectLabel(t, effect);
    sections[effect.stat ? 0 : 1].push(
      `<button data-item="${id}" style="--tone:${kitTint(id)}" ${available ? '' : 'disabled'} data-spent="${!left}"
        title="${esc(description)}" aria-label="${esc(label + ', ' + value)}" aria-description="${esc(description)}">
        ${piece(id)}<b style="--fit:${fit}">${esc(caption)}</b><small>${esc(value)}</small></button>`,
    );
  }
  return `<div class="kit-list">
    <div class="kit-uses"><span aria-hidden="true">${pips}</span>${esc(t('panel.kitUses', {}, left))}</div>
    ${sections.map((tiles, i) => `<section><h3>${esc(i ? health : t('tip.support'))}</h3>
      <div class="kit-grid">${tiles.join('')}</div></section>`).join('')}
  </div>`;
}

export function kitTargets(item, team, E, t) {
  const targets = item.targets.map((i) => {
    const f = team[i];
    const effect = kitEffect(item.id, f);
    const hp = t('hp.short', { hp: f.hp, max: f.maxHp });
    const status = effect.cure ? ' · ' + t('status.' + f.status) : '';
    return `<button data-target="${i}">${cardFace(f)}
      <span class="kit-member">${esc(E.fighterDef(f.id, f).title)}
        <small>${esc(hp + status)}</small>
        <span class="kit-hp" aria-hidden="true"><i style="width:${pct(f.hp / f.maxHp)}%"></i><i style="width:${pct((effect.hp || 0) / f.maxHp)}%"></i></span>
      </span><b>${esc(effectLabel(t, effect))}</b></button>`;
  });
  return `<div class="kit-targets" style="--tone:${kitTint(item.id)}">
    <div class="kit-summary">${piece(item.id)}${esc(t('item.' + item.id))}</div>
    ${targets.join('')}
    <button class="kit-back"><span aria-hidden="true">←</span>${esc(t('panel.kit'))}</button>
  </div>`;
}
