// What stands over the field: two health plates, the line that says what happens, the callouts and numbers, the title card
// and the log. The field fills the page; these float on it in the site's own white panels. Your commands are in deck.js.
// Three sheets open over it all: a card's record, what beats what, and picking a team.
import { play, wait } from './clock.js';
import { DISC, RING, disc, STATUS } from './palette.js';
import { glyph } from './glyphs.js';
import * as N from './words.js';
const { t } = N;
/** A small screen: the keys fold into a sheet, and a move's note comes up while it is held (duel.css has the same line). */
export const small = matchMedia('(max-width: 900px), (max-height: 520px)'), fingers = matchMedia('(pointer: coarse)');

/** @returns {any} */
const $ = (/** @type {string} */ s, /** @type {any} */ e = document) => e.querySelector(s);
const el = (/** @type {string} */ tag, cls = '', html = '') => { const e = /** @type {any} */ (document.createElement(tag)); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = (/** @type {any} */ s) => String(s).replace(/[&<>"]/g, (c) => /** @type {any} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ic = (/** @type {string} */ n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const mark = (/** @type {string} */ d) => ic(d in DISC ? d.toLowerCase() : 'infra');
const chips = (/** @type {string[]} */ l, words = false) => l.map((d) => `<i style="--d:${disc(d).hue}" title="${esc(N.discipline(d))}">${mark(d)}${words ? esc(N.discipline(d)) : ''}</i>`).join('');
// a still of every move's effect (scripts/duel/previews.mjs), fetched when its button is
const STILLS = /** @type {Record<string, string>} */ (import.meta.glob('./previews/*.webp', { query: '?url', import: 'default', eager: true }));
export const still = (/** @type {string} */ id, /** @type {string} */ move) => STILLS[`./previews/${id}.${move}.webp`] ?? '';
const pic = (/** @type {string} */ id, /** @type {string} */ move) => { const u = still(id, move); return u ? `<span class="mv-p" style="background-image:url(${u})"></span>` : ''; };
const band = (/** @type {number} */ p) => (p > 0.5 ? 'hi' : p > 0.2 ? 'mid' : 'lo');
const pct = (/** @type {number} */ a, /** @type {number} */ b) => `${Math.max(0, Math.min(100, (100 * a) / b))}%`;
const root = $('.duel'), say = $('.say'), callout = $('.callout'), pops = $('.pops'), deck = $('.deck'), logList = $('.log ol'), title = $('.title');

// ---------------------------------------------------------------- the plates
const bars = /** @type {Record<string, { hp: number, max: number }>} */ ({});
const word = (/** @type {string} */ side, /** @type {number} */ v, /** @type {number} */ max) => (side === 'player' ? `${Math.round(v)}<small>/${max}</small>` : `${Math.ceil((100 * v) / max)}<small>%</small>`);
const foot = (/** @type {any} */ { as, disciplines, status, stages, team }) => {
  const st = status ? `<b class="st" style="--s:${STATUS[status]?.hue ?? '#fff'}">${esc(N.status(status))}</b>` : '';
  const up = Object.entries(stages ?? {}).filter(([, n]) => n).map(([k, n]) => `<b class="sg ${n > 0 ? 'up' : 'dn'}">${esc(N.stat(k))} ${n > 0 ? '+' : '−'}${Math.abs(n)}</b>`).join('');
  return `${as ? `<b class="tw-n">${esc(as)}</b>` : `<span class="ds">${chips(disciplines)}</span>`}<span class="team">${team.map((/** @type {any} */ t) => `<i class="${t.hp <= 0 ? 'out' : t.active ? 'on' : ''}"></i>`).join('')}</span>${st}${up}<span class="inf">${ic('info')}</span>`;
};
const spoken = (/** @type {string} */ side, /** @type {any} */ { title: name, status }) => { const { hp, max } = bars[side] ?? { hp: 0, max: 1 }; return `${side === 'player' ? t('health', { card: name, n: hp, max }) : t('healthPct', { card: t('rivalCard', { card: name }), n: Math.ceil((100 * hp) / max) })}${status ? `, ${N.status(status)}` : ''}`; };
const faceUrl = (/** @type {any[]} */ team) => `url(${team.find((t) => t.active)?.card ?? ''})`;
export function plate(side, o) {
  const p = $(`.plate.${side}`), first = p.hidden, { title: name, hp, maxHp, team } = o; p.hidden = false; bars[side] = { hp, max: maxHp };
  p.innerHTML = `<span class="cf pface" style="background-image:${faceUrl(team)}"></span><span class="ph"><span class="pnm">${esc(name)}</span><span class="hpn">${word(side, hp, maxHp)}</span></span>
    <span class="bar"><i class="ghost"></i><i class="fill"></i><i class="aim"></i></span>
    <span class="pf">${foot(o)}</span>`;
  p.setAttribute('aria-label', spoken(side, o)); set(side, hp, hp);
  if (first) play(p, [{ opacity: 0, transform: `translateY(${side === 'player' ? 24 : -24}px)` }, { opacity: 1, transform: 'none' }], 320, { fill: 'none' });
}
/** The same plate in another language. Its bar and its number are left to whatever is moving them. */
export function replate(/** @type {string} */ side, /** @type {any} */ o) { const p = $(`.plate.${side}`); $('.pface', p).style.backgroundImage = faceUrl(o.team); $('.pf', p).innerHTML = foot(o); p.setAttribute('aria-label', spoken(side, o)); }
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
/** One blow of several: the bar takes its share at once. */
export function step(/** @type {string} */ side, /** @type {number} */ hp) { const b = bars[side]; if (b) set(side, hp, b.hp); }
/** Show on the rival's bar what an aimed move should take. */
export function aim(dmg) { const p = $('.plate.rival'), a = $('.aim', p), b = bars.rival; if (!a || !b) return; if (!dmg) { a.style.opacity = '0'; return; } const lo = Math.max(0, b.hp - dmg); a.style.left = pct(lo, b.max); a.style.width = pct(b.hp - lo, b.max); a.style.opacity = '1'; }
export function plates(on) { for (const p of document.querySelectorAll('.duel .plate')) /** @type {any} */ (p).hidden = !on; }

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
/** An ability is announced: a band in the card's colour, with its face and the ability's name crossing it. */
export async function cutin({ side, name, art, color, still: calm }) {
  if (calm) { shout(N.name(name), 'trait', color); return wait(420); }
  const dir = side === 'player' ? 1 : -1, b = el('div', `cut ${side}`, `<i></i><span class="cut-a" style="background-image:url(${art})"></span><b>${N.fitted(name)}</b>`), ms = 900; b.style.setProperty('--c', color); pops.append(b);
  const cross = (/** @type {number} */ from, /** @type {number} */ to) => [{ transform: `translateX(${from * dir}vw)`, easing: 'cubic-bezier(.12,.9,.3,1)' }, { transform: `translateX(${-from * dir * 0.02}vw)`, offset: 0.28, easing: 'linear' }, { transform: `translateX(${to * dir * 0.04}vw)`, offset: 0.78, easing: 'cubic-bezier(.7,0,.9,.4)' }, { transform: `translateX(${to * dir}vw)` }];
  play(b, [{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(-30% 0)', offset: 0.16 }, { clipPath: 'inset(-30% 0)', offset: 0.86 }, { clipPath: 'inset(50% 0)' }], ms, { easing: 'linear' });
  play($('.cut-a', b), cross(-70, 90), ms, { easing: 'linear' }); play($('b', b), cross(90, -110), ms, { easing: 'linear' });
  await wait(ms - 60); b.remove(); return undefined;
}
/** Before a battle, while the field is built: the two trainers and their teams. `place(name)` adds where they meet, `away()` puts it
 * away. The page is printed with its two halves standing, so the first one only fills them. Resolves `seen` once its pictures are there. */
export function card({ player, rival }) {
  const standing = !title.hidden && title.firstElementChild, art = (/** @type {any} */ o) => `/battle/media/trainers/${o.who.id}.png`;
  if (!standing) title.innerHTML = '<div class="hf rival"></div><div class="hf player"></div><p class="pl"></p>';
  title.hidden = false; $('.pl', title).textContent = '';
  for (const [side, o] of /** @type {[string, any][]} */ ([['player', player], ['rival', rival]])) {
    const half = $(`.hf.${side}`, title), x = side === 'player' ? -1 : 1; half.style.setProperty('--t', o.who.accent);
    half.innerHTML = `<i class="art" style="background-image:url(${art(o)})"></i><div class="hwd"><b>${esc(o.who.name)}</b><span>${esc(N.role(o.who.id, o.who.title))}</span><span class="hc">${o.team.map((/** @type {any} */ c) => (c ? `<span class="cf" style="background-image:url(${c})"></span>` : '<i></i>')).join('')}</span></div>`;
    if (standing) for (const e of half.children) play(e, [{ transform: `translateX(${x * 24}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 260, { fill: 'none' });
    else play(half, [{ transform: `translateX(${x * 60}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 380, { fill: 'none' });
  }
  const mine = title.firstElementChild, up = () => mine?.isConnected;
  const pics = [player, rival].flatMap((o) => [art(o), ...o.team.filter(Boolean)]).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); });
  return { seen: Promise.all(pics), place(/** @type {string} */ name) { if (!up()) return; const p = $('.pl', title); p.textContent = name; play(p, [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none' }], 300, { fill: 'none' }); }, away() { if (!up()) return; for (const [s, x] of /** @type {[string, number][]} */ ([['player', -110], ['rival', 110]])) play($(`.hf.${s}`, title), [{ transform: 'none' }, { transform: `translateX(${x}%)` }], 260, { easing: 'cubic-bezier(.6,0,1,1)' }); play($('.pl', title), [{ opacity: 1 }, { opacity: 0 }], 200); wait(270).then(() => { if (up()) { title.hidden = true; title.replaceChildren(); } }); } };
}
/** A trainer speaks. `at()` gives the top of the head in pixels, followed while it is up. */
const says = /** @type {Record<string, any>} */ ({});
export function bubble(side, { name, accent, text, at, ms = 1900 }) {
  const b = $(`.bub.${side}`), me = (says[side] = { at, write: () => { b.innerHTML = `<b style="--t:${accent}">${esc(name)}</b>${esc(text())}`; } }); me.write(); b.dataset.on = ''; follow();
  play(b, [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], 180, { fill: 'none' });
  wait(ms).then(() => { if (says[side] !== me) return; delete b.dataset.on; delete says[side]; });
}
/** What a trainer is saying, in another language. */
export function resay() { for (const s of Object.values(says)) s.write(); }
/** Keep every bubble over its speaker, inside the field and off the rival's plate; one whose speaker is out of the picture is put away. The page calls it on each frame. */
export function follow() {
  for (const [side, s] of Object.entries(says)) {
    const b = $(`.bub.${side}`), p = s.at(), w = b.offsetWidth, h = b.offsetHeight, W = b.offsetParent?.clientWidth ?? innerWidth, x = Math.min(W - w - 12, Math.max(12, p.x - w * (side === 'rival' ? 0.8 : 0.2))); let y = Math.max(12, p.y - h - 14);
    const q = $('.plate.rival'), l = q.offsetLeft, t = q.offsetTop, low = t + q.offsetHeight; if (x < l + q.offsetWidth && x + w > l && y < low && y + h > t) y = low + 12;
    b.style.opacity = p.x < -20 || p.x > W + 20 ? '0' : ''; b.style.transform = `translate(${x}px, ${y}px)`; b.style.setProperty('--tip', `${Math.min(w - 26, Math.max(26, p.x - x))}px`);
  }
}
export function quiet() { for (const s of Object.keys(says)) { delete says[s]; delete $(`.bub.${s}`).dataset.on; } }
/** The eight trainers, to choose yours from. */
export function trainers(list, mine, pick) {
  const p = $('.pick'); p.innerHTML = ''; for (const r of list) { const b = btn('tr', `<i class="art" style="background-image:url(/battle/media/trainers/${r.id}.png)"></i><b>${esc(r.name)}</b><span>${esc(N.role(r.id, r.title))}</span>`, () => pick(r.id)); b.style.setProperty('--t', r.accent); b.setAttribute('aria-pressed', String(r.id === mine)); p.append(b); }
}
export function me(r) { for (const b of /** @type {any} */ (document.querySelectorAll('header.top [data-key=trainer]'))) { b.style.setProperty('--face', `url(/battle/media/trainers/${r.id}.png)`); b.style.setProperty('--t', r.accent); b.setAttribute('aria-label', t('trainerIs', { name: r.name })); } }
const lines = /** @type {WeakMap<Element, () => string>} */ (new WeakMap());
/** A line in the log, given as how to write it, so another language writes it again. */
export function log(/** @type {() => string} */ line, kind = '') { if (root.dataset.replay !== undefined) return; const li = el('li', kind, line()); lines.set(li, line); logList.append(li); logList.parentElement.scrollTop = logList.parentElement.scrollHeight; }
export function relog() { for (const li of logList.children) li.innerHTML = lines.get(li)?.() ?? li.innerHTML; }
export function clearLog() { logList.innerHTML = ''; }

/** The arenas, to change to: a picture of each. The one that stands is named over the field. */
const VIEWS = /** @type {Record<string, string>} */ (import.meta.glob('./places/views/*.webp', { query: '?url', import: 'default', eager: true }));
export function arenaName(/** @type {string} */ name) { $('.where b').textContent = name; $('.where').hidden = false; }
export function arenas(/** @type {string[]} */ list, /** @type {string} */ now, /** @type {(id: string) => void} */ pick) {
  const p = $('.arenas'); p.innerHTML = ''; for (const id of list) { const b = btn('ar', `<i style="background-image:url(${VIEWS[`./places/views/${id}.webp`] ?? ''})"></i><b>${esc(NAMES[id] ?? id)}</b>`, () => pick(id)); b.setAttribute('aria-pressed', String(id === now)); p.append(b); }
}
const NAMES = /** @type {Record<string, string>} */ ({ Data: 'Column Coast', Type: 'The Letter Dunes', Interface: 'The Glass Terrace', Game: 'The Grand Arcade', Infra: 'Rack Canyon', Agent: 'The Night Garden', Shader: 'Aurora Shelf', Mat: 'The Card Table' });

/** The card table's cloths, to choose from, over the field and in the More sheet; the grounds have none. */
export function cloths(/** @type {{ list: { id: string, art: string }[], now: () => string, lay: (id: string) => void } | undefined} */ c) {
  const all = /** @type {any[]} */ ([...document.querySelectorAll('.cloths')]);
  for (const p of all) { p.hidden = !c; p.innerHTML = ''; }
  for (const p of c ? all : []) for (const { id, art } of c?.list ?? []) { const b = btn('cl', '', () => { c?.lay(id); for (const x of document.querySelectorAll('.cl')) x.setAttribute('aria-pressed', String(/** @type {any} */ (x).dataset.id === id)); }, { label: id[0]?.toUpperCase() + id.slice(1) }); b.title = b.getAttribute('aria-label'); b.dataset.id = id; b.style.background = art; b.setAttribute('aria-pressed', String(id === c?.now())); p.append(b); }
}

// ---------------------------------------------------------------- shared with the deck (deck.js)
const btn = (cls, html, on, { key = '', off = false, label = '' } = {}) => { const b = el('button', cls, html); b.type = 'button'; b.disabled = off; if (key) b.dataset.key = key; if (label) b.setAttribute('aria-label', label); b.onclick = on; return b; };
export { $, el, esc, ic, mark, chips, pic, band, pct, btn, deck };

// ---------------------------------------------------------------- the sheets: a card's record, what beats what, picking a team
const sheet = $('.panel');
export const sheetOpen = () => sheet.open;
function show(/** @type {string} */ kind, /** @type {string} */ name, /** @type {string} */ html) {
  sheet.dataset.kind = kind; sheet.setAttribute('aria-label', name); sheet.innerHTML = html; const x = btn('sx', ic('close'), () => sheet.close(), { label: N.close() }); sheet.append(x);
  if (!sheet.open) { sheet.showModal(); play(sheet, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 160, { fill: 'none' }); }
}
sheet.addEventListener('click', (/** @type {any} */ e) => { if (e.target === sheet) sheet.close(); });
/** Everything about one fighter as it stands: its numbers, its trait and its four moves. */
export function record({ side, id, title: name, as, card, cost, disciplines, trait, stats, moves, beats, loses, team, see }) {
  const STATS = [['hp', N.battle('health.unit', {}), 340], ['atk', N.stat('atk'), 130], ['def', N.stat('def'), 130], ['spd', N.stat('spd'), 130]];
  show('record', name, `<div class="rc-a"><span class="cf rc-f" style="background-image:url(${card})"></span><div class="rc-t3" role="group" aria-label="${t(side === 'player' ? 'yours' : 'theirs')}"></div></div><div class="rc-b">
    <h2>${side === 'rival' ? `<small>${t('rival')}</small>` : ''}${esc(name)}${as ? `<small class="rc-as">${esc(as)}</small>` : ''}</h2><p class="rc-d">${chips(disciplines, true)}<span>${t('costs', { n: cost })}</span></p>
    <dl class="rc-s">${STATS.map(([k, w, max]) => { const v = stats[/** @type {string} */ (k)], n = v.stage ?? 0; return `<div><dt>${ic(/** @type {string} */ (k))}${esc(w)}</dt><dd><i style="--w:${Math.min(100, (100 * v.now) / Number(max))}%"></i><b>${Math.round(v.now)}</b>${n ? `<em class="${n > 0 ? 'up' : 'dn'}">${n > 0 ? '+' : '−'}${Math.abs(n)}</em>` : ''}</dd></div>`; }).join('')}</dl>
    <p class="rc-t"><b>${esc(N.name(trait.name))}</b> ${esc(N.rule(id, trait.rule))}</p><p class="rc-m">${beats.length ? `${t('strongVs')} ${chips(beats, true)}` : ''}${loses.length ? `<span>${t('weakVs')} ${chips(loses, true)}</span>` : ''}</p></div>
    <ul class="rc-v">${moves.map((/** @type {any} */ m) => `<li class="${m.own ? 'own' : ''}" style="--d:${disc(m.discipline).hue}">${pic(id, m.id)}<b>${glyph(id, m.id)}${N.fitted(m.name)}</b><span class="rc-n">${m.power ? t('stats', { n: m.power, m: Math.round(m.accuracy * 100) }) : m.own ? '' : t('support')}${m.own ? ` · ${N.battle('ability.name', {})}` : ''}</span><span class="rc-x">${esc(N.feature(id, m.name, m.feature ?? ''))}</span></li>`).join('')}</ul>`);
  // the rest of the team, each a tap away; a rival's card that has not come out yet stays face down
  const tabs = $('.rc-t3', sheet); for (const c of team) { const b = btn('rc-k', c.card ? `<span class="cf" style="background-image:url(${c.card})"></span>` : '<i>?</i>', () => { see(c.slot); $('.rc-k[aria-pressed=true]', sheet)?.focus({ preventScroll: true }); }, { off: !c.card, label: c.card ? c.title : t('rival') }); b.setAttribute('aria-pressed', String(c.on)); if (c.down) b.dataset.down = ''; tabs.append(b); }
}
/** The ring: each discipline beats the next one round. */
export function ring({ mine, theirs }) {
  const P = RING.map((_, i) => { const a = (i / RING.length) * Math.PI * 2 - Math.PI / 2; return [210 + Math.cos(a) * 150, 190 + Math.sin(a) * 140, a]; });
  const arrow = P.map((p, i) => { const n = P[(i + 1) % P.length] ?? p, [x0 = 0, y0 = 0] = p, [x1 = 0, y1 = 0] = n, d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d, a = [x0 + ux * 36, y0 + uy * 36], b = [x1 - ux * 42, y1 - uy * 42], on = mine.includes(RING[i]) && theirs.includes(RING[(i + 1) % RING.length]), bad = theirs.includes(RING[i]) && mine.includes(RING[(i + 1) % RING.length]); return `<path class="${on ? 'on' : bad ? 'bad' : ''}" d="M${a.map((v) => v.toFixed(1)).join(' ')}L${b.map((v) => v.toFixed(1)).join(' ')}" marker-end="url(#ah${on ? 'g' : bad ? 'r' : ''})"/>`; }).join('');
  const heads = [['', 'currentColor'], ['g', 'var(--good)'], ['r', 'var(--bad)']].map(([k, c]) => `<marker id="ah${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:${c};stroke:none"/></marker>`).join('');
  show('ring', t('beats'), `<h2>${t('beats')}</h2><p>${t('beatsLead')}</p><div class="rg"><svg viewBox="0 0 420 380" aria-hidden="true"><defs>${heads}</defs>${arrow}</svg>${RING.map((d, i) => { const [x = 0, y = 0] = P[i] ?? []; return `<span class="rg-d" style="--d:${disc(d).hue};left:${(x / 4.2).toFixed(2)}%;top:${(y / 3.8).toFixed(2)}%">${mark(d)}<b>${esc(N.discipline(d))}</b>${mine.includes(d) ? `<small>${t('you')}</small>` : ''}${theirs.includes(d) ? `<small class="r">${t('rival')}</small>` : ''}</span>`; }).join('')}</div><p class="sr">${RING.map((d, i) => t('beatsOne', { a: N.discipline(d), b: N.discipline(RING[(i + 1) % RING.length] ?? d) })).join(' ')}</p>`);
}
/** Pick three cards within the budget and battle with them. */
export function picker({ cards, budget, size, team, deal, go }) {
  /** @type {string[]} */ let mine = [...team]; let only = '';
  show('team', t('team'), `<h2>${t('team')}</h2><p class="tm-p"></p><div class="tm-s"></div><p class="tm-f" role="group" aria-label="${t('one')}"></p><ul class="tm-g"></ul><p class="btns"></p>`);
  const slots = $('.tm-s', sheet), grid = $('.tm-g', sheet), filters = $('.tm-f', sheet), row = $('.btns', sheet), info = $('.tm-p', sheet), by = (/** @type {string} */ id) => cards.find((/** @type {any} */ c) => c.id === id), sum = () => mine.reduce((a, id) => a + by(id).cost, 0);
  const start = btn('go', t('battle'), () => { sheet.close(); go(mine); });
  row.append(start, btn('ac', `${ic('auto')}${t('surprise')}`, () => { mine = deal(); draw(); }), btn('ac', t('clear'), () => { mine = []; draw(); }));
  for (const d of ['', ...RING]) { const b = btn('tf', d ? `${mark(d)}${N.discipline(d)}` : t('all'), () => { only = d; draw(); }); b.dataset.d = d; if (d) b.style.setProperty('--d', disc(d).hue); filters.append(b); }
  const tiles = cards.map((/** @type {any} */ c) => { const b = btn('tc', `<span class="cf" style="--f:url(${c.card})"></span><b>${esc(c.title)}</b><span class="tc-d">${chips(c.disciplines)}<small>${c.cost}</small></span>`, () => { mine = mine.includes(c.id) ? mine.filter((x) => x !== c.id) : [...mine, c.id]; draw(); }), li = el('li'); li.append(b); grid.append(li); return { c, b, li }; });
  function draw() {
    const left = budget - sum(), full = mine.length === size;
    slots.innerHTML = Array.from({ length: size }, (_, i) => { const c = mine[i] ? by(/** @type {string} */ (mine[i])) : null; return c ? `<span class="cf" style="background-image:url(${c.card})"></span>` : '<i></i>'; }).join('') + `<span class="tm-c" aria-hidden="true">${Array.from({ length: budget }, (_, i) => `<i class="${i < sum() ? 'on' : ''}"></i>`).join('')}</span>`;
    info.textContent = full ? t('ready', { left, all: budget }) : t('toPick', { n: size - mine.length, left, all: budget }); start.disabled = !full;
    for (const { c, b, li } of tiles) { const on = mine.includes(c.id); li.hidden = Boolean(only) && !c.disciplines.includes(only); b.setAttribute('aria-pressed', String(on)); b.disabled = !on && (full || c.cost > left - (size - mine.length - 1)); }
    for (const b of filters.children) b.setAttribute('aria-pressed', String(/** @type {any} */ (b).dataset.d === only));
  }
  draw();
}
