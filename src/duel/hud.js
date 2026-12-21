// What the duel says and asks: the two name plates with their health, the caption under the stage, callouts and damage
// numbers over it, the command deck below it and the log beside it. Built in the site's own room: its panels, inks and
// face. The stage is the only place with the cards' colours.
import { play, wait } from './clock.js';
import { disc, DISC, STATUS, STAT } from './palette.js';

const $ = (s, e = document) => e.querySelector(s);
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mark = (d) => `<svg class="mk" viewBox="0 0 20 20" aria-hidden="true"><path d="${disc(d).mark}"/></svg>`;
const band = (p) => (p > 0.5 ? 'hi' : p > 0.2 ? 'mid' : 'lo');

const say = $('.say'), callout = $('.callout'), pops = $('.pops'), deck = $('.deck'), logList = $('.log ol');

// ---------------------------------------------------------------- the plates
const shown = { player: null, rival: null };
/** Draw a side's plate: its active card, its health, its status and how many of its three still stand. */
export function plate(side, { title, energy, hp, maxHp, status, stages, team, seen }) {
  const p = $(`.plate.${side}`);
  p.hidden = false;
  p.style.setProperty('--e', energy);
  const dots = team.map((t, i) => `<i class="${t.hp <= 0 ? 'out' : t.active ? 'on' : ''}${side === 'rival' && !seen.has(i) ? ' unseen' : ''}"></i>`).join('');
  const st = status ? `<b class="st" style="--s:${STATUS[status]?.hue ?? '#fff'}">${STATUS[status]?.short ?? status}</b>` : '';
  const up = Object.entries(stages ?? {}).filter(([, n]) => n).map(([k, n]) => `<b class="sg ${n > 0 ? 'up' : 'dn'}">${STAT[k] ?? k} ${n > 0 ? '+' : ''}${n}</b>`).join('');
  p.innerHTML = `<p class="pn"><span class="nm">${esc(title)}</span>${st}<span class="team">${dots}</span></p>
    <div class="bar"><i class="ghost"></i><i class="fill"></i></div>
    <p class="pf"><span class="hpn"></span>${up}</p>`;
  shown[side] = { hp, maxHp };
  setBar(side, hp, maxHp, hp);
}
function setBar(side, hp, max, ghost) {
  const p = $(`.plate.${side}`), f = $('.fill', p), g = $('.ghost', p);
  f.style.width = `${(100 * hp) / max}%`; g.style.width = `${(100 * ghost) / max}%`;
  f.dataset.b = band(hp / max);
  $('.hpn', p).textContent = side === 'player' ? `${Math.round(hp)} / ${max}` : `${Math.ceil((100 * hp) / max)}%`;
}
/** Drain (or fill) a side's health from `a` to `b`: the bar moves at once, the ghost and the number follow. */
export async function health(side, a, b, max, ms = 520) {
  const p = $(`.plate.${side}`);
  if (!p || p.hidden) return;
  const f = $('.fill', p), g = $('.ghost', p);
  const lo = Math.min(a, b);
  f.style.width = `${(100 * (b < a ? b : a)) / max}%`; f.dataset.b = band(b / max);
  g.style.width = `${(100 * Math.max(a, b)) / max}%`;
  if (b > a) { g.dataset.gain = ''; } else delete g.dataset.gain;
  const t0 = performance.now(), n = $('.hpn', p);
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / ms), v = a + (b - a) * (1 - (1 - k) ** 2);
    n.textContent = side === 'player' ? `${Math.round(v)} / ${max}` : `${Math.ceil((100 * v) / max)}%`;
    if (b < a) g.style.width = `${(100 * v) / max}%`; else f.style.width = `${(100 * v) / max}%`;
    if (k < 1) requestAnimationFrame(step);
  };
  await wait(b < a ? 120 : 0);
  requestAnimationFrame(step);
  await wait(ms);
  setBar(side, b, max, b);
  void lo;
}
export function plates(on) { for (const p of document.querySelectorAll('.plate')) p.hidden = !on; }

// ---------------------------------------------------------------- the caption, callouts and numbers
let saying = Promise.resolve();
/** Put a line in the caption; resolves after it has been read (`hold` in seconds of scene time). */
export function caption(text, { hold = 0.5 } = {}) {
  say.textContent = text;
  play(say, [{ opacity: 0.2, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], 160, { fill: 'none' });
  saying = wait(260 + hold * 1000);
  return saying;
}
/** A big word over the stage: Critical, Strong, Missed, a trait's name. */
export function shout(text, tone = '', color = '') {
  const c = el('p', `co ${tone}`, esc(text));
  if (color) c.style.setProperty('--c', color);
  callout.append(c);
  play(c, [
    { opacity: 0, transform: 'scale(1.6)' },
    { opacity: 1, transform: 'scale(1)', offset: 0.12 },
    { opacity: 1, transform: 'scale(1)', offset: 0.75 },
    { opacity: 0, transform: 'translateY(-14px) scale(0.96)' },
  ], 1000).then(() => c.remove());
}
/** A number over a fighter: damage, a heal, a stat. */
export function pop(at, text, tone = '') {
  const n = el('p', `num ${tone}`, esc(text));
  n.style.left = `${at.x}px`; n.style.top = `${at.y - at.h * 0.18}px`;
  pops.append(n);
  play(n, [
    { opacity: 0, transform: 'translate(-50%, -30%) scale(1.8)' },
    { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.12 },
    { opacity: 1, transform: 'translate(-50%, -70%) scale(1)', offset: 0.7 },
    { opacity: 0, transform: 'translate(-50%, -110%) scale(0.96)' },
  ], 1100, { easing: 'cubic-bezier(.2,.9,.2,1)' }).then(() => n.remove());
}

// ---------------------------------------------------------------- the log
export function log(html, kind = '') {
  const li = el('li', kind, html);
  logList.append(li);
  logList.parentElement.scrollTop = logList.parentElement.scrollHeight;
}

// ---------------------------------------------------------------- the deck
/** Ask for a command. `moves` from the engine's card, `legal` its legal actions; calls `pick` with the chosen action. */
export function ask({ who, moves, foeDisc, matchup, legal, kit, kitLeft, bench, pick, auto }) {
  deck.innerHTML = '';
  deck.inert = false;
  deck.dataset.mode = 'moves';
  const head = el('div', 'dk-head', `<p class="q">What will <b>${esc(who.title)}</b> do?</p>`);
  const tools = el('div', 'dk-tools');
  head.append(tools);
  const grid = el('div', 'moves');
  moves.forEach((m, i) => {
    const ok = legal.some((a) => a.kind === 'move' && a.index === i);
    const x = m.power ? matchup(m.discipline, foeDisc) : 1;
    const c = disc(m.discipline);
    const b = el('button', 'mv', `<span class="mv-d">${mark(m.discipline)}${esc(m.discipline)}</span>
      <span class="mv-n">${esc(m.name)}</span>
      <span class="mv-s">${m.power ? `<b>${m.power}</b> power` : '<b>Support</b>'}${m.accuracy < 1 ? ` · ${Math.round(m.accuracy * 100)}%` : ''}${m.priority > 0 ? ' · Quick' : ''}</span>
      <span class="mv-u">${m.pp}/${m.uses}</span>${x > 1 ? '<em class="tag up">Strong</em>' : x < 1 ? '<em class="tag dn">Weak</em>' : ''}`);
    b.type = 'button'; b.disabled = !ok; b.title = m.feature ?? '';
    b.style.setProperty('--d', c.hue); b.style.setProperty('--dl', c.light);
    b.dataset.key = String(i + 1);
    b.onclick = () => pick({ kind: 'move', index: i });
    grid.append(b);
  });
  if (!moves.some((_, i) => legal.some((a) => a.kind === 'move' && a.index === i)) && legal.some((a) => a.kind === 'move')) {
    const b = el('button', 'mv struggle', '<span class="mv-n">Push through</span><span class="mv-s">Every move is spent</span>');
    b.type = 'button'; b.onclick = () => pick(legal.find((a) => a.kind === 'move'));
    grid.append(b);
  }
  const row = el('div', 'row');
  const swaps = el('div', 'bench');
  for (const f of bench) {
    const ok = legal.some((a) => a.kind === 'switch' && a.to === f.slot);
    const b = el('button', 'sw', `<img alt="" src="${f.figure}"/><span class="sw-n">${esc(f.title)}</span><i class="sw-b"><i style="width:${(100 * f.hp) / f.maxHp}%" data-b="${band(f.hp / f.maxHp)}"></i></i>`);
    b.type = 'button'; b.disabled = !ok; b.setAttribute('aria-label', `Switch to ${f.title}, ${f.hp} of ${f.maxHp} health`);
    b.onclick = () => pick({ kind: 'switch', to: f.slot });
    swaps.append(b);
  }
  row.append(el('p', 'lbl', 'Switch'), swaps);
  const acts = el('div', 'acts');
  const guardOk = legal.some((a) => a.kind === 'guard');
  const g = el('button', 'ac', 'Guard'); g.type = 'button'; g.disabled = !guardOk; g.title = 'Brace for one turn'; g.dataset.key = 'g';
  g.onclick = () => pick({ kind: 'guard' });
  const items = kit.filter((k) => k.left > 0 && k.targets.length);
  const k = el('button', 'ac', `Kit <small>${kitLeft}</small>`); k.type = 'button'; k.disabled = !items.length; k.dataset.key = 'k';
  k.onclick = () => kitSheet({ items, bench: [who, ...bench], pick, back: () => ask(arguments[0]) });
  const a = el('button', 'ac', 'Auto'); a.type = 'button'; a.title = 'Let the rival’s own policy choose for you'; a.dataset.key = 'a';
  a.onclick = auto;
  acts.append(g, k, a);
  row.append(acts);
  deck.append(head, grid, row);
  deck.hidden = false;
  grid.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function kitSheet({ items, bench, pick, back }) {
  deck.dataset.mode = 'kit';
  deck.innerHTML = '';
  const head = el('div', 'dk-head', '<p class="q">Use an item <small>two a battle, and it goes first</small></p>');
  const close = el('button', 'ac', 'Back'); close.type = 'button'; close.onclick = back;
  head.append(close);
  const grid = el('div', 'items');
  for (const it of items) {
    const b = el('button', 'it', `<span class="mv-n">${esc(it.name)}</span><span class="mv-s">${esc(it.short)} · ${it.left} left</span>`);
    b.type = 'button';
    b.onclick = () => {
      if (it.targets.length === 1) return pick({ kind: 'item', item: it.id, target: it.targets[0] });
      grid.innerHTML = '';
      for (const t of it.targets) {
        const f = bench.find((x) => x.slot === t);
        const x = el('button', 'it', `<span class="mv-n">${esc(f?.title ?? t)}</span><span class="mv-s">${f ? `${f.hp} / ${f.maxHp}` : ''}</span>`);
        x.type = 'button'; x.onclick = () => pick({ kind: 'item', item: it.id, target: t });
        grid.append(x);
      }
    };
    grid.append(b);
  }
  deck.append(head, grid);
}
/** A forced switch after a knock-out. */
export function askReplace({ bench, pick }) {
  deck.innerHTML = '';
  deck.inert = false;
  deck.dataset.mode = 'replace';
  deck.append(el('div', 'dk-head', '<p class="q">Who goes in next?</p>'));
  const grid = el('div', 'bench big');
  for (const f of bench.filter((x) => x.hp > 0)) {
    const b = el('button', 'sw', `<img alt="" src="${f.figure}"/><span class="sw-n">${esc(f.title)}</span><i class="sw-b"><i style="width:${(100 * f.hp) / f.maxHp}%" data-b="${band(f.hp / f.maxHp)}"></i></i>`);
    b.type = 'button'; b.onclick = () => pick(f.slot);
    grid.append(b);
  }
  deck.append(grid);
  deck.hidden = false;
  grid.querySelector('button')?.focus({ preventScroll: true });
}
/** While a turn plays: the deck rests, showing whose turn it is. */
export function busy(text = '') {
  // the last command stays in view, dimmed and closed, so the deck does not jump between turns
  if (deck.querySelector('.moves')) { deck.dataset.mode = 'busy'; deck.inert = true; return; }
  deck.dataset.mode = 'wait'; deck.inert = true;
  deck.innerHTML = `<p class="wait">${esc(text)}</p>`;
}
/** The end: who won, and the ways on. */
export function result({ won, turns, line, again, rematch }) {
  deck.dataset.mode = 'end';
  deck.inert = false;
  deck.innerHTML = '';
  const h = el('div', 'dk-end', `<p class="res">${won ? 'You win' : 'The rival wins'}</p><p class="sub">${esc(line)} · ${turns} turns</p>`);
  const a = el('button', 'go', 'New battle'); a.type = 'button'; a.onclick = again;
  const r = el('button', 'ac', 'Rematch'); r.type = 'button'; r.onclick = rematch;
  h.append(el('p', 'btns'));
  h.lastChild.append(a, r);
  deck.append(h);
  a.focus({ preventScroll: true });
}
export { DISC };
