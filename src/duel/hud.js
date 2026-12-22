// What stands over the field: two health plates, the line that says what happens, the callouts and numbers, the command
// deck, the title card and the log. The field fills the page; these float on it in the site's own white panels. A move
// is a solid key in its discipline's colour, and aiming one shows on the rival's bar what it should take.
import { play, wait } from './clock.js';
import { disc, STATUS, STAT } from './palette.js';

/** @returns {any} */
const $ = (/** @type {string} */ s, /** @type {any} */ e = document) => e.querySelector(s);
// a keyboard starts on the first key; a finger needs no focus, and one would open that move's note unasked
const first = (/** @type {any} */ e) => { if (!matchMedia('(pointer: coarse)').matches) e?.focus({ preventScroll: true }); };
const el = (/** @type {string} */ tag, cls = '', html = '') => { const e = /** @type {any} */ (document.createElement(tag)); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = (/** @type {any} */ s) => String(s).replace(/[&<>"]/g, (c) => /** @type {any} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mark = (/** @type {string} */ d) => `<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><path d="${disc(d).mark}"/></svg>`;
const band = (/** @type {number} */ p) => (p > 0.5 ? 'hi' : p > 0.2 ? 'mid' : 'lo');
const pct = (/** @type {number} */ a, /** @type {number} */ b) => `${Math.max(0, Math.min(100, (100 * a) / b))}%`;
const say = $('.say'), callout = $('.callout'), pops = $('.pops'), deck = $('.deck'), logList = $('.log ol'), title = $('.title');

// ---------------------------------------------------------------- the plates
const bars = /** @type {Record<string, { hp: number, max: number }>} */ ({});
const word = (/** @type {string} */ side, /** @type {number} */ v, /** @type {number} */ max) => (side === 'player' ? `${Math.round(v)}<small>/${max}</small>` : `${Math.ceil((100 * v) / max)}<small>%</small>`);
export function plate(side, { title: name, disciplines, hp, maxHp, status, stages, team, seen }) {
  const p = $(`.plate.${side}`), first = p.hidden; p.hidden = false;
  const st = status ? `<b class="st" style="--s:${STATUS[status]?.hue ?? '#fff'}">${esc(STATUS[status]?.name ?? status)}</b>` : '';
  const up = Object.entries(stages ?? {}).filter(([, n]) => n).map(([k, n]) => `<b class="sg ${n > 0 ? 'up' : 'dn'}">${esc(STAT[k] ?? k)} ${n > 0 ? '+' : '−'}${Math.abs(n)}</b>`).join('');
  p.innerHTML = `<div class="ph"><span class="pnm">${esc(name)}</span><span class="ds">${disciplines.map((d) => `<i style="--d:${disc(d).hue}" title="${esc(d)}">${mark(d)}</i>`).join('')}</span><span class="hpn">${word(side, hp, maxHp)}</span></div>
    <div class="bar"><i class="ghost"></i><i class="fill"></i><i class="aim"></i></div>
    <div class="pf"><span class="team">${team.map((t, i) => `<i class="${t.hp <= 0 ? 'out' : t.active ? 'on' : ''}">${side === 'rival' && !seen.has(i) ? '' : `<span class="cf" style="background-image:url(${t.card})"></span>`}</i>`).join('')}</span>${st}${up}</div>`;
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
    btn('ac', 'Switch', () => switchSheet(o), { key: 's', off: !can((a) => a.kind === 'switch') || !living.length }),
    btn('ac', 'Guard', () => pick({ kind: 'guard' }), { key: 'g', off: !can((a) => a.kind === 'guard') }),
    btn('ac', `Kit <small>${kitLeft}</small>`, () => kitSheet(o, items), { key: 'k', off: !items.length }),
    btn('ac', 'Auto', auto, { key: 'a' }),
  );
  const usual = `What will <b>${esc(o.who.title)}</b> do?`; note.innerHTML = usual;
  moves.forEach((/** @type {any} */ m, /** @type {number} */ i) => {
    const c = disc(m.discipline), x = m.power ? matchup(m.discipline, foeDisc) : 1, e = m.power ? expect(m) : null, ko = e && e.damage >= foeHp;
    const b = btn('mv', `<span class="mv-i">${mark(m.discipline)}</span><span class="mv-n">${esc(m.name)}</span><span class="mv-s">${m.power ? `<b>${e?.power || m.power}</b>${(e?.accuracy ?? m.accuracy) < 1 ? ` <span>${Math.round((e?.accuracy ?? m.accuracy) * 100)}%</span>` : ''}` : 'Support'}${m.priority > 0 ? ' <span>Quick</span>' : ''}</span><span class="mv-u">${m.pp}</span>${ko ? '<em class="hi">Knocks out</em>' : x > 1 ? '<em class="hi">Strong</em>' : x < 1 ? '<em>Weak</em>' : ''}`, () => pick({ kind: 'move', index: i }), { key: String(i + 1), off: !can((a) => a.kind === 'move' && a.index === i) });
    b.style.setProperty('--d', c.hue); b.style.setProperty('--dl', c.light); b.style.setProperty('--dd', c.deep);
    const on = () => { aim(e?.damage); note.textContent = m.feature ?? m.name; }, offf = () => { aim(null); note.innerHTML = usual; };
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
export function result({ won, turns, line, again, rematch }) { open('end'); const h = el('div', 'fin', `<p class="res">${won ? 'You win' : 'The rival wins'}</p><p class="sub">${esc(line)} · ${turns} turns</p>`), r = el('p', 'btns'), a = btn('go', 'New battle', again, { key: 'Enter' }); r.append(a, btn('ac', 'Rematch', rematch, { key: 'r' })); h.append(r); deck.append(h); slide(); a.focus({ preventScroll: true }); }
