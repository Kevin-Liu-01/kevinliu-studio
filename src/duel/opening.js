// How a battle opens. First the two sides against each other, full screen, while the field is built: each trainer, the cutout of the
// card they lead with, and their three cards, which light up as each fighter is ready, over the arena's name and how far along it is.
// Then names across the bottom of the picture as the camera goes round: the arena, the trainers, the fighters.
import { play, wait } from './clock.js';
import * as N from './words.js';
import { $, el, esc, chips, NAMES, viewOf } from './hud.js';

const title = $('.title'), art = (/** @type {any} */ o) => `/battle/media/trainers/${o.who.id}.png`;
const shut = { player: 'inset(0 100% 0 0)', rival: 'inset(0 0 0 100%)' };

/** Before a battle. The page is printed with its two sides and the bar standing, so the first one only fills them. `seen` resolves once
 * its pictures are there, `lit(side, slot)` lights a card, `step(k)` moves the bar, `away()` parts the sides and shows the field. */
export function card(/** @type {{ player: any, rival: any, place: string }} */ { player, rival, place }) {
  const standing = !title.hidden && title.firstElementChild;
  if (!standing) title.innerHTML = '<div class="hf rival"></div><div class="hf player"></div><i class="bolt"></i><b class="vs" aria-hidden="true">VS</b><p class="ld"><i class="ld-v"></i><b></b><span class="ld-b"><i></i></span></p>';
  title.hidden = false; delete title.dataset.go;
  for (const [side, o] of /** @type {[string, any][]} */ ([['player', player], ['rival', rival]])) {
    const half = $(`.hf.${side}`, title), x = side === 'player' ? -1 : 1; half.style.setProperty('--t', o.who.accent); half.style.setProperty('--c', o.lead.energy);
    half.innerHTML = `<span class="hl" style="background-image:url(${o.lead.art})"></span><i class="art" style="background-image:url(${art(o)})"></i><span class="hc">${o.team.map((/** @type {any} */ c) => (c ? `<span class="cf" style="background-image:url(${c})"></span>` : '<span class="cf bk"></span>')).join('')}</span><div class="hwd"><b>${esc(o.who.name)}</b><span>${esc(N.role(o.who.id, o.who.title))}</span></div>`;
    for (const e of half.children) e.style.opacity = '0';
    if (!standing) play(half, [{ transform: `translateX(${x * 40}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 320, { fill: 'none' });
  }
  $('.ld b', title).textContent = NAMES[place] ?? place; $('.ld-v', title).style.backgroundImage = `url(${viewOf(place)})`;
  const mine = title.firstElementChild, bar = $('.ld-b i', title), up = () => mine?.isConnected; let at = 0; bar.style.transform = 'scaleX(0.02)';
  const pics = [player, rival].flatMap((o) => [art(o), o.lead.art, ...o.team.filter(Boolean)]).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); });
  // each side comes in whole, once its pictures can be drawn
  const seen = Promise.race([Promise.all(pics), wait(700)]).then(() => { if (!up()) return; for (const side of ['player', 'rival']) for (const [i, e] of /** @type {any} */ ([...$(`.hf.${side}`, title).children].entries())) { e.style.opacity = ''; play(e, [{ transform: `translateX(${(side === 'player' ? -1 : 1) * (90 + i * 30)}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 320 + i * 50, { fill: 'none', easing: 'cubic-bezier(.15,.9,.3,1)' }); } });
  return {
    seen,
    lit(/** @type {string} */ side, /** @type {number} */ slot) { if (!up()) return; const c = $(`.hf.${side} .cf:nth-child(${slot + 1})`, title); if (c) c.dataset.on = ''; },
    step(/** @type {number} */ k) { if (up() && k > at) { at = k; bar.style.transform = `scaleX(${Math.min(1, k)})`; } },
    away() {
      if (!up()) return; title.dataset.go = ''; const tall = innerHeight > innerWidth;
      for (const [s, x] of /** @type {[string, number][]} */ ([['player', -1], ['rival', 1]])) play($(`.hf.${s}`, title), [{ transform: 'none' }, { transform: `translate${tall ? 'Y' : 'X'}(${(tall ? -x : x) * 2}%)`, offset: 0.22, easing: 'cubic-bezier(.7,0,.9,.5)' }, { transform: `translate${tall ? 'Y' : 'X'}(${(tall ? -x : x) * 64}%)` }], 460, { easing: 'linear' });
      play($('.bolt', title), [{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], 200);
      play($('.vs', title), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(2.4)' }], 260, { easing: 'ease-in' }); play($('.ld', title), [{ opacity: 1 }, { opacity: 0 }], 160);
      wait(470).then(() => { if (up()) { title.hidden = true; title.replaceChildren(); } });
    },
  };
}

/** A name across the bottom of the picture: the arena's, a trainer's with what they do, a fighter's with its disciplines. */
export async function name(/** @type {{ text: string, sub?: string, marks?: string[], color?: string, side?: string, art?: string, big?: boolean }} */ { text, sub = '', marks = [], color = '#ffffff', side = 'player', art: cut = '', big = false }, ms = 1200) {
  $('.arena').querySelectorAll('.intro').forEach((/** @type {any} */ o) => o.remove());
  const n = el('div', `intro ${side}${big ? ' big' : ''}`, `<i class="intro-b"></i>${cut ? `<span class="intro-a" style="background-image:url(${cut})"></span>` : ''}<b>${N.fitted(text)}</b>${sub || marks.length ? `<span class="intro-s">${marks.length ? chips(marks) : ''}${esc(sub)}</span>` : ''}`); n.setAttribute('aria-hidden', 'true'); n.style.setProperty('--c', color); $('.arena').append(n);
  const x = side === 'player' ? -1 : 1;
  play($('.intro-b', n), [{ clipPath: shut[/** @type {'player' | 'rival'} */ (side)] }, { clipPath: 'inset(0)' }], 260, { easing: 'cubic-bezier(.2,.9,.3,1)' });
  for (const [i, e] of [...n.children].slice(1).entries()) play(e, [{ opacity: 0, transform: `translateX(${x * (70 + i * 40)}px)` }, { opacity: 1, transform: 'none' }], 300 + i * 60, { easing: 'cubic-bezier(.15,.9,.3,1)' });
  await wait(ms); if (!n.isConnected) return; await play(n, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${x * 60}px)` }], 180, { easing: 'ease-in' }); n.remove();
}
