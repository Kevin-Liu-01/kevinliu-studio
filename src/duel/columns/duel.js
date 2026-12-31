// The duel's table: draws the two lines, takes the plan (drag a card to a column, pick its move), shows exactly what will
// happen, then plays the round as one take. The rules live in rules.js; nothing here decides an outcome.
import * as R from './rules.js';
import { YOU, FOE, SHOW, poseSrc } from './slice.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const { defs, icons } = JSON.parse($('#duel-data').textContent);
const root = $('.duel'), board = $('.board'), film = $('.film'), cast = $('.leap'), title = $('.title'), say = $('.say'), end = $('.end');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const q = new URLSearchParams(location.search);

let S, rand, cells = new Map(), at = 1, busy = false, hurry = 1;

// ---------------------------------------------------------------- the table
function deal({ you = YOU, foe = FOE, seed = Number(q.get('seed')) || (Math.random() * 1e9) | 0 } = {}) {
  rand = R.rng(seed);
  S = { seed, sides: { you, foe }, round: 0, you: you.map((id, i) => R.fresh(defs[id], `y${i}`)), foe: foe.map((id, i) => R.fresh(defs[id], `f${i}`)), yp: [], fp: [] };
  delete root.dataset.won; board.replaceChildren(); cells = new Map(); end.hidden = true;
  for (const side of ['foe', 'you']) S[side].forEach((c) => cells.set(c.uid, cell(side, c)));
  next();
}
function cell(side, c) {
  const h = c.def.hue, e = el(`cell ${side}`);
  e.dataset.uid = c.uid;
  e.style.cssText = `--e:${h.energy ?? '#c9c2b8'};--d:${h.deep ?? '#3a332c'}`;
  const hold = el('hold', '', side === 'you' ? 'button' : 'div');
  if (side === 'you') { hold.type = 'button'; hold.setAttribute('aria-label', `${c.def.title}. Left and right arrows move it.`); }
  hold.append($(`[data-face="${c.def.id}"] .card`).cloneNode(true));
  const hp = el('life', '<b></b><i class="life-t"><i class="life-ghost"></i><i class="life-fill"></i><i class="life-cut"></i></i><span></span>');
  e.append(hold, el('side'), hp, el('nm', c.def.title, 'p'));
  board.append(e);
  if (side === 'you') grab(hold, c.uid);
  return e;
}
const colOf = (side, uid) => S[side].findIndex((c) => c.uid === uid);
const icon = (d) => `<span class="dico">${icons[d]}</span>`;

function next() {
  S.round++;
  const it = R.intend(S.foe, S.you, rand, 0.85);
  S.foe = it.line; S.fp = it.plan;
  S.yp = S.you.map((c) => (R.alive(c) ? R.choices(c).find((i) => c.def.moves[i].power) ?? R.choices(c)[0] : null));
  if (!R.alive(S.you[at])) at = S.you.findIndex(R.alive);
  busy = false; root.dataset.phase = 'plan';
  say.textContent = S.round === 1 ? 'Each card fights the one it faces. Drag to swap.' : `Round ${S.round}. Left to right.`;
  draw();
}

const FX = { heal: (a) => `Heal ${a}`, barrier: (a) => `Guard ${Math.round(a * 100)}%`, atkUp: (a) => `Reach +${a}`, defUp: (a) => `Proof +${a}`, spdUp: (a) => `Pace +${a}`, critUp: () => 'Next hit x1.5' };
/** What a move does if it is played from this column against this line: the number that will really land. */
function worth(side, i, mi) {
  const line = S[side], foe = S[side === 'you' ? 'foe' : 'you'], plan = side === 'you' ? S.yp : S.fp;
  const c = line[i], m = c.def.moves[mi], p = plan.map((x, k) => (k === i ? mi : x)), link = R.linksOf(line, p)[i], t = R.facing(foe, i);
  if (R.isSupport(m)) return { link, text: FX[m.selfEffect.type](m.selfEffect.type === 'heal' || m.selfEffect.type === 'barrier' ? m.selfEffect.amount * R.LINK[link] : m.selfEffect.amount + (link ? 1 : 0)), x: 1 };
  return { link, text: t < 0 ? '' : String(R.damage(c, foe[t], m, link)), x: t < 0 ? 1 : R.matchup(m.discipline, foe[t].def), stun: link > 0 && m.effect?.type === 'stun' };
}
const tags = (w) => `${w.x > 1 ? '<em class="up">Strong</em>' : w.x < 1 ? '<em class="dn">Weak</em>' : ''}${w.link ? `<em class="lk">Link x${R.LINK[w.link]}</em>` : ''}`;

function draw() {
  const out = R.play(S.you, S.foe, S.yp, S.fp);
  for (const side of ['foe', 'you']) S[side].forEach((c, i) => {
    const e = cells.get(c.uid), after = out[side].find((x) => x.uid === c.uid), mi = (side === 'you' ? S.yp : S.fp)[i];
    e.style.gridColumn = i + 1;
    e.classList.toggle('down', !R.alive(c)); e.classList.toggle('on', side === 'you' && i === at);
    health(c, c.hp, root.dataset.phase === 'plan' ? after.hp : c.hp);
    const box = $('.side', e);
    if (!R.alive(c)) { box.innerHTML = ''; return; }
    const own = out.beats.find((b) => b.uid === c.uid), first = own?.first, lost = !own || own.kind === 'stunned';
    const sure = (w) => (own?.kind === 'strike' ? { ...w, text: String(own.damage) } : w);
    if (side === 'foe') {
      const m = c.def.moves[mi], w = sure(worth('foe', i, mi));
      e.classList.toggle('lost', lost);
      box.innerHTML = `<p class="will">${lost ? 'Stopped' : first ? 'Goes first' : 'Goes second'}</p><p class="it">${icon(m.discipline)}<b>${m.name}</b></p><p class="num">${w.text}</p><p class="tg">${tags(w)}</p>`;
      return;
    }
    const had = box.contains(document.activeElement) ? document.activeElement.dataset.m : null;
    box.replaceChildren(...c.def.moves.map((m, k) => {
      const w = k === mi ? sure(worth('you', i, k)) : worth('you', i, k), rest = k === c.rest, b = el('mv', `${icon(m.discipline)}<span class="mv-l">${m.name}</span><span class="mv-n">${rest ? 'Rests' : w.text}</span><span class="tg">${rest ? '' : tags(w)}${k === mi ? (lost ? '<em>Stopped</em>' : first ? '<em>First</em>' : '') : ''}</span>`, 'button');
      b.type = 'button'; b.dataset.m = k; b.title = m.feature; b.disabled = rest || busy; b.setAttribute('aria-pressed', String(k === mi));
      b.onclick = () => { S.yp[colOf('you', c.uid)] = k; at = colOf('you', c.uid); draw(); };
      return b;
    }));
    if (had != null) $(`[data-m="${had}"]`, box)?.focus();
  });
  for (const b of $$('.bar button')) b.disabled = busy;
}
function health(c, hp, then = hp) {
  const e = cells.get(c.uid), max = c.def.stats.hp, p = (n) => `${(100 * n) / max}%`;
  $('.life-fill', e).style.width = p(Math.min(hp, then)); $('.life-ghost', e).style.width = p(hp);
  Object.assign($('.life-cut', e).style, { left: p(Math.min(hp, then)), width: p(Math.abs(hp - then)) });
  $('.life', e).classList.toggle('gain', then > hp);
  $('.life b', e).textContent = hp; $('.life span', e).textContent = then === hp ? '' : then === 0 ? 'Falls' : `to ${then}`;
}

// ---------------------------------------------------------------- the plan: drag, tap or arrow a card to a column
function swap(a, b) {
  if (a === b || b < 0 || b > 2 || busy) return;
  const was = new Map(S.you.map((c) => [c.uid, cells.get(c.uid).getBoundingClientRect()]));
  [S.you[a], S.you[b]] = [S.you[b], S.you[a]]; [S.yp[a], S.yp[b]] = [S.yp[b], S.yp[a]]; at = b;
  draw();
  for (const c of S.you) {
    const e = cells.get(c.uid), r = e.getBoundingClientRect(), dx = was.get(c.uid).left - r.left;
    if (dx && !calm.matches) e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,0,0,1)' });
  }
}
function grab(hold, uid) {
  let x0, y0, moved, id = null;
  hold.addEventListener('pointerdown', (e) => { if (busy || e.button || !R.alive(S.you[colOf('you', uid)])) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; moved = false; hold.setPointerCapture(id); });
  hold.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    moved = true; cells.get(uid).classList.add('drag'); hold.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-6, Math.min(6, dx / 30))}deg)`;
  });
  const drop = (e) => {
    if (e.pointerId !== id) return; id = null;
    const c = cells.get(uid); c.classList.remove('drag'); hold.style.transform = '';
    const from = colOf('you', uid);
    if (!moved) { at = from; draw(); return; }
    if (e.type === 'pointercancel') return;
    const r = board.getBoundingClientRect(); swap(from, Math.max(0, Math.min(2, Math.floor(((e.clientX - r.left) / r.width) * 3))));
  };
  hold.addEventListener('pointerup', drop); hold.addEventListener('pointercancel', drop);
  hold.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); const i = colOf('you', uid); swap(i, i + d); } });
}

// ---------------------------------------------------------------- the round, one take
const pace = () => hurry * (calm.matches ? 1.4 : 1);
const wait = (ms) => new Promise((r) => setTimeout(r, ms / pace()));
const move = (e, frames, ms, easing = 'cubic-bezier(.2,0,0,1)', fill = 'forwards') => e.animate(frames, { duration: ms / pace(), easing, fill }).finished.catch(() => {});
const films = new Map();
/** A move's film, fetched while the plan is made so the round never waits on it. */
function reel(id, mi) {
  const { film: src, at: t } = SHOW[id][mi], key = `${id}.${mi}`;
  if (!films.has(key)) {
    const v = document.createElement(/\.mp4$/.test(src) ? 'video' : 'img');
    if (v.tagName === 'VIDEO') { Object.assign(v, { muted: true, playsInline: true, loop: true, preload: 'auto' }); v.addEventListener('loadedmetadata', () => { v.currentTime = Math.min(t, v.duration * 0.6); }, { once: true }); }
    v.src = src; films.set(key, v);
  }
  return films.get(key);
}
const poses = new Map();
function pose(id, mi) { const s = poseSrc(id, SHOW[id][mi].pose); if (!poses.has(s)) { const i = new Image(); i.src = s; poses.set(s, i); } return poses.get(s); }

async function beat(b) {
  const me = cells.get(b.uid), c = [...S.you, ...S.foe].find((x) => x.uid === b.uid);
  if (b.kind === 'stunned') { me.classList.add('act'); title.innerHTML = `<p class="t-who">${c.def.title}</p><p class="t-mv">Stunned</p>`; title.className = `title ${b.side} show`; await wait(500); me.classList.remove('act'); title.className = 'title'; return; }
  const m = c.def.moves[b.move], v = reel(c.def.id, b.move), art = pose(c.def.id, b.move).cloneNode();
  await art.decode?.().catch(() => {});
  root.style.setProperty('--e', c.def.hue.energy ?? '#c9c2b8'); root.style.setProperty('--d', c.def.hue.deep ?? '#3a332c');
  const roll = el(`reel ${SHOW[c.def.id][b.move].wash ? 'wash' : ''}`), old = [...film.children];
  roll.style.cssText = `--e:${c.def.hue.energy};--d:${c.def.hue.deep}`; roll.append(v); film.append(roll);
  if (v.tagName === 'VIDEO') { v.currentTime = Math.min(SHOW[c.def.id][b.move].at, (v.duration || 1) * 0.6); v.play().catch(() => {}); }
  film.className = `film ${b.side} show`;
  const from = b.side === 'you' ? 'polygon(0 100%,100% 100%,100% 100%,0 100%)' : 'polygon(0 0,100% 0,100% 0,0 0)';
  move(roll, calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: from }, { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' }], 260, 'cubic-bezier(.2,.9,.2,1)').then(() => old.forEach((o) => o.remove()));
  title.innerHTML = `<p class="t-who">${icon(m.discipline)}${c.def.title}${b.link ? `<em class="lk">Link x${R.LINK[b.link]}</em>` : ''}</p><p class="t-mv">${m.name}</p><p class="t-ft">${m.feature}</p>`;
  title.className = `title ${b.side} ${b.i === 2 ? 'left' : 'right'} show`;
  title.style.setProperty('--x', `${$('.hold', me).getBoundingClientRect().right - root.getBoundingClientRect().left + 36}px`);
  me.classList.add('act');
  const mine = $('.hold', me).getBoundingClientRect(), R0 = root.getBoundingClientRect();
  const foe = b.target && cells.get(b.target), to = (foe ? $('.hold', foe) : $('.hold', me)).getBoundingClientRect();
  const W = Math.min(R0.width * (R0.width < 760 ? 0.94 : 0.5), 720, R0.height * 0.95), H = W * (art.naturalHeight / art.naturalWidth || 0.56);
  art.style.width = `${W}px`; cast.replaceChildren(art);
  const edge = R0.width * 0.02, keep = (x) => Math.max(edge, Math.min(R0.width - W - edge, x));
  const put = (r, s, dy = 0) => `translate(${(r.keep ? keep : Number)(r.left + r.width / 2 - R0.left - W / 2)}px,${r.top + r.height * 0.32 - R0.top - H / 2 + dy}px) scale(${s})`;
  const small = (mine.width * 1.14) / W, mid = { keep: true, left: (mine.left + to.left) / 2, width: mine.width, top: mine.top + (to.top - mine.top) * 0.5, height: mine.height }, dir = b.side === 'you' ? 1 : -1;
  foe?.classList.add('hit-me');
  me.classList.add('out');
  await move(art, [{ transform: put(mine, small) }, { transform: put(mid, 1) }], 300, 'cubic-bezier(.2,.9,.2,1)');
  if (b.kind === 'support') {
    const s = cells.get(b.uid); pop(s, { heal: `+${b.value}`, barrier: 'Guard', atkUp: 'Reach up', defUp: 'Proof up', spdUp: 'Pace up', critUp: 'Ready' }[b.effect], 'good');
    if (b.effect === 'heal') health(c, b.hp);
    if (b.effect === 'barrier') s.classList.add('guard');
    await wait(620);
  } else {
    await move(art, [{ transform: put(mid, 1) }, { transform: put(mid, 1.06, 26 * dir) }], 170, 'ease-out');
    const n = Math.max(1, Math.min(6, b.hits)), t = [...S.you, ...S.foe].find((x) => x.uid === b.target);
    for (let k = 1; k <= n; k++) {
      await move(art, [{ transform: put(mid, 1.06, 26 * dir) }, { transform: put(to, 0.86) }], n > 1 ? 80 : 120, 'cubic-bezier(.7,0,1,.6)');
      foe.classList.remove('hit'); void foe.offsetWidth; foe.classList.add('hit');
      if (!calm.matches) $('.hold', foe).animate([{ transform: `translateY(${-dir * 22}px) rotate(${dir * 3}deg)` }, { transform: `translateY(${dir * 8}px) rotate(${-dir * 1.5}deg)` }, { transform: 'none' }], { duration: 320 / pace(), easing: 'cubic-bezier(.2,.8,.2,1)' });
      const hp = k === n ? b.hp : Math.max(1, Math.round(b.before - (b.damage * k) / n));
      health(t, Math.min(b.before, hp));
      if (k === n) pop(foe, b.damage, b.matchup > 1 ? 'strong' : '', b.saved ? 'Relaunch' : b.stun ? 'Stunned' : b.guarded ? 'Guarded' : b.matchup > 1 ? 'Strong' : b.matchup < 1 ? 'Weak' : '');
      await wait(k === n ? 90 : 30);
      if (k < n) await move(art, [{ transform: put(to, 0.86) }, { transform: put(mid, 1.06, 26 * dir) }], 70);
    }
    if (b.ko) foe.classList.add('down');
    await wait(b.ko ? 520 : 380);
  }
  title.className = 'title';
  await move(art, [{ opacity: 1 }, { opacity: 0 }], 130);
  cast.replaceChildren(); if (v.tagName === 'VIDEO') v.pause();
  me.classList.remove('act', 'out'); foe?.classList.remove('hit-me', 'hit');
}
function pop(cellEl, text, cls = '', note = '') {
  const e = el(`pop-n ${cls}`, `${text}${note ? `<small>${note}</small>` : ''}`), r = $('.hold', cellEl).getBoundingClientRect(), o = root.getBoundingClientRect();
  e.style.left = `${r.left + r.width / 2 - o.left}px`; e.style.top = `${r.top + r.height * 0.36 - o.top}px`;
  root.append(e); setTimeout(() => e.remove(), 900 / pace());
}
async function fight() {
  if (busy || end.hidden === false) return;
  busy = true; hurry = 1; root.dataset.phase = 'round';
  const out = R.play(S.you, S.foe, S.yp, S.fp);
  for (const side of ['you', 'foe']) S[side].forEach((c, i) => { if (R.alive(c)) { const p = (side === 'you' ? S.yp : S.fp)[i]; reel(c.def.id, p); pose(c.def.id, p); } });
  draw();
  for (const b of out.beats) await beat(b);
  film.className = 'film'; await wait(160); film.replaceChildren();
  for (const e of cells.values()) e.classList.remove('guard');
  S.you = out.you; S.foe = out.foe;
  if (out.over) finish(out.over); else next();
}
function finish(won) {
  root.dataset.phase = 'end'; draw();
  const left = S[won].filter(R.alive);
  end.innerHTML = `<p class="t-mv">${won === 'you' ? 'You win' : 'The rival wins'}</p><p class="t-ft">${S.round} rounds. ${left.map((c) => c.def.title).join(', ')} still standing.</p><p><button type="button" class="b-go" data-do="again">Play again</button><button type="button" class="b-alt" data-do="sides">Swap sides</button></p>`;
  root.dataset.won = won; end.hidden = false; $('button', end).focus();
  for (const [i, c] of left.entries()) if (!calm.matches) $('.hold', cells.get(c.uid)).animate([{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-2deg)' }, { transform: 'none' }], { duration: 420, delay: 120 + i * 90, easing: 'cubic-bezier(.3,0,.2,1)' });
}
const DO = {
  fight, again: () => deal({ you: S.sides.you, foe: S.sides.foe, seed: (Math.random() * 1e9) | 0 }), sides: () => deal({ you: S.sides.foe, foe: S.sides.you, seed: (Math.random() * 1e9) | 0 }),
  suggest: () => { if (busy) return; const b = R.best(S.you, S.foe, S.fp); b.line.forEach((c, i) => { const j = S.you.findIndex((x) => x.uid === c.uid); if (j !== i) swap(j, i); }); S.yp = b.plan; draw(); },
};
root.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) DO[b.dataset.do](); });
addEventListener('pointerdown', () => { if (busy) hurry = 3; }); addEventListener('pointerup', () => { hurry = 1; });
addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.target.closest('button, a')) fight(); });
deal();
