// Your commands. One small panel of a fixed size: your three cards down its side, the card's ability and four moves, and the other
// commands under them. What is aimed at is explained over the panel's top edge, on nothing else. Nothing in it changes size or place while you look around: the kit, the towers and
// a move's weight open in the moves' own box, and choosing another of your cards shows that card's moves there, with the switch under
// them. A move is a key in its discipline's colour, with its own icon (glyphs.js) and a still of its effect.
import { play } from './clock.js';
import { disc } from './palette.js';
import * as N from './words.js';
import { glyph } from './glyphs.js';
import { $, el, esc, ic, mark, chips, pic, band, pct, btn, deck, aim, hush, small, fingers } from './hud.js';
const { t } = N;

/** What the panel shows: whose moves, and what lies in the moves' box. @type {{ slot: number, show: string, item: string }} */
let view = { slot: -1, show: 'moves', item: '' };
// set while the panel is drawn again in another language: nothing slides in and the focus stays where it was
let quietly = false;
/** @type {any} */ let o = null, parts = /** @type {Record<string, any>} */ ({});
// a keyboard starts on the first key; a finger needs no focus, and one would open that move's note unasked
const first = (/** @type {any} */ e) => { if (!quietly && !fingers.matches) e?.focus({ preventScroll: true }); };
const slide = () => quietly || play(deck, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 200, { fill: 'none' });
function open(/** @type {string} */ mode) { deck.innerHTML = ''; deck.inert = false; deck.hidden = false; deck.dataset.mode = mode; hush(); }
export function away() { deck.inert = true; deck.dataset.mode = 'away'; aim(null); }
/** Draw what the panel holds again, in another language, on the view it had. */
export function again(/** @type {() => any} */ draw) { quietly = true; try { draw(); } finally { quietly = false; } }

const can = (/** @type {(a: any) => boolean} */ f) => o.legal.some(f);
const seen = () => o.team.find((/** @type {any} */ c) => c.slot === view.slot) ?? o.team[0];
const stock = () => o.kit.filter((/** @type {any} */ k) => k.left > 0 && k.targets.length);

/** What a move does beside its damage, in a few words; what it does to the other card is marked as the rival's. */
const extras = (/** @type {any} */ m) => [m.effect && `${N.status(m.effect.type)}${m.effect.chance < 1 ? ` ${Math.round(100 * m.effect.chance)}%` : ''}`, ...(m.also ?? []).map((/** @type {{ type: string, amount: number }} */ { type, amount }) => {
  if (/^(atk|def|spd)Up$/.test(type)) return `${N.stat(type.slice(0, 3))} +${amount}`;
  if (/^(atk|def|spd)Down$/.test(type)) return `${t('rival')}: ${N.stat(type.slice(0, 3))} −${amount}`;
  if (type === 'wipe') return `${t('rival')}: ${N.battle('ability.wipe', {})}`;
  if (type === 'cure') return N.battle('engine.cure', {});
  if (type === 'team' || type === 'refill') return N.battle(type === 'team' ? 'ability.bench' : 'ability.refill', { n: amount });
  return N.battle(`short.${type}`, { n: type === 'barrier' ? Math.round(100 * amount) : amount });
})].filter(Boolean);

// ---------------------------------------------------------------- the line that explains
const em = (/** @type {any} */ words, tone = '') => `<em class="${tone}">${esc(words)}</em>`;
/** Its icon, its name with what matters beside it, and up to two lines of words, always in the same room. */
function detail(/** @type {{ icon: string, name: string, tags?: string[], text: string, hue?: string, raw?: boolean }} */ { icon, name, tags = [], text, hue = '', raw = false }) {
  const d = parts.dt; d.style.setProperty('--d', hue || '#dfe5ee');
  d.innerHTML = `<span class="dt-i">${icon}</span><p class="dt-h"><b>${esc(name)}</b><span class="nt">${tags.join('')}</span></p><p class="dt-x">${raw ? text : esc(text)}</p>`;
}
const paceTag = (/** @type {any} */ c) => (c.pace > 0 ? em(t('faster'), 'up') : c.pace < 0 ? em(t('slower')) : em(t('same')));
/** What it says while nothing is aimed at: the card and its trait. */
function resting() {
  aim(null); const c = seen(), trait = `<b>${esc(N.name(c.trait.name))}</b> ${esc(N.rule(c.id, c.trait.rule))}`, face = `<span class="cf" style="background-image:url(${c.card})"></span>`;
  if (view.show === 'kit') { const it = stock().find((/** @type {any} */ x) => x.id === view.item); return detail({ icon: ic('kit'), name: it ? t('whom', { item: N.itemName(it.id, it.name) }) : N.verb('kit'), tags: [em(`${o.kitLeft}/${o.kitAll}`)], text: it ? N.item(it.id, it.short) : t('kitNote') }); }
  if (view.show === 'tower') return detail({ icon: ic('tower'), name: N.battle('tower.panel', {}), tags: [em(c.tower.name)], text: N.battle('tower.left', { all: 3 }, c.tower.left) });
  const mine = c.active && !o.must;
  return detail({ icon: face, name: o.must && c.active ? t('next') : mine ? t('what', { card: c.title }) : c.title, tags: c.active && o.must ? [] : [paceTag(c)], text: `${mine || o.must || c.hp <= 0 ? '' : `${esc(t('switchNote'))} `}${trait}`, hue: c.energy, raw: true });
}

/** Aim at a key: the line explains it, and nothing else moves. A finger held on it reads it, and lifting then plays nothing. */
function aims(/** @type {any} */ b, /** @type {() => void} */ on, /** @type {(() => void) | null} */ go) {
  let hold = 0, held = false; const dt = parts.dt, off = () => { resting(); delete dt.dataset.up; }, drop = () => { clearTimeout(hold); if (held) off(); };
  b.onpointerdown = (/** @type {any} */ ev) => { held = false; if (ev.pointerType === 'mouse') return; hold = setTimeout(() => { held = true; on(); dt.dataset.up = ''; try { localStorage.setItem(HELD, '1'); } catch { /* private mode */ } }, 300); };
  b.onpointerup = b.onpointercancel = drop; b.oncontextmenu = (/** @type {any} */ ev) => ev.preventDefault();
  b.onclick = () => { if (held) { held = false; return; } if (go) go(); else { on(); dt.dataset.up = ''; } };
  b.onpointerenter = (/** @type {any} */ ev) => { if (ev.pointerType === 'mouse') { on(); dt.dataset.up = ''; } }; b.onpointerleave = () => { drop(); off(); };
  b.onfocus = () => { if (b.matches(':focus-visible')) { on(); dt.dataset.up = ''; } }; b.onblur = off;
}

// ---------------------------------------------------------------- your three cards
function rail() {
  const r = parts.rail; r.innerHTML = '';
  const item = view.show === 'kit' && stock().find((/** @type {any} */ x) => x.id === view.item);
  for (const c of o.team) {
    const down = c.hp <= 0, to = item ? item.targets.includes(c.slot) : true;
    const b = btn('tb', `<span class="cf" style="background-image:url(${c.card})"></span><span class="tb-n">${esc(c.title)}</span><span class="tb-h"><i style="width:${pct(c.hp, c.maxHp)}" data-b="${band(c.hp / c.maxHp)}"></i></span><span class="tb-d">${chips(c.disciplines)}</span>${c.active ? `<span class="tb-o">${ic('play')}</span>` : c.best > 1 && !down ? `<span class="tb-s">${esc(t('strong'))}</span>` : ''}`,
      () => { if (item) { if (to) o.pick({ kind: 'item', item: item.id, target: c.slot }); return; } if (view.slot === c.slot && view.show === 'moves' && !c.active && c.can) { o.pick(o.must ? c.slot : { kind: 'switch', to: c.slot }); return; } view = { slot: c.slot, show: 'moves', item: '' }; draw(); },
      { label: t('health', { card: c.title, n: c.hp, max: c.maxHp }) });
    b.style.setProperty('--c', c.energy); b.setAttribute('aria-pressed', String(item ? false : c.slot === view.slot)); if (down) b.dataset.down = ''; if (item) { b.disabled = !to; if (to) b.dataset.aim = ''; } r.append(b);
  }
}

// ---------------------------------------------------------------- the moves' box
/** What lies behind a card's ability: foil round the edge, rays, and the card's own cutout, which stands out of the top. */
const foil = (/** @type {string} */ src) => `<span class="ab-r"></span><span class="ab-g"></span><span class="ab-a" style="background-image:url(${src})"></span>`;
function moves() {
  const c = seen(), box = parts.box, usable = c.active && !o.must; box.dataset.show = 'moves';
  const lay = (/** @type {any} */ m, /** @type {number} */ i, own = '') => {
    const ready = !own || own === 'ready', extra = extras(m), k = disc(m.discipline), e = m.e, x = m.power ? o.matchup(m.discipline, o.foe.disciplines) : 1, ko = e && e.damage >= o.foe.hp, share = e ? Math.min(100, Math.round((100 * e.damage) / o.foe.max)) : 0, sure = e?.accuracy ?? m.accuracy;
    const on = usable && ready && can((a) => a.kind === 'move' && a.index === i), power = `${e?.power || m.power}${m.hits ? `×${m.hits.max}` : ''}`;
    const doing = m.power ? `<b>${power}</b> <i class="mv-w">${esc(t('power'))}</i>${sure < 1 ? ` <span>${Math.round(sure * 100)}%</span>` : ''}` : esc(extra[0] ?? t('support'));
    const tag = !ready ? '' : ko ? em(t('ko'), 'hi ko') : x > 1 ? em(t('strong'), 'hi') : x < 1 ? em(t('weak')) : '';
    const b = btn(own ? `mv ab ${own}` : 'mv', `${own ? foil(c.art) : pic(c.id, m.id)}<span class="mv-i">${glyph(c.id, m.id)}</span><span class="mv-n">${N.fitted(m.name)}</span><span class="mv-s">${ready ? `<span class="mv-d" title="${esc(N.discipline(m.discipline))}">${mark(m.discipline)}</span>${doing}` : esc(N.battle(`ability.${own}`, {}))}</span>${own ? '' : `<span class="mv-u${m.pp <= 2 ? ' low' : ''}" title="${esc(t('uses'))}">${m.pp}<small>/${m.of ?? m.pp}</small></span>`}${tag}`, null, { key: usable ? (own ? '5' : String(i + 1)) : '' });
    b.style.setProperty('--d', k.hue); b.style.setProperty('--dl', k.light); b.style.setProperty('--dd', k.deep); b.style.setProperty('--c', c.energy);
    if (!on) b.setAttribute('aria-disabled', 'true'); if (usable && !on && !own) b.dataset.spent = '';
    if (own) b.setAttribute('aria-label', [N.battle('ability.name', {}), ready ? '' : N.battle(`ability.${own}`, {}), N.name(m.name), ...extra].filter(Boolean).join(', '));
    aims(b, () => { if (usable) aim(e?.damage); detail({ icon: glyph(c.id, m.id), name: N.name(m.name), hue: k.hue, tags: [share ? em(t('takes', { n: share }), ko ? 'up' : '') : '', m.priority > 0 ? em(t('first'), 'up') : '', ...extra.map((/** @type {string} */ w) => em(w))], text: N.feature(c.id, m.name, m.feature ?? '') }); },
      on ? (m.axis ? () => { view = { ...view, show: 'axis', item: String(i) }; draw(); } : () => o.pick({ kind: 'move', index: i })) : null);
    box.append(b);
  };
  if (c.tower) tower(c, usable); else if (c.ability) lay(c.ability, c.ability.index, c.ability.state); else box.dataset.show = 'four';
  c.moves.forEach((/** @type {any} */ m) => lay(m, m.index));
  if (usable && !c.moves.some((/** @type {any} */ m) => can((a) => a.kind === 'move' && a.index === m.index)) && can((a) => a.kind === 'move')) { const b = btn('mv plain', `<span class="mv-n">${esc(t('push'))}</span><span class="mv-s">${esc(t('spent'))}</span>`, () => o.pick(o.legal.find((/** @type {any} */ a) => a.kind === 'move')), { key: '1' }); for (const old of box.querySelectorAll('.mv:not(.ab)')) old.remove(); box.append(b); }
}
/** Princeton TD has towers where the others have an ability: what stands, and the way to build and upgrade. */
function tower(/** @type {any} */ c, /** @type {boolean} */ usable) {
  const w = c.tower, on = usable && w.list.length > 0;
  const b = btn(`mv ab tw-k ${on ? 'ready' : 'charging'}`, `${foil(w.art)}<span class="mv-i">${ic('tower')}</span><span class="mv-n">${esc(w.name)}</span><span class="mv-s">${esc(w.level)} · ${esc(N.battle('tower.left', { all: 3 }, w.left))}</span>`, null, { key: usable ? '5' : '' });
  b.style.setProperty('--c', w.accent); b.style.setProperty('--d', w.accent); if (!on) b.setAttribute('aria-disabled', 'true');
  aims(b, () => detail({ icon: ic('tower'), name: w.name, hue: w.accent, tags: [em(w.level)], text: `${N.name(w.role)}. ${N.battle('tower.left', { all: 3 }, w.left)}` }), on ? () => { view = { ...view, show: 'tower' }; draw(); } : null); parts.box.append(b);
}
function towers() {
  const box = parts.box; box.dataset.show = 'tower';
  seen().tower.list.forEach((/** @type {any} */ w, /** @type {number} */ i) => {
    const b = btn(`tw${w.up ? ' up' : ''}`, `<img alt="" src="${w.art}"><b>${esc(w.name)}</b><span>${esc(w.up ? `${N.battle('verb.upgrade', {})} · ${w.level}` : w.level)}</span><small>${w.power}${w.hits > 1 ? `×${w.hits}` : ''}</small>`, null, { key: String(i + 1), label: `${N.battle(w.up ? 'verb.upgrade' : 'verb.build', {})}, ${w.name}, ${w.level}` });
    b.style.setProperty('--c', w.accent);
    aims(b, () => { aim(w.damage); detail({ icon: `<img alt="" src="${w.art}">`, name: w.name, hue: w.accent, tags: [w.share ? em(t('takes', { n: w.share })) : '', em(w.level)], text: `${N.name(w.move)}: ${N.feature('princeton-td', w.move, w.feature)}` }); }, () => o.pick(w.act)); box.append(b);
  });
}
function kit() {
  const box = parts.box; box.dataset.show = 'kit';
  stock().forEach((/** @type {any} */ it, /** @type {number} */ i) => { const b = btn('it', `<b>${esc(N.itemName(it.id, it.name))}</b><span>${esc(N.item(it.id, it.short))}</span>`, () => { if (it.targets.length === 1) { o.pick({ kind: 'item', item: it.id, target: it.targets[0] }); return; } view = { ...view, item: it.id }; draw(); }, { key: String(i + 1) }); b.setAttribute('aria-pressed', String(it.id === view.item)); box.append(b); });
}
/** A move whose weight you set (Katagami): heavier hits harder and misses more. */
function axis() {
  const c = seen(), box = parts.box, m = c.moves[Number(view.item)], { min, max, step } = m.axis, k = disc(m.discipline); box.dataset.show = 'axis';
  const w = el('div', 'ax', `<span class="ax-a" aria-hidden="true">a</span><label class="ax-r"><span>${esc(N.name(m.name))} <output></output></span><input type="range" class="slider" min="${min}" max="${max}" step="${step ?? 100}" value="${o.weight}"></label><p class="ax-n"></p>`); w.style.setProperty('--d', k.hue); w.style.setProperty('--dl', k.light);
  const set = () => {
    const n = o.weigh(m, o.weight); $('output', w).textContent = String(o.weight); $('.ax-a', w).style.fontWeight = String(o.weight); w.style.setProperty('--at', String((o.weight - min) / (max - min))); aim(n.damage);
    const share = Math.min(100, Math.round((100 * n.damage) / o.foe.max)); $('.ax-n', w).innerHTML = `<b>${n.power}</b> ${esc(t('power'))} <b>${Math.round(n.accuracy * 100)}%</b>${share ? em(t('takes', { n: share }), 'hi') : ''}`;
  };
  const input = $('input', w); input.oninput = () => { o.weight = Number(input.value); o.keep(o.weight); set(); }; box.append(w); set(); detail({ icon: glyph(c.id, m.id), name: N.name(m.name), hue: k.hue, text: N.feature(c.id, m.name, m.feature ?? '') }); first(input);
}

// ---------------------------------------------------------------- the commands under it
function acts() {
  const row = parts.acts, c = seen(), home = o.team.find((/** @type {any} */ x) => x.active); row.innerHTML = '';
  const back = () => { const from = view.show; view = view.item && from === 'kit' ? { ...view, item: '' } : { slot: from === 'moves' ? home.slot : view.slot, show: 'moves', item: '' }; draw(); };
  if (view.show !== 'moves' || (!c.active && !o.must)) row.append(btn('ac', esc(t('goBack')), back, { key: 'Escape' }));
  if (view.show === 'axis') { const i = Number(view.item); row.append(btn('ac main', `${glyph(c.id, c.moves[i].id)}<span>${esc(N.name(c.moves[i].name))}</span>`, () => o.pick({ kind: 'move', index: i, wght: o.weight }), { key: 'Enter' })); return; }
  if (view.show !== 'moves') return;
  if (!c.active || o.must) { row.append(btn('ac main', `${ic('swap')}<span>${esc(N.verb('switch'))} · ${esc(c.title)}</span>`, () => o.pick(o.must ? c.slot : { kind: 'switch', to: c.slot }), { key: 's', off: !c.can })); return; }
  const next = o.team.find((/** @type {any} */ x) => !x.active && x.hp > 0);
  row.append(
    btn('ac', `${ic('swap')}<span>${esc(N.verb('switch'))}</span>`, () => { view = { slot: next.slot, show: 'moves', item: '' }; draw(); }, { key: 's', off: !next || !can((a) => a.kind === 'switch') }),
    btn('ac', `${ic('guard')}<span>${esc(N.verb('guard'))}</span>`, () => o.pick({ kind: 'guard' }), { key: 'g', off: !can((a) => a.kind === 'guard') }),
    btn('ac', `${ic('kit')}<span>${esc(N.verb('kit'))} <small>${o.kitLeft}</small></span>`, () => { view = { slot: home.slot, show: 'kit', item: '' }; draw(); }, { key: 'k', off: !stock().length }),
    btn('ac', `${ic('auto')}<span>${esc(N.verb('auto'))}</span>`, o.auto, { key: 'a' }),
  );
}

function draw() { parts.box.innerHTML = ''; delete parts.dt.dataset.up; parts.dt.toggleAttribute('data-keep', view.show !== 'moves' || o.must || !seen().active); rail(); acts(); resting(); if (view.show === 'kit') kit(); else if (view.show === 'tower') towers(); else if (view.show === 'axis') axis(); else moves(); if (view.show !== 'axis') first($(o.must ? '.acts .main' : ':is(.mv:not([aria-disabled=true], .ab), .tw, .it)', o.must ? deck : parts.box)); }
const HELD = 'kevin-liu-studio:duel-held'; let hinted = false;
/** Ask for a command, or for who goes in after a knock-out (`must`), and hand back the engine's action. */
export function ask(/** @type {any} */ given) {
  o = given; open('moves'); const home = o.team.find((/** @type {any} */ c) => c.active), next = o.team.filter((/** @type {any} */ c) => c.hp > 0).sort((/** @type {any} */ a, /** @type {any} */ b) => b.best - a.best)[0];
  if (!quietly) view = { slot: (o.must ? next : home).slot, show: 'moves', item: '' };
  parts = { rail: el('div', 'rail'), dt: el('div', 'dt'), box: el('div', 'box'), acts: el('div', 'acts') }; parts.rail.setAttribute('role', 'group'); parts.rail.setAttribute('aria-label', t('yours'));
  deck.append(parts.rail, parts.dt, parts.box, parts.acts); draw(); slide();
  // said once, until a key has been held
  let told = true; try { told = Boolean(localStorage.getItem(HELD)); } catch { /* private mode */ }
  if (!told && !hinted && small.matches && fingers.matches) { hinted = true; const d = parts.dt; detail({ icon: ic('info'), name: t('hold'), text: '' }); d.dataset.up = 'hint'; setTimeout(() => { if (d.dataset.up === 'hint') { delete d.dataset.up; resting(); } }, 3600); }
}

/** The end: who won, what each card did, and what next. */
export function result(/** @type {any} */ { won, turns, line, streak, cards, again: next, rematch, watch, team, share }) {
  open('end'); const most = Math.max(1, ...cards.map((/** @type {any} */ c) => c.dealt));
  const h = el('div', 'fin', `<p class="res">${t(won ? 'win' : 'lose')}</p><p class="sub">${esc(line)} · ${t('turns', { n: turns })}${streak > 1 ? ` · ${t('streak', { n: streak })}` : ''}</p>
    <div class="tally">${['player', 'rival'].map((side) => `<ul aria-label="${t(side === 'player' ? 'yours' : 'theirs')}">${cards.filter((/** @type {any} */ c) => c.side === side).map((/** @type {any} */ c) => `<li class="${c.down ? 'out' : ''}"><span class="cf" style="background-image:url(${c.card})"></span><span><b>${esc(c.title)}</b><span class="ta" style="--w:${(c.dealt / most) * 100}%"></span><small>${t('dealt', { n: c.dealt })}${c.kos ? ` · ${t('kos', { n: c.kos })}` : ''}</small></span></li>`).join('')}</ul>`).join('')}</div>`);
  const r = el('p', 'btns'), a = btn('go', t('again'), next, { key: 'Enter' }), s2 = btn('ac', t('share'), async () => { s2.textContent = (await share()) ? t('copied') : t('copyFailed'); });
  r.append(a, btn('ac', `${ic('swap')}${t('rematch')}`, rematch, { key: 'm' }), btn('ac', `${ic('replay')}${t('watch')}`, watch, { key: 'r' }), btn('ac', `${ic('pack')}${t('team')}`, team, { key: 't' }), s2); h.append(r); deck.append(h); slide(); if (!quietly) a.focus({ preventScroll: true });
}
