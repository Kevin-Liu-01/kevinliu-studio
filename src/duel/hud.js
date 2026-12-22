// What stands over the field: two health plates, the line that says what happens, the callouts and numbers, the command
// deck, the title card and the log. The field fills the page; these float on it in the site's own white panels. A move
// is a key in its discipline's colour with a still of its effect behind it, and aiming one shows on the rival's bar what it
// should take. Three sheets open over it all: a card's record, what beats what, and picking a team.
import { play, wait } from './clock.js';
import { DISC, RING, disc, STATUS, STAT } from './palette.js';

/** @returns {any} */
const $ = (/** @type {string} */ s, /** @type {any} */ e = document) => e.querySelector(s);
// a keyboard starts on the first key; a finger needs no focus, and one would open that move's note unasked
const first = (/** @type {any} */ e) => { if (!matchMedia('(pointer: coarse)').matches) e?.focus({ preventScroll: true }); };
const el = (/** @type {string} */ tag, cls = '', html = '') => { const e = /** @type {any} */ (document.createElement(tag)); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = (/** @type {any} */ s) => String(s).replace(/[&<>"]/g, (c) => /** @type {any} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ic = (/** @type {string} */ n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const mark = (/** @type {string} */ d) => ic(d in DISC ? d.toLowerCase() : 'infra');
const chips = (/** @type {string[]} */ l, words = false) => l.map((d) => `<i style="--d:${disc(d).hue}" title="${esc(d)}">${mark(d)}${words ? esc(d) : ''}</i>`).join('');
// a still of every move's effect (scripts/duel/previews.mjs), fetched when its button is
const STILLS = /** @type {Record<string, string>} */ (import.meta.glob('./previews/*.webp', { query: '?url', import: 'default', eager: true }));
export const still = (/** @type {string} */ id, /** @type {string} */ move) => STILLS[`./previews/${id}.${move}.webp`] ?? '';
const pic = (/** @type {string} */ id, /** @type {string} */ move) => { const u = still(id, move); return u ? `<span class="mv-p" style="background-image:url(${u})"></span>` : ''; };
const band = (/** @type {number} */ p) => (p > 0.5 ? 'hi' : p > 0.2 ? 'mid' : 'lo');
const pct = (/** @type {number} */ a, /** @type {number} */ b) => `${Math.max(0, Math.min(100, (100 * a) / b))}%`;
const say = $('.say'), callout = $('.callout'), pops = $('.pops'), deck = $('.deck'), logList = $('.log ol'), title = $('.title');

// ---------------------------------------------------------------- the plates
const bars = /** @type {Record<string, { hp: number, max: number }>} */ ({});
const word = (/** @type {string} */ side, /** @type {number} */ v, /** @type {number} */ max) => (side === 'player' ? `${Math.round(v)}<small>/${max}</small>` : `${Math.ceil((100 * v) / max)}<small>%</small>`);
export function plate(side, { title: name, disciplines, hp, maxHp, status, stages, team }) {
  const p = $(`.plate.${side}`), first = p.hidden; p.hidden = false;
  const st = status ? `<b class="st" style="--s:${STATUS[status]?.hue ?? '#fff'}">${esc(STATUS[status]?.name ?? status)}</b>` : '';
  const up = Object.entries(stages ?? {}).filter(([, n]) => n).map(([k, n]) => `<b class="sg ${n > 0 ? 'up' : 'dn'}">${esc(STAT[k] ?? k)} ${n > 0 ? '+' : '−'}${Math.abs(n)}</b>`).join('');
  const face = team.find((/** @type {any} */ t) => t.active)?.card ?? '';
  p.innerHTML = `<span class="cf pface" style="background-image:url(${face})"></span><span class="ph"><span class="pnm">${esc(name)}</span><span class="hpn">${word(side, hp, maxHp)}</span></span>
    <span class="bar"><i class="ghost"></i><i class="fill"></i><i class="aim"></i></span>
    <span class="pf"><span class="ds">${chips(disciplines)}</span><span class="team">${team.map((t) => `<i class="${t.hp <= 0 ? 'out' : t.active ? 'on' : ''}"></i>`).join('')}</span>${st}${up}<span class="inf">${ic('info')}</span></span>`;
  p.setAttribute('aria-label', `${side === 'rival' ? 'Rival ' : ''}${name}, ${side === 'player' ? `${hp} of ${maxHp}` : `${Math.ceil((100 * hp) / maxHp)} percent`} health${status ? `, ${STATUS[status]?.name ?? status}` : ''}. Details`);
  bars[side] = { hp, max: maxHp }; set(side, hp, hp);
  if (first) play(p, [{ opacity: 0, transform: `translateY(${side === 'player' ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], 320, { fill: 'none' });
}
function set(side, hp, ghost) { const p = $(`.plate.${side}`), { max } = bars[side] ?? { max: 1 }, f = $('.fill', p); f.style.width = pct(hp, max); f.dataset.b = band(hp / max); $('.ghost', p).style.width = pct(ghost, max); $('.hpn', p).innerHTML = word(side, hp, max); if (bars[side]) bars[side].hp = hp; }
/** Drain or fill a side's health: the bar goes at once, the ghost and the number follow. */
export async function health(side, a, b, max, ms = 460) {
  const p = $(`.plate.${side}`); if (!p || p.hidden) return; aim(null); bars[side] = { hp: b, max };
  const f = $('.fill', p), g = $('.ghost', p), n = $('.hpn', p), down = b < a; g.classList.toggle('gain', !down); g.style.width = pct(Math.max(a, b), max); f.style.width = pct(down ? b : a, max); f.dataset.b = band(b / max);
  if (down) play(p, [{ transform: 'none' }, { transform: 'translate(-7px,3px)' }, { transform: 'translate(6px,-2px)' }, { transform: 'translate(-3px,1px)' }, { transform: 'none' }], 260, { fill: 'none' });
  const steps = Math.max(1, Math.round(ms / 32)); await wait(down ? 140 : 0);
  for (let i = 1; i <= steps; i++) { const k = 1 - (1 - i / steps) ** 2, v = a + (b - a) * k; n.innerHTML = word(side, v, max); (down ? g : f).style.width = pct(v, max); await wait(32); }
  set(side, b, b); g.classList.remove('gain');
}
/** Show on the rival's bar what an aimed move should take. */
export function aim(dmg) { const p = $('.plate.rival'), a = $('.aim', p), b = bars.rival; if (!a || !b) return; if (!dmg) { a.style.opacity = '0'; return; } const lo = Math.max(0, b.hp - dmg); a.style.left = pct(lo, b.max); a.style.width = pct(b.hp - lo, b.max); a.style.opacity = '1'; }
export function plates(on) { for (const p of document.querySelectorAll('.plate')) /** @type {any} */ (p).hidden = !on; }

// ---------------------------------------------------------------- the line, callouts, numbers, the title card
/** Say what happens. Resolves once it has been up long enough to read; nothing has to wait for it. */
export function caption(text, { hold = 0.5 } = {}) { say.innerHTML = text; say.dataset.on = ''; play(say, [{ opacity: 0.3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 140, { fill: 'none' }); return wait(180 + hold * 1000); }
export function hush() { delete say.dataset.on; }
export function shout(text, tone = '', color = '') {
  const c = el('p', `co ${tone}`, esc(text)); if (color) c.style.setProperty('--c', color); callout.append(c);
  play(c, [{ opacity: 0, transform: 'scale(2.1) rotate(-3deg)' }, { opacity: 1, transform: 'scale(.94) rotate(-3deg)', offset: 0.12 }, { opacity: 1, transform: 'scale(1) rotate(-3deg)', offset: 0.2 }, { opacity: 1, transform: 'scale(1.02) rotate(-3deg)', offset: 0.76 }, { opacity: 0, transform: 'translateY(-18px) scale(1) rotate(-3deg)' }], 900).then(() => c.remove());
}
export function pop(at, text, tone = '') {
  const n = el('p', `num ${tone}`, esc(text)), x = (Math.random() - 0.5) * 46; n.style.left = `${at.x + x}px`; n.style.top = `${at.y}px`; pops.append(n);
  play(n, [{ opacity: 0, transform: 'translate(-50%,-20%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-96%) scale(1.28)', offset: 0.13 }, { opacity: 1, transform: 'translate(-50%,-82%) scale(1)', offset: 0.24 }, { opacity: 1, transform: 'translate(-50%,-92%) scale(1)', offset: 0.72 }, { opacity: 0, transform: 'translate(-50%,-150%) scale(.92)' }], 1000, { easing: 'linear' }).then(() => n.remove());
}
/** Before a battle: the two trainers, their teams, and where they meet. Returns how to put it away. */
export function card({ place, player, rival }) {
  const half = (/** @type {string} */ side, /** @type {any} */ o) => `<div class="hf ${side}" style="--t:${o.who.accent}"><i class="art" style="background-image:url(/battle/media/trainers/${o.who.id}.png)"></i><div class="hwd"><b>${esc(o.who.name)}</b><span>${esc(o.who.title)}</span><span class="hc">${o.team.map((/** @type {any} */ c) => (c ? `<span class="cf" style="background-image:url(${c})"></span>` : '<i></i>')).join('')}</span></div></div>`;
  title.innerHTML = `${half('rival', rival)}${half('player', player)}<p class="pl">${esc(place)}</p>`; title.hidden = false;
  for (const [s, x] of /** @type {[string, number][]} */ ([['player', -60], ['rival', 60]])) play($(`.hf.${s}`, title), [{ transform: `translateX(${x}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 380, { fill: 'none' });
  play($('.pl', title), [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 0, transform: 'scale(1.5)', offset: 0.4 }, { opacity: 1, transform: 'none' }], 520, { fill: 'none' });
  return () => { for (const [s, x] of /** @type {[string, number][]} */ ([['player', -110], ['rival', 110]])) play($(`.hf.${s}`, title), [{ transform: 'none' }, { transform: `translateX(${x}%)` }], 260, { easing: 'cubic-bezier(.6,0,1,1)' }); play($('.pl', title), [{ opacity: 1 }, { opacity: 0 }], 200); wait(270).then(() => { title.hidden = true; }); };
}
/** A trainer speaks. `at()` gives the top of the head in pixels, followed while it is up. */
const says = /** @type {Record<string, any>} */ ({});
export function bubble(side, { name, accent, text, at, ms = 1900 }) {
  const b = $(`.bub.${side}`), me = (says[side] = { at }); b.innerHTML = `<b style="--t:${accent}">${esc(name)}</b>${esc(text)}`; b.dataset.on = ''; follow();
  play(b, [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], 180, { fill: 'none' });
  wait(ms).then(() => { if (says[side] !== me) return; delete b.dataset.on; delete says[side]; });
}
/** Keep every bubble over its speaker, inside the field and off the rival's plate; one whose speaker is out of the picture is put away. The page calls it on each frame. */
export function follow() {
  for (const [side, s] of Object.entries(says)) {
    const b = $(`.bub.${side}`), p = s.at(), w = b.offsetWidth, h = b.offsetHeight, W = b.offsetParent?.clientWidth ?? innerWidth, x = Math.min(W - w - 12, Math.max(12, p.x - w * (side === 'rival' ? 0.8 : 0.2))); let y = Math.max(70, p.y - h - 14);
    const q = $('.plate.rival'), l = q.offsetLeft, t = q.offsetTop, low = t + q.offsetHeight; if (x < l + q.offsetWidth && x + w > l && y < low && y + h > t) y = low + 12;
    b.style.opacity = p.x < -20 || p.x > W + 20 ? '0' : ''; b.style.transform = `translate(${x}px, ${y}px)`; b.style.setProperty('--tip', `${Math.min(w - 26, Math.max(26, p.x - x))}px`);
  }
}
export function quiet() { for (const s of Object.keys(says)) { delete says[s]; delete $(`.bub.${s}`).dataset.on; } }
/** The eight trainers, to choose yours from. */
export function trainers(list, mine, pick) {
  const p = $('.pick'); p.innerHTML = ''; for (const r of list) { const b = btn('tr', `<i class="art" style="background-image:url(/battle/media/trainers/${r.id}.png)"></i><b>${esc(r.name)}</b><span>${esc(r.title)}</span>`, () => pick(r.id)); b.style.setProperty('--t', r.accent); b.setAttribute('aria-pressed', String(r.id === mine)); p.append(b); }
}
export function me(r) { const b = $('.tools .who'); b.innerHTML = `<i class="art" style="background-image:url(/battle/media/trainers/${r.id}.png)"></i>`; b.style.setProperty('--t', r.accent); b.setAttribute('aria-label', `Your trainer: ${r.name}. Change`); }
export function log(html, kind = '') { logList.append(el('li', kind, html)); logList.parentElement.scrollTop = logList.parentElement.scrollHeight; }
export function clearLog() { logList.innerHTML = ''; }

// ---------------------------------------------------------------- the deck
const slide = () => play(deck, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], 200, { fill: 'none' });
function open(mode) { deck.innerHTML = ''; deck.inert = false; deck.hidden = false; deck.dataset.mode = mode; hush(); }
export function away() { deck.inert = true; deck.dataset.mode = 'away'; aim(null); }
const btn = (cls, html, on, { key = '', off = false, label = '' } = {}) => { const b = el('button', cls, html); b.type = 'button'; b.disabled = off; if (key) b.dataset.key = key; if (label) b.setAttribute('aria-label', label); b.onclick = on; return b; };
const cardKey = (f, on, { off = false, key = '', foeDisc = /** @type {string[]} */ ([]), matchup = /** @type {any} */ (null) } = {}) => { const best = matchup ? Math.max(...f.disciplines.map((/** @type {string} */ d) => matchup(d, foeDisc))) : 1; return btn('pk', `<span class="cf" style="background-image:url(${f.card})"></span><span class="pk-n">${esc(f.title)}</span><span class="pk-d">${f.disciplines.map((d) => `<i style="--d:${disc(d).hue}">${mark(d)}</i>`).join('')}${best > 1 ? '<em>Strong here</em>' : ''}</span><span class="pk-b"><i style="width:${pct(f.hp, f.maxHp)}" data-b="${band(f.hp / f.maxHp)}"></i></span>`, on, { off, key, label: `${f.title}, ${f.hp} of ${f.maxHp} health` }); };

/** Ask for a command and hand back the engine's action. */
export function ask(o) {
  const { moves, foeDisc, matchup, legal, kit, kitLeft, bench, pick, auto, expect, foeHp } = o, can = (/** @type {(a: any) => boolean} */ f) => legal.some(f);
  open('moves');
  const top = el('div', 'dk-top'), grid = el('div', 'moves'), note = el('p', 'note');
  const items = kit.filter((/** @type {any} */ k) => k.left > 0 && k.targets.length), living = bench.filter((/** @type {any} */ b) => b.hp > 0);
  top.append(
    btn('ac', `${ic('swap')}Switch`, () => switchSheet(o), { key: 's', off: !can((a) => a.kind === 'switch') || !living.length }),
    btn('ac', `${ic('guard')}Guard`, () => pick({ kind: 'guard' }), { key: 'g', off: !can((a) => a.kind === 'guard') }),
    btn('ac', `${ic('kit')}Kit <small>${kitLeft}</small>`, () => kitSheet(o, items), { key: 'k', off: !items.length }),
    btn('ac', `${ic('auto')}Auto`, auto, { key: 'a' }),
  );
  const pace = o.pace > 0 ? '<em class="up">You are faster</em>' : o.pace < 0 ? '<em>The rival is faster</em>' : '<em>Same speed</em>';
  const usual = `What will <b>${esc(o.who.title)}</b> do?<span class="nt">${pace}</span>`; note.innerHTML = usual;
  moves.forEach((/** @type {any} */ m, /** @type {number} */ i) => {
    const c = disc(m.discipline), x = m.power ? matchup(m.discipline, foeDisc) : 1, e = m.power ? expect(m) : null, ko = e && e.damage >= foeHp, share = e ? Math.min(100, Math.round((100 * e.damage) / o.foeMax)) : 0, sure = e?.accuracy ?? m.accuracy;
    const b = btn('mv', `${pic(o.who.id, m.id)}<span class="mv-i">${mark(m.discipline)}</span><span class="mv-n">${esc(m.name)}</span><span class="mv-s">${m.power ? `<b>${e?.power || m.power}</b> power${sure < 1 ? ` <span>${Math.round(sure * 100)}%</span>` : ''}` : 'Support'}${m.priority > 0 ? ' <span>Quick</span>' : ''}</span><span class="mv-u${m.pp <= 2 ? ' low' : ''}" title="Uses left">${m.pp}<small>/${m.of ?? m.pp}</small></span>${ko ? '<em class="hi">Knocks out</em>' : x > 1 ? '<em class="hi">Strong</em>' : x < 1 ? '<em>Weak</em>' : ''}`, () => pick({ kind: 'move', index: i }), { key: String(i + 1), off: !can((a) => a.kind === 'move' && a.index === i) });
    b.style.setProperty('--d', c.hue); b.style.setProperty('--dl', c.light); b.style.setProperty('--dd', c.deep);
    const on = () => { aim(e?.damage); note.innerHTML = `${esc(m.feature ?? m.name)}<span class="nt">${share ? `<em>Takes about ${share}%</em>` : ''}${m.priority > 0 ? '<em class="up">Goes first</em>' : pace}</span>`; }, offf = () => { aim(null); note.innerHTML = usual; };
    b.onpointerenter = (/** @type {any} */ ev) => { if (ev.pointerType === 'mouse') on(); }; b.onpointerleave = offf; b.onfocus = () => { if (b.matches(':focus-visible')) on(); }; b.onblur = offf; grid.append(b);
  });
  if (!moves.some((/** @type {any} */ _, /** @type {number} */ i) => can((a) => a.kind === 'move' && a.index === i)) && can((a) => a.kind === 'move')) grid.append(btn('mv plain', '<span class="mv-n">Push through</span><span class="mv-s">Every move is spent</span>', () => pick(legal.find((/** @type {any} */ a) => a.kind === 'move')), { key: '1' }));
  deck.append(top, note, grid); slide(); first($('.mv:not(:disabled)', grid));
}
const back = (o) => btn('ac', 'Back', () => ask(o), { key: 'Escape' });
function switchSheet(o) { open('sheet'); const top = el('div', 'dk-top'), g = el('div', 'cards'); top.append(back(o)); o.bench.forEach((/** @type {any} */ f, /** @type {number} */ i) => g.append(cardKey(f, () => o.pick({ kind: 'switch', to: f.slot }), { off: !o.legal.some((/** @type {any} */ a) => a.kind === 'switch' && a.to === f.slot), key: String(i + 1), foeDisc: o.foeDisc, matchup: o.matchup }))); deck.append(top, el('p', 'note', 'Switching takes your turn.'), g); slide(); first($('.pk:not(:disabled)', g)); }
function kitSheet(o, items) {
  open('sheet'); const top = el('div', 'dk-top'), g = el('div', 'items'), note = el('p', 'note', 'Two items a battle. An item goes first.'); top.append(back(o));
  items.forEach((/** @type {any} */ it, /** @type {number} */ i) => g.append(btn('it', `<b>${esc(it.name)}</b><span>${esc(it.short)}</span>`, () => { if (it.targets.length === 1) return o.pick({ kind: 'item', item: it.id, target: it.targets[0] }); note.textContent = `${it.name} on whom?`; g.className = 'cards'; g.innerHTML = ''; it.targets.forEach((/** @type {number} */ t, /** @type {number} */ n) => { const f = [o.who, ...o.bench].find((x) => x.slot === t); if (f) g.append(cardKey(f, () => o.pick({ kind: 'item', item: it.id, target: t }), { key: String(n + 1) })); }); first($('.pk', g)); return null; }, { key: String(i + 1) })));
  deck.append(top, note, g); slide(); first($('.it', g));
}
/** Someone must go in after a knock-out. */
export function askReplace({ bench, pick, foeDisc, matchup }) { open('sheet'); const g = el('div', 'cards'); bench.filter((/** @type {any} */ x) => x.hp > 0).forEach((/** @type {any} */ f, /** @type {number} */ i) => g.append(cardKey(f, () => pick(f.slot), { key: String(i + 1), foeDisc, matchup }))); deck.append(el('p', 'note', 'Who goes in next?'), g); slide(); first($('.pk', g)); }
/** The end: who won, what each card did, and what next. */
export function result({ won, turns, line, streak, cards, again, rematch, team, share }) {
  open('end'); const most = Math.max(1, ...cards.map((/** @type {any} */ c) => c.dealt));
  const h = el('div', 'fin', `<p class="res">${won ? 'You win' : 'The rival wins'}</p><p class="sub">${esc(line)} · ${turns} turns${streak > 1 ? ` · ${streak} wins in a row` : ''}</p>
    <div class="tally">${['player', 'rival'].map((side) => `<ul aria-label="${side === 'player' ? 'Your cards' : 'The rival’s cards'}">${cards.filter((/** @type {any} */ c) => c.side === side).map((/** @type {any} */ c) => `<li class="${c.down ? 'out' : ''}"><span class="cf" style="background-image:url(${c.card})"></span><span><b>${esc(c.title)}</b><span class="tb" style="--w:${(c.dealt / most) * 100}%"></span><small>${c.dealt} dealt${c.kos ? `, ${c.kos} knocked out` : ''}</small></span></li>`).join('')}</ul>`).join('')}</div>`);
  const r = el('p', 'btns'), a = btn('go', 'New battle', again, { key: 'Enter' }), s2 = btn('ac', 'Copy link', async () => { s2.textContent = (await share()) ? 'Copied' : 'Copy failed'; });
  r.append(a, btn('ac', `${ic('replay')}Rematch`, rematch, { key: 'r' }), btn('ac', `${ic('pack')}Pick a team`, team, { key: 't' }), s2); h.append(r); deck.append(h); slide(); a.focus({ preventScroll: true });
}

// ---------------------------------------------------------------- the sheets: a card's record, what beats what, picking a team
const sheet = $('.panel');
export const sheetOpen = () => sheet.open;
function show(/** @type {string} */ kind, /** @type {string} */ name, /** @type {string} */ html) {
  sheet.dataset.kind = kind; sheet.setAttribute('aria-label', name); sheet.innerHTML = html; const x = btn('sx', ic('close'), () => sheet.close(), { label: 'Close' }); sheet.append(x);
  if (!sheet.open) { sheet.showModal(); play(sheet, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 160, { fill: 'none' }); }
}
sheet.addEventListener('click', (/** @type {any} */ e) => { if (e.target === sheet) sheet.close(); });
/** Everything about one fighter as it stands: its numbers, its trait and its four moves. */
export function record({ side, id, title: name, card, cost, disciplines, trait, stats, moves, beats, loses }) {
  const STATS = [['hp', 'HP', 340], ['atk', STAT.atk, 130], ['def', STAT.def, 130], ['spd', STAT.spd, 130]];
  show('record', name, `<div class="rc-a"><span class="cf rc-f" style="background-image:url(${card})"></span></div><div class="rc-b">
    <h2>${side === 'rival' ? '<small>Rival</small>' : ''}${esc(name)}</h2><p class="rc-d">${chips(disciplines, true)}<span>Costs ${cost}</span></p>
    <dl class="rc-s">${STATS.map(([k, w, max]) => { const v = stats[/** @type {string} */ (k)], n = v.stage ?? 0; return `<div><dt>${ic(/** @type {string} */ (k))}${esc(w)}</dt><dd><i style="--w:${Math.min(100, (100 * v.now) / Number(max))}%"></i><b>${Math.round(v.now)}</b>${n ? `<em class="${n > 0 ? 'up' : 'dn'}">${n > 0 ? '+' : '−'}${Math.abs(n)}</em>` : ''}</dd></div>`; }).join('')}</dl>
    <p class="rc-t"><b>${esc(trait.name)}</b> ${esc(trait.rule)}</p><p class="rc-m">${beats.length ? `Strong against ${chips(beats, true)}` : ''}${loses.length ? `<span>Weak against ${chips(loses, true)}</span>` : ''}</p></div>
    <ul class="rc-v">${moves.map((/** @type {any} */ m) => `<li style="--d:${disc(m.discipline).hue}">${pic(id, m.id)}<b>${mark(m.discipline)}${esc(m.name)}</b><span class="rc-n">${m.power ? `${m.power} power, ${Math.round(m.accuracy * 100)}%` : 'Support'}</span><span class="rc-x">${esc(m.feature ?? '')}</span></li>`).join('')}</ul>`);
}
/** The ring: each discipline beats the next one round. */
export function ring({ mine, theirs }) {
  const P = RING.map((_, i) => { const a = (i / RING.length) * Math.PI * 2 - Math.PI / 2; return [210 + Math.cos(a) * 150, 190 + Math.sin(a) * 140, a]; });
  const arrow = P.map((p, i) => { const n = P[(i + 1) % P.length] ?? p, [x0 = 0, y0 = 0] = p, [x1 = 0, y1 = 0] = n, d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d, a = [x0 + ux * 36, y0 + uy * 36], b = [x1 - ux * 42, y1 - uy * 42], on = mine.includes(RING[i]) && theirs.includes(RING[(i + 1) % RING.length]), bad = theirs.includes(RING[i]) && mine.includes(RING[(i + 1) % RING.length]); return `<path class="${on ? 'on' : bad ? 'bad' : ''}" d="M${a.map((v) => v.toFixed(1)).join(' ')}L${b.map((v) => v.toFixed(1)).join(' ')}" marker-end="url(#ah${on ? 'g' : bad ? 'r' : ''})"/>`; }).join('');
  const heads = [['', 'currentColor'], ['g', 'var(--good)'], ['r', 'var(--bad)']].map(([k, c]) => `<marker id="ah${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:${c};stroke:none"/></marker>`).join('');
  show('ring', 'What beats what', `<h2>What beats what</h2><p>Each one is strong against the one its arrow points at: half as much again. The other way round it is weak.</p><div class="rg"><svg viewBox="0 0 420 380" aria-hidden="true"><defs>${heads}</defs>${arrow}</svg>${RING.map((d, i) => { const [x = 0, y = 0] = P[i] ?? []; return `<span class="rg-d" style="--d:${disc(d).hue};left:${(x / 4.2).toFixed(2)}%;top:${(y / 3.8).toFixed(2)}%">${mark(d)}<b>${esc(d)}</b>${mine.includes(d) ? '<small>You</small>' : ''}${theirs.includes(d) ? '<small class="r">Rival</small>' : ''}</span>`; }).join('')}</div><p class="sr">${RING.map((d, i) => `${d} beats ${RING[(i + 1) % RING.length]}.`).join(' ')}</p>`);
}
/** Pick three cards within the budget and battle with them. */
export function picker({ cards, budget, size, team, deal, go }) {
  /** @type {string[]} */ let mine = [...team]; let only = '';
  show('team', 'Pick a team', `<h2>Pick a team</h2><p class="tm-p"></p><div class="tm-s"></div><p class="tm-f" role="group" aria-label="Show one discipline"></p><ul class="tm-g"></ul><p class="btns"></p>`);
  const slots = $('.tm-s', sheet), grid = $('.tm-g', sheet), filters = $('.tm-f', sheet), row = $('.btns', sheet), info = $('.tm-p', sheet), by = (/** @type {string} */ id) => cards.find((/** @type {any} */ c) => c.id === id), sum = () => mine.reduce((a, id) => a + by(id).cost, 0);
  const start = btn('go', 'Battle', () => { sheet.close(); go(mine); });
  row.append(start, btn('ac', `${ic('auto')}Surprise me`, () => { mine = deal(); draw(); }), btn('ac', 'Clear', () => { mine = []; draw(); }));
  for (const d of ['', ...RING]) { const b = btn('tf', d ? `${mark(d)}${d}` : 'All', () => { only = d; draw(); }); b.dataset.d = d; if (d) b.style.setProperty('--d', disc(d).hue); filters.append(b); }
  const tiles = cards.map((/** @type {any} */ c) => { const b = btn('tc', `<span class="cf" style="--f:url(${c.card})"></span><b>${esc(c.title)}</b><span class="tc-d">${chips(c.disciplines)}<small>${c.cost}</small></span>`, () => { mine = mine.includes(c.id) ? mine.filter((x) => x !== c.id) : [...mine, c.id]; draw(); }), li = el('li'); li.append(b); grid.append(li); return { c, b, li }; });
  function draw() {
    const left = budget - sum(), full = mine.length === size;
    slots.innerHTML = Array.from({ length: size }, (_, i) => { const c = mine[i] ? by(/** @type {string} */ (mine[i])) : null; return c ? `<span class="cf" style="background-image:url(${c.card})"></span>` : '<i></i>'; }).join('') + `<span class="tm-c" aria-hidden="true">${Array.from({ length: budget }, (_, i) => `<i class="${i < sum() ? 'on' : ''}"></i>`).join('')}</span>`;
    info.textContent = full ? `Ready. ${left} of ${budget} points left.` : `${size - mine.length} more to pick, ${left} of ${budget} points left. Your first card starts.`; start.disabled = !full;
    for (const { c, b, li } of tiles) { const on = mine.includes(c.id); li.hidden = Boolean(only) && !c.disciplines.includes(only); b.setAttribute('aria-pressed', String(on)); b.disabled = !on && (full || c.cost > left - (size - mine.length - 1)); }
    for (const b of filters.children) b.setAttribute('aria-pressed', String(/** @type {any} */ (b).dataset.d === only));
  }
  draw();
}
