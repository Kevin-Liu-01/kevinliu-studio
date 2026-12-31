// How a battle opens. First the two sides against each other, full screen, while the field is built: each trainer, the cutout of the
// card they lead with, and their three cards, which light up as each fighter is ready, over the arena's name and how far along it is.
// Then names across the bottom of the picture as the camera goes round: the arena, the trainers, the fighters.
import { play, wait } from './clock.js';
import { calm } from './gfx.js';
import * as N from './words.js';
import { $, el, esc, chips, NAMES, viewOf } from './hud.js';

const title = $('.title'), art = (/** @type {any} */ o) => `/battle/media/trainers/${o.who.id}.png`;
const shut = { player: 'inset(0 100% 0 0)', rival: 'inset(0 0 0 100%)' };

/** A flash along the bolt with sparks off it, and the whole picture knocked: the sides meeting, and the sides parting. */
function strike(/** @type {number} */ k) {
  if (calm.matches) return; const zap = $('.zap', title), tall = innerHeight > innerWidth; if (!zap) return;
  play(zap, [{ opacity: 0.95 * k }, { opacity: 0 }], 190, { fill: 'none', easing: 'ease-out' });
  play(title, [6, -5, 3, -2, 0].map((n, i) => ({ transform: `translate(${n * 2.4 * k}px, ${(i % 2 ? 1 : -1) * n * 1.3 * k}px) scale(${1 + Math.abs(n) * 0.012})` })), 260, { fill: 'none', easing: 'linear' });
  for (let i = 0; i < 18; i++) {
    const s = el('i', 'zs'), f = (i + 0.5) / 18, a = (tall ? 90 : 0) + (i % 2 ? 180 : 0) + (Math.random() - 0.5) * 70, far = 120 + Math.random() * 300 * k; title.append(s); s.style.cssText = tall ? `left:${f * 100}%;top:${55 - f * 10}%` : `left:${58 - f * 16}%;top:${f * 100}%`;
    play(s, [{ transform: `rotate(${a}deg) translateX(0) scaleX(1.4)`, opacity: 1 }, { transform: `rotate(${a}deg) translateX(${far}px) scaleX(0.1)`, opacity: 1 }], 260 + Math.random() * 260, { easing: 'cubic-bezier(.1,.7,.4,1)' }).then(() => s.remove());
  }
}
/** Before a battle. The page is printed dark, with the bolt and the bar standing, so the first one only fills them. `seen` resolves once
 * the two sides have come in from the edges and met, `lit(side, slot)` lights a card, `step(k)` moves the bar, `away()` splits the
 * picture along the bolt and shows the field. */
export function card(/** @type {{ player: any, rival: any, place: string }} */ { player, rival, place }) {
  const standing = !title.hidden && title.firstElementChild;
  if (!standing) title.innerHTML = '<div class="hf rival"></div><div class="hf player"></div><i class="bolt"></i><i class="zap"></i><b class="vs" aria-hidden="true"><i>V</i><i>S</i></b><p class="ld"><i class="ld-v"></i><b></b><span class="ld-b"><i></i></span></p>';
  title.hidden = false; delete title.dataset.go; delete title.dataset.met;
  for (const [side, o] of /** @type {[string, any][]} */ ([['player', player], ['rival', rival]])) {
    const half = $(`.hf.${side}`, title); half.style.setProperty('--t', o.who.accent); half.style.setProperty('--c', o.lead.energy);
    half.innerHTML = `<span class="hs"><i></i><i></i><i></i><i></i><i></i></span><span class="hl" style="background-image:url(${o.lead.art})"></span><i class="art" style="background-image:url(${art(o)})"></i><span class="hc">${o.team.map((/** @type {any} */ c) => (c ? `<span class="cf" style="background-image:url(${c})"></span>` : '<span class="cf bk"></span>')).join('')}</span><div class="hwd"><b>${esc(o.who.name)}</b><span>${esc(N.role(o.who.id, o.who.title))}</span></div>`;
  }
  $('.ld b', title).textContent = NAMES[place] ?? place; $('.ld-v', title).style.backgroundImage = `url(${viewOf(place)})`;
  const mine = title.firstElementChild, bar = $('.ld-b i', title), up = () => mine?.isConnected; let at = 0; bar.style.transform = 'scaleX(0.02)';
  const pics = [player, rival].flatMap((o) => [art(o), o.lead.art, ...o.team.filter(Boolean)]).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); });
  // the sides come in whole, once their pictures can be drawn, and hit each other
  const seen = Promise.race([Promise.all(pics), wait(700)]).then(async () => {
    if (!up()) return; title.dataset.met = ''; const tall = innerHeight > innerWidth, axis = tall ? 'Y' : 'X', still = calm.matches;
    if (still) { for (const e of title.querySelectorAll('.hf, .vs')) play(e, [{ opacity: 0 }, { opacity: 1 }], 200, { fill: 'none' }); return; }
    const from = (/** @type {string} */ side) => ((side === 'player') === tall ? 1 : -1) * 104;
    play($('.vs', title), [{ opacity: 0 }, { opacity: 0 }], 170, { fill: 'none' });
    await Promise.all(['player', 'rival'].map((side) => { const half = $(`.hf.${side}`, title), x = side === 'player' ? -1 : 1; for (const [i, e] of /** @type {any} */ ([...half.children].slice(1).entries())) play(e, [{ transform: `translateX(${x * (120 + i * 70)}px)` }, { transform: `translateX(${x * (120 + i * 70)}px)`, offset: 0.24, easing: 'cubic-bezier(.12,.9,.25,1)' }, { transform: `translateX(${x * -10}px)`, offset: 0.72 }, { transform: 'none' }], 560 + i * 60, { fill: 'none' }); return play(half, [{ transform: `translate${axis}(${from(side)}%)` }, { transform: 'none' }], 170, { fill: 'none', easing: 'cubic-bezier(.5,0,.9,.6)' }); }));
    if (!up()) return; strike(1);
    play($('.vs', title), [{ transform: 'scale(3.4)', opacity: 0 }, { transform: 'scale(0.86)', opacity: 1, offset: 0.55, easing: 'ease-out' }, { transform: 'scale(1.08)', offset: 0.78 }, { transform: 'none', opacity: 1 }], 300, { fill: 'none', easing: 'cubic-bezier(.5,0,.8,.6)' });
  });
  return {
    seen,
    lit(/** @type {string} */ side, /** @type {number} */ slot) { if (!up()) return; const c = $(`.hf.${side} .cf:nth-child(${slot + 1})`, title); if (c) c.dataset.on = ''; },
    step(/** @type {number} */ k) { if (up() && k > at) { at = k; bar.style.transform = `scaleX(${Math.min(1, k)})`; } },
    away() {
      if (!up()) return; title.dataset.go = ''; const tall = innerHeight > innerWidth, gone = () => { if (up()) { title.hidden = true; title.replaceChildren(); } };
      if (calm.matches) { play(title, [{ opacity: 1 }, { opacity: 0 }], 240, { fill: 'none' }).then(gone); return; }
      // it draws in, the bolt goes through it, and the two halves are thrown apart, each with its letter
      const vs = /** @type {any[]} */ ([...title.querySelectorAll('.vs i')]);
      play($('.vs', title), [{ transform: 'none' }, { transform: 'scale(0.8)' }], 110, { easing: 'ease-out' });
      play($('.ld', title), [{ opacity: 1 }, { opacity: 0 }], 110);
      wait(110).then(() => {
        if (!up()) return; strike(0.9); play($('.bolt', title), [{ transform: 'none', opacity: 1 }, { transform: `scale${tall ? 'Y' : 'X'}(3.2)`, opacity: 0 }], 200, { easing: 'ease-out' });
        for (const [i, [s, x]] of /** @type {[string, number][]} */ ([['player', -1], ['rival', 1]]).entries()) {
          const d = tall ? -x : x, go = (/** @type {number} */ n, /** @type {number} */ r) => `translate${tall ? 'Y' : 'X'}(${d * n}%) rotate(${x * r}deg)`;
          play($(`.hf.${s}`, title), [{ transform: 'none' }, { transform: go(5, 0.8), offset: 0.2, easing: 'cubic-bezier(.6,0,.9,.45)' }, { transform: go(72, 5) }], 400, { easing: 'cubic-bezier(.1,.8,.3,1)' });
          play(vs[i], [{ transform: 'none', opacity: 1 }, { transform: `translate(${x * 0.5}em, -0.12em) rotate(${x * 9}deg)`, opacity: 1, offset: 0.3 }, { transform: `translate(${x * 5}em, 0.9em) rotate(${x * 70}deg)`, opacity: 0 }], 420, { easing: 'cubic-bezier(.2,.6,.6,1)' });
        }
        wait(420).then(gone);
      });
    },
  };
}

/** A name across the bottom of the picture: the arena's, a trainer's with what they do, a fighter's with its disciplines. */
export async function name(/** @type {{ text: string, sub?: string, marks?: string[], color?: string, side?: string, big?: boolean }} */ { text, sub = '', marks = [], color = '#ffffff', side = 'player', big = false }, ms = 1200) {
  $('.arena').querySelectorAll('.intro').forEach((/** @type {any} */ o) => o.remove());
  const n = el('div', `intro ${side}${big ? ' big' : ''}`, `<i class="intro-b"></i><b>${N.fitted(text)}</b>${sub || marks.length ? `<span class="intro-s">${marks.length ? chips(marks) : ''}${esc(sub)}</span>` : ''}`); n.setAttribute('aria-hidden', 'true'); n.style.setProperty('--c', color); $('.arena').append(n);
  const x = side === 'player' ? -1 : 1;
  play($('.intro-b', n), [{ clipPath: shut[/** @type {'player' | 'rival'} */ (side)] }, { clipPath: 'inset(0)' }], 260, { easing: 'cubic-bezier(.2,.9,.3,1)' });
  for (const [i, e] of [...n.children].slice(1).entries()) play(e, [{ opacity: 0, transform: `translateX(${x * (70 + i * 40)}px)` }, { opacity: 1, transform: 'none' }], 300 + i * 60, { easing: 'cubic-bezier(.15,.9,.3,1)' });
  await wait(ms); if (!n.isConnected) return; await play(n, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${x * 60}px)` }], 180, { easing: 'ease-in' }); n.remove();
}
