// The gallery, the ui lane's: state, keys, the dock, team logic and the inspection's content. Every card
// is face up at first paint (the HTML is prerendered); this file adds state and wiring, and rituals.js
// writes each print's transform, opacity and shader uniforms. Every answer lands on the next paint (Kevin, 12-10: "make
// every single operation ... 100x faster"):
//   hover     the card rises 4 px out of its pocket and tilts toward the hand; its finish answers
//   lift      a click, Enter or Space: the lens opens with the card over its whole world
//   flip      F, or a click, Enter or Space on the inspected card
//   team      A, the dock's wells, or a drag onto the dock; a refused card says why
//   pack      the pack tile or an empty well: its three cards join at once (a drag tears it with the hand)
//   rival     your third card forms the rival
//   play      the battle opens (prerendered once both teams exist)
// Esc, a click outside or a second press ends a tear; reduced motion takes the same path.
(function () {
  'use strict';
  const { RULES, FIGHTERS, Engine, Ground, Motion: M, ART, MARKUP } = globalThis;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const F = Object.fromEntries(FIGHTERS.map((f) => [f.id, f]));
  const SIZE = RULES.team.size, BUDGET = RULES.team.budget;
  const KS = ART.places(FIGHTERS);
  const params = new URLSearchParams(location.search);
  const BATTLE = new URL($('meta[name="battle"]').content, document.baseURI).href;
  // The cards that battle holds, with its own costs and budget (tools/agents.mjs reads its roster at build). A pack
  // and the rival's deal draw only those, and a team holding a card it does not hold yet keeps Play held, so Play
  // never opens a battle with other teams than the dock's. Without the tag every card plays.
  const HOLDS = (() => {
    const m = $('meta[name="battle-roster"]');
    if (!m) return null;
    const o = { budget: Infinity, cost: {} };
    for (const t of m.content.trim().split(/\s+/)) { const [k, v] = t.split(':'); if (k === 'budget') o.budget = Number(v); else o.cost[k] = Number(v); }
    return o;
  })();
  const inBattle = (id) => !HOLDS || id in HOLDS.cost;
  const battleTakes = (ids) => !HOLDS || (ids.every(inBattle) && ids.reduce((a, id) => a + HOLDS.cost[id], 0) <= HOLDS.budget);
  const unheld = () => [...S.you, ...S.rival].filter((id) => !inBattle(id)); // the cards in either team it does not hold
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const phoneQ = matchMedia('(max-width: 639px)');
  const RM = () => M.RM;
  // the last hand used: a lens opened from the keyboard puts focus on the card, one opened by pointer
  // keeps it on the dialog itself, so a click never draws a ring
  let viaKeys = false, downOn = null;
  // the lens moves focus itself (G.opened, G.stepped, wakeClosed) without scrolling the page
  const focusQuiet = (el) => el.focus({ preventScroll: true });
  // a refused card's reason holds on the dock until the next press or key (refuse)
  const unrefuse = () => { const d = $('.dock'); if (d && d.dataset.refused) delete d.dataset.refused; };
  addEventListener('keydown', () => { viaKeys = true; unrefuse(); }, true);
  addEventListener('pointerdown', (e) => { viaKeys = false; downOn = e.target; unrefuse(); }, true);
  // A click acts only where its press began. A tap's click is hit-tested after its pointerup, so it lands on
  // whatever that pointerup just put under the finger: the pack's packet on the stage, the lens over the card,
  // the lens's own Add To Team. A pointer's click that lands outside the element its press began on is
  // swallowed here, once, for every handler; a mouse's click always lands on an ancestor of its press, and a
  // click from the keyboard or from script carries no press.
  addEventListener('click', (e) => {
    if (!e.isTrusted || e.detail === 0 || !downOn || !downOn.isConnected || e.target.contains(downOn)) return;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
  // one status line for the page and one inside the inspect dialog (aria-modal): a message goes where focus is. The
  // messages of one task go out as one line, written before the next paint (a pack says its cards and the rival together);
  // a line that repeats the last one takes or drops a trailing no-break space, so it changes and is read again.
  const status = $('#status'), insStatus = $('#ins-status');
  let sayQ = [];
  const say = (text) => {
    sayQ.push(text);
    if (sayQ.length > 1) return;
    queueMicrotask(() => {
      const s = insStatus && root.classList.contains('inspecting') ? insStatus : status;
      let line = sayQ.join('. ');
      sayQ = [];
      if (s.textContent === line) line += ' ';
      status.textContent = ''; if (insStatus) insStatus.textContent = '';
      s.textContent = line;
    });
  };
  // Sound (r4/sound INTEGRATION.md 2): each moment that sounds sends one 'cue' event on the document from inside the
  // handler of the input that caused it, so the page's sound boot plays it at the input; the cards hold no player. The
  // detail is { id, el, card, cost }: el places the cue left or right, card names a card's own lift.
  const cue = (id, el, o) => document.dispatchEvent(new CustomEvent('cue', { detail: { id, el: el || null, ...o } }));
  const and = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1));
  const { clamp } = M;
  const optsOf = (id) => ({ pass: ART.passOf(F[id].cost), k: KS[id], subject: ART.subjectOf(id) });
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  // the inspection art: media.gen.js names the large file of whichever work leads (art.js FRAME); a card
  // prints its rest file, and the lens, the pack and the entry swap in this one above 280 css px
  const MEDIA = ((globalThis.MEDIA || {}).media) || {};
  // the subject's large cut (media.gen.js pop.hi, from art/pop/<id>.json); a card without one keeps its round-3 art
  const hiOf = (id) => { const m = MEDIA[id] || {}, v = m.pop || m[ART.FRAME[id] && ART.FRAME[id].kind === 'window' ? 'window' : 'object']; return (v && v.hi) || null; };

  // ---------- state ----------
  const S = { you: [], rival: [], seed: Number(params.get('seed')) || ((Date.now() % 99991) + 1), packs: 0 };
  const cost = (id) => F[id].cost;
  const spent = (ids = S.you) => ids.reduce((a, id) => a + cost(id), 0);
  const fits = (id) => S.you.length < SIZE && spent() + cost(id) + (SIZE - S.you.length - 1) <= BUDGET;
  const titleOf = (id) => F[id].title;
  const TITLE0 = document.title;
  const retitle = () => { const c = history.state && history.state.card; document.title = c && F[c] ? `${F[c].title} | ${TITLE0}` : TITLE0; };
  // G is what rituals.js reads: the state, the cards and the team functions. G.ritual is a pack's tear while the hand
  // drives it ({ finish(), reverse() }), or null.
  const G = { S, SIZE, BUDGET, $, $$, say, cue, and, cost, optsOf, rectOf, titleOf, spent, ritual: null };
  // ---------- mode, theme, pause ----------
  // ui.css: the machine view takes the human view's place in the document (display), as at 1b374cf6; the human view's
  // grounds sleep under it (no frame is drawn) and keep their canvases (Ground.keep), so Human draws them on its first frame
  function setMode(mode) {
    const machine = mode === 'machine';
    root.dataset.mode = mode;
    Ground.keep = machine;
    Ground.asleep = machine;
    try { localStorage.setItem('ill-mode', mode); } catch (e) {}
    $$('[data-mode-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeSet === mode)));
    $$('.seg').forEach((s) => s.style.setProperty('--i', machine ? 1 : 0));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-mode-set]');
    if (!b) return;
    cue('ui.mode', b);
    setMode(b.dataset.modeSet);
  });
  setMode(root.dataset.mode || 'human');
  const pauseBtn = $('#pause');
  function setPaused(on, save) {
    const p = on || RM();
    pauseBtn.setAttribute('aria-pressed', String(p));
    Ground.paused = p;
    if (save) try { localStorage.setItem('ill-pause', on ? '1' : '0'); } catch (e) {}
  }
  pauseBtn.addEventListener('click', () => { cue('ui.toggle', pauseBtn); setPaused(pauseBtn.getAttribute('aria-pressed') !== 'true', true); });
  setPaused('paused' in root.dataset);

  // ---------- the rituals ----------
  const R = globalThis.Rituals(G);
  const { printOf, write, aim, rest } = R;
  const I = R.I;

  // ---------- cards ----------
  const cards = {};
  G.cards = cards;
  const tiles = $$('.wall > .pocket > :first-child');
  // Every copy of a card (a well, the pack, the lens, a share frame) is cut from the card as it was printed,
  // kept before any script touched it, so no copy carries a ritual's passing state: the lift's hidden card,
  // a tilt, a sleeve, a lens's art.
  const prints = {};
  function copyOf(id) {
    const el = prints[id].cloneNode(true);
    for (const a of ['id', 'role', 'tabindex', 'aria-label', 'aria-describedby', 'aria-keyshortcuts']) el.removeAttribute(a);
    el.setAttribute('aria-hidden', 'true');
    $$('.sr', el).forEach((n) => n.remove());
    // the loading state (markup.js ARRIVE): a copy shows its pictures as its wall card does, so a copy of a card whose
    // art is in never shows the preview, and a copy of one still waiting shows it until its own pictures arrive
    if (cards[id] && cards[id].el.hasAttribute('data-in')) el.setAttribute('data-in', ''); else el.removeAttribute('data-in');
    return el;
  }
  // The art a copy prints: the rest cut serves a 360 css px card at 2x (720 device px); a copy drawn wider
  // than that on this screen takes the large cut, so no copy decodes more pixels than it shows.
  // A pop-out's rest cut is lw px across its box: it serves the card until the box draws wider than that.
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const restPx = (id) => { const p = (MEDIA[id] || {}).pop; return p ? p.lw / (p.box[2] - p.box[0]) : 720; };
  const cutFor = (id, w) => (w * DPR > restPx(id) ? hiOf(id) : null);
  // a copy drawn at w css px takes the large cut where it needs one, its subject's glow with it (media.gen.js pop.glow);
  // late: once both have decoded, so the copy never shows a blank subject
  // The subject's cut ladder, once media.gen.js carries it (pop.cuts: lw/4 and lw/2 beside the rest and hi cuts, energy
  // ex.4): a copy takes the smallest that covers its drawn device px, so every copy of a subject draws from a file one to
  // two times its size, one decode on every path. A copy cut from the wall carries the wall's srcset, which wins over src,
  // so the copy's srcset goes when its src is set. Without a ladder (pixel art, or before the art lands) it is cutFor.
  const cutOf = (id, w) => {
    const p = (MEDIA[id] || {}).pop;
    if (!p || p.pixel || !Array.isArray(p.cuts) || !p.cuts.length) return cutFor(id, w);
    const d = w * DPR, k = restPx(id);
    for (const [f, src] of p.cuts) if (d <= k * f) return src;
    return d <= k ? p.src : p.hi;
  };
  // A picture the card families own (EX.md 23, design/card.js: a hero, .pop[data-hero], or any subject that is not one of
  // media.gen.js's own files for its card) is never swapped for the media's cut: a copy takes the smallest file of the
  // picture's own srcset that covers its drawn device px (the card's w times the subject box's share of it), else keeps
  // what it prints. ownSet(img) lists [url, px wide] from the srcset, or null for the media's own picture.
  const mediaFiles = (id) => { const p = (MEDIA[id] || {}).pop || {}; return new Set([p.src, p.hi, ...((p.cuts || []).map((c) => c[1]))].filter(Boolean)); };
  function ownSet(img, id) {
    const pop = img && img.closest('.pop');
    if (!img || (!(pop && pop.hasAttribute('data-hero')) && mediaFiles(id).has(img.getAttribute('src')))) return null;
    return (img.getAttribute('srcset') || '').split(',').map((s) => s.trim().split(/\s+/)).filter((x) => x[0] && /w$/.test(x[1] || '')).map(([u, w]) => [u, parseFloat(w)]).sort((a, b) => a[1] - b[1]);
  }
  // the file a subject img takes when its card draws w css px wide, or null to keep it
  function srcFor(img, id, w) {
    const own = ownSet(img, id);
    if (!own) return cutOf(id, w);
    if (!own.length) return null;
    const box = img.closest('.pop'), share = box ? (parseFloat(box.style.width) || 100) / 100 : 1, d = w * share * DPR;
    return (own.find(([, pw]) => pw >= d) || own[own.length - 1])[0];
  }
  function toHi(el, id, w, late) {
    const img = $('img.art, .art > img', el), src = srcFor(img, id, w);
    if (!src) return;
    const own = !!ownSet(img, id), g = !own && cutFor(id, w) && (((MEDIA[id] || {}).pop || {}).glow || {}).hi, glw = g && $('.face > img.glw', el);
    // a storyboard's earlier panels (design/card.js, .sb > .sbp) are cut from the same picture: they take the same file
    const was = img && img.getAttribute('src'), panels = was ? $$('.sb > .sbp > img', el).filter((i) => i.getAttribute('src') === was) : [];
    if (img && was === src && !img.hasAttribute('srcset') && !glw) return;
    const set = () => { if (img) { img.removeAttribute('srcset'); img.src = src; } for (const i of panels) { i.removeAttribute('srcset'); i.src = src; } if (glw) { glw.removeAttribute('srcset'); glw.src = g; } };
    // a copy that takes a cut not yet decoded shows its preview until the cut arrives (markup.js ARRIVE), never a blank subject;
    // a late one keeps the cut it has until its new one is decoded, unless that one was decoded ahead (warmCard)
    if (!late || (ahead.has(src) && (!glw || ahead.has(g)))) { set(); if (img && !img.complete && $('.en > .pv', el)) { el.removeAttribute('data-in'); if (globalThis.Arrive) Arrive.check(el); } if (img) img.decode().catch(() => {}); return; }
    const load = (u) => { const i = new Image(); i.src = u; return i.decode(); };
    Promise.all([load(src), ...(glw ? [load(g)] : [])]).then(() => { if (el.isConnected) set(); }).catch(() => {});
  }
  // The rim bake (design/card.js, tools/bake-rims.mjs): a card at rest prints its rim from the set's atlas, struck data-bake
  // px wide. One drawn wider than that on this screen (the lens, a wide sheet) takes its frame's SVGs back, the frame it
  // shows (data-bd), so no rim is drawn more than 1.15 times its file at up to 2x (a phone's 333 css px wall card at dpr 2
  // keeps the bake: engineer ex8); its print's streaks are read again. DPR is capped at 2 here as for the art's cuts, so
  // a 3x phone's wall card (1,000 device px) draws the 600 px strike up to 1.67 times its size: the trade keeps a phone's
  // first load at the base copy's requests and a twelfth of its nodes (engineer ex9 measured it; recorded, not hidden).
  // The lens's rim warmed before the lift (craft ex9: the lens printed the 600 px bake 1.87 times enlarged for 17 to 28
  // frames, then sharpened at idle): a hand on a wall card, or focus on it, fetches and decodes its primary frame's SVG
  // files; once they are in, the lens builds its copy with the SVG rim before the copy is in the page, so its first
  // frame is sharp and no swap lands in a lift frame. A lens opened before they are in swaps at idle, as before.
  // Each SVG is warmed once a visit (svgs, by its url and fetch mode) and its Image let go once decoded, as at 1b374cf6:
  // Blink parses every SVG image into a document of its own, so a held Image held its document (fix3 review: live
  // documents 157 against 83 at 1b374cf6 after 52 opens, RSS 1774 against 1503 MB), and a warm copy made again parsed
  // another (review 2: 611 Images over 242 urls in 26 opens). A file is warmed once; its document lives as long as a
  // card that draws it.
  const warm = {}, svgs = new Map();
  // Where requestIdleCallback is missing (WebKit, iOS Safari) an SVG image is parsed on the main thread, and the idle
  // fallback's 100 ms gate let the warm queue parse them between a scroll's steps (review 3: WebKit scroll settled 208 to
  // 290 ms, more frames overrun): there the warm work waits for a hand off the screen and 250 ms with no scroll, and an
  // SVG goes one to a slice (W-P15)
  const RIC = !!globalThis.requestIdleCallback;
  let lastMove = -Infinity, touching = 0;
  if (!RIC) {
    const moved = () => { lastMove = performance.now(); };
    for (const k of ['scroll', 'wheel', 'touchmove']) addEventListener(k, moved, { capture: true, passive: true });
    addEventListener('touchstart', (e) => { touching = e.touches.length; moved(); }, { capture: true, passive: true });
    for (const k of ['touchend', 'touchcancel']) addEventListener(k, (e) => { touching = e.touches.length; moved(); }, { capture: true, passive: true });
  }
  const calm = (f) => {
    if (RIC) { M.idle(f); return; }
    const wait = () => { const t = 250 - (performance.now() - lastMove); if (touching || t > 0) setTimeout(wait, Math.max(50, t)); else M.idle(f); };
    wait();
  };
  const warmSvg = (u, cors) => {
    const k = (cors ? 'c ' : 'i ') + u;
    if (!svgs.has(k)) { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.src = u; svgs.set(k, i.decode().catch(() => {})); }
    return svgs.get(k);
  };
  // a card that moves away stops its unfinished warm (a WebKit phone's, a file a slice); a finished one stays done
  function unwarm(id) {
    for (const key of Object.keys(warm)) {
      if (key !== id && !key.startsWith(id + '|')) continue;
      const w = warm[key];
      if (w.done) continue;
      delete warm[key];
      w.gone = true;
    }
  }
  // warmRim(id, label): a frame printing's files (EX.md 25) warm under their own key; the primary under the card's id.
  // queued: from the warm queue, so calm (a hand's press or focus warms at once)
  function warmRim(id, label, queued) {
    const key = label ? id + '|' + label : id;
    if (warm[key] || !globalThis.FRAMES || !prints[id]) return;
    warm[key] = { done: false };
    const t = prints[id].cloneNode(true);
    if (!FRAMES.apply(t, id, label || t.dataset.bd || FRAMES.primary(id))) return;
    // innerHTML serialises a style's url("…") as url(&quot;…&quot;) (collector ex10: the two trim cards asked for
    // '&quot;borders/…' and got a 404), so the entities are decoded before the urls are read. A CSS mask is fetched in
    // CORS mode, so its warm copy is too, or it would be fetched again; an <img> is fetched without.
    const html = t.innerHTML.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const urls = [...new Set([...html.matchAll(/(src="|url\(["']?)([^"')]+\.svg[^"')]*)/g)].map((m) => (m[1] === 'src="' ? 'i' : 'c') + ' ' + m[2]))];
    const w = warm[key];
    const one = (u) => (w.gone ? null : warmSvg(u.slice(2), u[0] === 'c'));
    w.p = (RIC || !queued ? Promise.all(urls.map(one))
      : urls.reduce((p, u) => p.then(() => new Promise((r) => calm(r))).then(() => one(u)), Promise.resolve())).then(() => { w.done = !w.gone; });
  }
  // What an open shows is fetched and decoded before it: once the page's boxes are read (measure), one card per idle
  // period, each card a phone's screen shows gets the cut its lens copy takes (warmCut), and a mouse's or a key's card
  // gets it with its frame SVGs (warmRim) when a hand or focus reaches it, so a lens opens with its sharp rim and its own
  // cut in its first frame and no picture arrives after the press. A desktop's queue warmed the cut of every card within
  // half a screen of the view, which held 14 to 19 decoded lens cuts from the load (renderer RSS 426 against 265 MB at
  // 1b374cf6 at 1440, the whole difference; refix/tools/rssinv.mjs), where a pointer that hovers names the one it opens
  // a few hundred ms before its press. An open lens's two neighbours (the arrows' steps) and its other art printings are warmed as it opens; a frame
  // printing's SVGs warm when a hand or focus reaches its button. The cuts stay referenced here while their card is near,
  // so their decodes are kept; a card that moves away gives them back (release), so the page holds a screen's worth of
  // decoded cuts, never the whole set's (all 26 held went from 140 to 385 live documents and 1.6 to 2.0 GB over 78 opens,
  // review 12-11). The queue starts once the first screen's grounds are drawn, so it never competes with the load.
  const ahead = new Set(), held = new Map(), aheadOf = new Map();
  const keep = (id, i, u) => {
    if (!held.has(id)) held.set(id, []);
    held.get(id).push(i);
    if (u) { if (!aheadOf.has(id)) aheadOf.set(id, new Set()); aheadOf.get(id).add(u); }
  };
  const pending = new Map();
  function decodeAhead(u, id) {
    if (!u || ahead.has(u)) return Promise.resolve();
    if (pending.has(u)) return pending.get(u);
    const i = new Image();
    i.decoding = 'async';
    i.src = u;
    keep(id, i, u);
    const p = i.decode().then(() => { if (held.has(id)) ahead.add(u); }, () => {}).finally(() => pending.delete(u));
    pending.set(u, p);
    return p;
  }
  function release(id) {
    unwarm(id);
    for (const k of artWarmed) if (k.startsWith(id + '|')) artWarmed.delete(k);
    if (!held.has(id)) return;
    held.delete(id);
    for (const u of aheadOf.get(id) || []) ahead.delete(u);
    aheadOf.delete(id);
  }
  function warmCut(el, id) {
    const w = lensAt && lensAt.w, img = el && $('img.art, .art > img', el);
    if (!w || !img) return;
    decodeAhead(srcFor(img, id, w), id);
    if (!ownSet(img, id) && cutFor(id, w)) decodeAhead((((MEDIA[id] || {}).pop || {}).glow || {}).hi, id);
  }
  // the cards near the view (an observer on each pocket) and the lens's own three; a queue warms one card per idle period
  const near = new Set();
  let lensNear = new Set(), warmQ = [], warming = false;
  const wanted = (id) => near.has(id) || lensNear.has(id);
  // the screen's grounds are drawn (as tools' load probe reads them), or the page is six seconds old
  const groundsUp = () => {
    const Gd = globalThis.Ground;
    if (performance.now() > 6000 || !Gd || !Gd.surfaces || document.documentElement.hasAttribute('data-nogpu')) return true;
    for (const x of Gd.surfaces.values()) if (x.seen && !x.painted) return false;
    return true;
  };
  function warmNext() {
    if (!lensAt) { warming = false; return; } // measure() starts the queue again once the lens's width is known
    if (!groundsUp()) { setTimeout(() => M.idle(warmNext), 100); return; }
    const id = warmQ.shift();
    if (!id) { warming = false; return; }
    // the queue warms SVG rims for the lens's steps alone; a wall card's warms on intent (a hover, a focus, a press), as
    // at 1b374cf6: warmed for every near card, their parsed documents held 66 to 89 SVG Images from the load (live
    // documents 160 against 84 over 52 opens, RSS +280 MB) and cost a WebKit phone's scroll (W-P15, W-P17)
    if (wanted(id)) { if (lensNear.has(id)) warmRim(id, undefined, true); if (COARSE.matches || lensNear.has(id)) warmCut(prints[id], id); }
    calm(warmNext);
  }
  function warmSoon(id) {
    warmQ.push(id);
    if (!warming && lensAt) { warming = true; calm(warmNext); }
  }
  function warmLens(id) {
    const order = FIGHTERS.map((f) => f.id), i = order.indexOf(id), n = order.length;
    const now = new Set([id, order[(i + 1) % n], order[(i + n - 1) % n]]);
    for (const x of lensNear) if (!now.has(x)) letGo(x);
    lensNear = now;
    for (const x of now) if (x !== id) warmSoon(x);
    const P = PR && PR.of(id);
    // a phone warms each other art printing's cut as its lens opens; a mouse's or a key's screen warms one as the hand or
    // focus reaches its button (warmArtBtn), as a frame printing's SVGs do: warmed at every open, the other printings'
    // cuts were the rest of a desktop's renderer RSS over its opens (20 opens: 840 against 637 MB at 1b374cf6, 13 more
    // decoded cuts; refix/tools/resdiff.mjs, rssinv.mjs)
    if (P && P.length > 1 && COARSE.matches) M.idle(() => {
      if (!lensNear.has(id)) return;
      for (const p of P.slice(1)) warmArt(id, p.label);
    });
  }
  // a printing's cut only, from a copy of the subject's box alone: a whole card's copy fetched its effect's SVG (a
  // document Blink keeps for the visit: 28 more over 26 opens, the fix3 review's live documents 157 against 83 at
  // 1b374cf6), and its poster, with sizes, stayed held by the page's viewport listeners (live nodes still growing)
  const artWarmed = new Set();
  function warmArt(id, label) {
    const pop = $('.pop', prints[id]);
    if (!pop || artWarmed.has(id + '|' + label)) return;
    artWarmed.add(id + '|' + label);
    const t = document.createElement('div');
    t.append(pop.cloneNode(true));
    PR.apply(t, id, label);
    warmCut(t, id);
  }
  function unwarmLens() { for (const x of lensNear) letGo(x); lensNear = new Set(); }
  // a card the lens no longer wants keeps its cut and its rim while it is near: a rim dropped and warmed again parses
  // another document each time (52 opens: live nodes 57k to 105k)
  function letGo(x) { if (!near.has(x)) release(x); }
  // On a touch screen a wall card keeps its baked rim at any drawn width (Kevin, 12-01: "add borders", the frames on every
  // screen): the atlas is one flat raster, where the SVG rim is a masked stack per card that WebKit composites (about 250
  // MB over a phone's wall, the 11-08 "desktop-only frames" read). A 3x phone draws the 600 px strike up to 1.75 times
  // its size; the lens and a card's own page still take the SVGs
  const COARSE = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : { matches: false };
  function unbake(el, w) {
    if (COARSE.matches && el && el.closest('.wall')) return;
    const rim = el && $('.rim[data-bake]', el), fx = el && $('.fx.dzfx[data-fx]', el);
    if ((!rim && !fx) || !(w * DPR > (rim ? +rim.dataset.bake : 600) * 1.15)) return;
    if (fx) { fx.innerHTML = `<img src="${fx.dataset.fx}" alt="" draggable="false">`; delete fx.dataset.fx; }
    const id = el.dataset.id;
    if (!rim || !globalThis.FRAMES || !FRAMES.apply(el, id, el.dataset.bd || FRAMES.primary(id))) return;
    const c = cards[id];
    if (c && c.el === el) c.spec = $$('.rim .spec, .gl > .tw', el);
  }
  $$('.wall .card').forEach((el, i) => {
    const id = el.dataset.id;
    prints[id] = el.cloneNode(true);
    const c = printOf(el, id);
    Object.assign(c, { id, i, f: F[id], pocket: el.parentElement, canvas: $('canvas.ground', el) });
    cards[id] = c;
  });
  if (typeof IntersectionObserver === 'function') {
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        const id = e.target.dataset.id;
        if (e.isIntersecting) { if (!near.has(id)) { near.add(id); warmSoon(id); } }
        else if (near.delete(id) && !lensNear.has(id)) release(id);
      }
    }, { rootMargin: COARSE.matches ? '0px' : '50% 0px' }); // a phone warms what its screen shows (W-P15)
    for (const c of Object.values(cards)) io.observe(c.el);
  }
  // The subjects take their cut by their own drawn width (the cut ladder, markup.js pop() with sizes): the page prints
  // the gallery's own width formula as sizes (build.mjs GALLERY_SIZES), so the first fetch is the cut each screen draws,
  // and a card drawn at any other width (a resize, or a sheet or probe that moves or clones cards onto <body>, as
  // tools/wall.mjs and tools/shots-ex.mjs do) gets its own, so no cut is ever drawn larger than its file. A copy a
  // ritual cuts from the wall drops its srcset (toHi); one that keeps it (a dock well) is drawn smaller than its file.
  // The observer only reads: each new sizes is written on the next frame, outside its callback, so a write that moves a box
  // it watches is seen on that frame's own delivery and never left undelivered (engineer ex6: 'ResizeObserver loop
  // completed with undelivered notifications' fired in 5 of 13 contexts while the callback wrote sizes itself).
  if (typeof ResizeObserver === 'function') {
    const want = new Map();
    let raf = 0;
    const flush = () => { raf = 0; for (const [img, v] of want) if (img.isConnected && img.getAttribute('sizes') !== v) img.setAttribute('sizes', v); want.clear(); };
    const wide = new Map();
    let wraf = 0;
    const unbakeAll = () => { wraf = 0; for (const [el, w] of wide) if (el.isConnected) unbake(el, w); wide.clear(); };
    const ro = new ResizeObserver((es) => {
      for (const e of es) {
        if (e.target.classList.contains('card')) { wide.set(e.target, e.contentRect.width); continue; }
        const img = e.target.tagName === 'IMG' ? e.target : e.target.firstElementChild, w = Math.ceil(e.contentRect.width);
        if (img && img.hasAttribute('srcset') && w > 0 && img.getAttribute('sizes') !== w + 'px') {
          want.set(img, w + 'px');
          // a storyboard's panels draw the subject's picture at its width: they keep its sizes, so both choose one file
          if (e.target.classList.contains('pop')) for (const q of e.target.closest('.card').querySelectorAll('.sb > .sbp > img[srcset]')) want.set(q, w + 'px');
        }
      }
      if (want.size && !raf) raf = requestAnimationFrame(flush);
      if (wide.size && !wraf) wraf = requestAnimationFrame(unbakeAll);
    });
    // the posters and the front effects' posters take their rung the same way (the poster ladder, markup.js): each box's
    // first child is its picture; a card with a baked rim is watched for a draw wider than its bake
    const watch = (n) => {
      for (const img of n.querySelectorAll('.pop > img[srcset], .en > img.poster[srcset], .fx > img[srcset]')) ro.observe(img.parentElement);
      // the glow's half (markup.js glow()) is no box's first child: the glow is watched itself, at its own drawn width
      for (const img of n.querySelectorAll('.face > img.glw[srcset]')) ro.observe(img);
      for (const b of n.querySelectorAll('.card .rim[data-bake], .card .fx[data-fx]')) ro.observe(b.closest('.card'));
    };
    watch(document);
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) watch(n); }).observe(document.body, { childList: true });
  }

  function labelOf(id) {
    const mine = S.you.includes(id), theirs = S.rival.includes(id);
    return `${titleOf(id)}, ${cost(id)} ink${cost(id) > 1 ? 's' : ''}${mine ? ', in your team' : theirs ? ', in their team' : ''}`;
  }

  // Each pocket's box on the page and each print's size are read at idle, after boot and after a resize, so a
  // hover's first frame reads no layout: the input that starts a hover already pays for its hit test and its
  // :hover restyle, and a read there forced the page's style and layout on top (5 ms of 60 with the CPU
  // slowed 6x). Until the read lands, the hover reads the box itself.
  // The same read takes each card's own box and the closed lens's (it stays laid out, unseen), so a lift, a step and a
  // close read no layout in their frames: where the card stands and where the lens holds it are known.
  let measuredAt = -1, lensAt = null;
  const measure = () => {
    const y = scrollY;
    for (const c of Object.values(cards)) {
      const r = rectOf(c.pocket), e = rectOf(c.el);
      c.home = { x: r.x, y: r.y + y, w: r.w, h: r.h };
      c.at = { x: e.x, y: e.y + y, w: e.w, h: e.h };
      R.measure(c);
    }
    lensAt = ins.hidden ? rectOf(insCard) : null;
    snapDock();
    measuredAt = innerWidth; sy = y;
    if (!warming && warmQ.length && lensAt) { warming = true; calm(warmNext); }
  };
  // The dock centres itself by translate: -50%, and its width is its Play cell's text, a fraction of a px (526.48 at
  // 1440), so every well card stood at x.26 and printed resampled (E6b: Turboslide's 50 px well card matched 98.9% of
  // its own pixels). Read at idle with the other boxes, the centring is written in whole px, so a well's card stands on
  // the device grid at scale 1. A phone's dock (no translate) is left alone.
  const dockBar = $('.dock');
  function snapDock() {
    if (!dockBar) return;
    dockBar.style.translate = '';
    if (getComputedStyle(dockBar).translate === 'none') return;
    // its box untranslated: its left edge is the viewport's centre, wherever the scrollbar gutter puts it
    dockBar.style.translate = '0px 0';
    const dpr = devicePixelRatio || 1, r = dockBar.getBoundingClientRect();
    dockBar.style.translate = `${(Math.round((r.left - r.width / 2) * dpr) / dpr - r.left).toFixed(4)}px 0`;
  }
  const measureLater = () => M.idle(measure);
  // the page's scroll as its scroll events leave it, so no frame reads it (window.scrollY lays the page out first)
  let sy = 0;
  addEventListener('scroll', () => { sy = scrollY; }, { passive: true });
  const cardRect = (id) => { const c = cards[id]; return measuredAt === innerWidth && c.at ? { x: c.at.x, y: c.at.y - sy, w: c.at.w, h: c.at.h } : rectOf(c.el); };
  const lensRect = () => (measuredAt === innerWidth && lensAt ? { ...lensAt } : rectOf(insCard));
  if (document.readyState === 'complete') measureLater(); else addEventListener('load', measureLater, { once: true });
  addEventListener('resize', () => { measuredAt = -1; measureLater(); });
  // hover and tilt, the active card only; a fine pointer and motion allowed
  function hoverIn(c, sound) {
    c.sy = sy;
    c.box = measuredAt === innerWidth && c.home ? { x: c.home.x, y: c.home.y - c.sy, w: c.home.w, h: c.home.h } : rectOf(c.pocket);
    c.el.classList.add('lift'); c.pocket.classList.add('up');
    c.to.rise = 4; write(c);
    if (sound) cue('ui.hover', c.el, { card: c.id });
  }
  // where the mouse last was: a close wakes the wall after the lens has gone (wakeClosed), and the browser, which found
  // the wall inert as the lens went, does not look under a still mouse again, so the page hovers the card there itself,
  // as 1b374cf6's close did (its card.close then ui.hover); the mouse's next move into it sounds nothing again (c.under)
  let mouseAt = null;
  for (const k of ['pointermove', 'pointerdown']) addEventListener(k, (e) => { mouseAt = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; }, { capture: true, passive: true });
  // a hand on a card or focus on it warms what its open shows: its rim, and on a mouse's screen its cut (a phone's queue
  // warmed the cuts its screen shows)
  const intent = (id) => { warmRim(id); if (!COARSE.matches) warmCut(prints[id], id); };
  function hoverUnder() {
    if (!mouseAt || !fine.matches || RM() || G.ritual || I.id) return;
    const t = document.elementFromPoint(mouseAt[0], mouseAt[1]), el = t && t.closest('.wall .card'), c = el && cards[el.dataset.id];
    if (!c || c.el !== el || el.matches(':hover') || c.under) return;
    c.under = true;
    intent(c.id);
    hoverIn(c, true);
  }
  for (const c of Object.values(cards)) {
    const el = c.el;
    // the pocket's box is held while the hand stays (shifted by any scroll since), so no pointermove forces
    // a layout
    el.addEventListener('focus', () => intent(c.id));
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') intent(c.id);
      if (e.pointerType !== 'mouse' || !fine.matches || RM() || G.ritual) return;
      const was = c.under;
      c.under = false;
      hoverIn(c, !was);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !fine.matches || RM() || c.drag) return;
      if (!c.box) { c.box = rectOf(c.pocket); c.sy = sy; }
      const r = c.box, top = r.y - (sy - c.sy);
      aim(c, clamp((e.clientX - r.x - 6) / (r.w - 12)), clamp((e.clientY - top - 6) / (r.h - 12)));
      write(c);
      // a hand that turns back faster than 0.6 card widths a second sounds the tilt (the cue's own cooldown spaces them)
      const t = e.timeStamp;
      if (c.tx !== undefined) {
        const v = (((e.clientX - c.tx) / Math.max(1, t - c.tt)) * 1000) / r.w;
        if (c.tdir && Math.sign(v) && Math.sign(v) !== c.tdir && Math.abs(v) > 0.6) cue('card.tilt', el, { card: c.id });
        if (Math.abs(v) > 0.05) c.tdir = Math.sign(v);
      }
      c.tx = e.clientX; c.tt = t;
    });
    el.addEventListener('pointerleave', () => {
      c.box = null; c.under = false;
      if (c.drag) return;
      el.classList.remove('lift'); c.pocket.classList.remove('up');
      rest(c);
    });
    el.addEventListener('focus', () => {
      if (!el.matches(':focus-visible')) return;
      // (the lens handing focus back after a close by key steps too, as at 1b374cf6: card.close, then ui.step)
      cue('ui.step', el, { card: c.id });
      if (!RM()) el.classList.add('lift');
    });
    el.addEventListener('blur', () => { if (!el.matches(':hover')) el.classList.remove('lift'); });
    el.addEventListener('keydown', (e) => onCardKey(e, c));
    bindPress(c);
  }

  // The first input pays a wait once. In this browser the first frame that rasters anything while input is in
  // flight holds 40 to 60 ms with every thread idle, once a page (.work/lane-motion/r2/first-input.mjs: a hover
  // that changes nothing, a frame that only moves layers, a raster with no input in flight and the second
  // card's hover all pay nothing). So the page pays it on its first pointer, key or wheel event, wherever that
  // lands: one card on screen prints its poster at 0.999 for three frames, under half a level, and the hover,
  // lift or pack that follows never meets the wait.
  {
    const kinds = ['pointermove', 'pointerdown', 'keydown', 'wheel'];
    const prime = (e) => {
      if (!e.isTrusted) return;
      for (const k of kinds) removeEventListener(k, prime, true);
      const vh = innerHeight;
      // where each card stands is the idle read's (cardRect), so this first input reads no layout
      const c = Object.values(cards).find((x) => { const r = cardRect(x.id); return r.y + r.h > 0 && r.y < vh; });
      const img = c && $('.poster', c.el);
      if (!img) return;
      img.style.opacity = '0.999';
      let n = 0;
      M.add(() => { if (++n < 3) return true; img.style.opacity = ''; return false; });
    };
    for (const k of kinds) addEventListener(k, prime, { capture: true, passive: true });
  }

  // press, click and drag. A mouse drags after 3 px, any way. A touch drags once it has been held still for 300 ms, then
  // anywhere, down onto the dock included; any move past 3 px before then is the page's scroll and lets the card go, as
  // at 1b374cf6 (fix3 review: a 10 px slop and a sideways pickup took a slow thumb's scroll start for a drag). A press of
  // any length that does not move opens the lens on its release, a held one included.
  const dockEl = $('.dock');
  // kevinliu.studio phone memory: a touch-lifted wall card's live print, a pool of one (scripts/phone-memory.mjs)
  let liveId = null;
  function freeLive() {
    const c = liveId && cards[liveId];
    liveId = null;
    if (!c) return;
    Ground.remove(c.id);
    for (const cv of $$('canvas.ground, canvas.fx, .fx canvas', c.el)) { cv.width = cv.height = 0; cv.style.display = 'none'; cv.style.willChange = ''; }
    for (const im of $$('.fx > img, .en > img', c.el)) im.style.visibility = '';
  }
  function liftLive(c) {
    if (!matchMedia('(pointer: coarse)').matches || !Ground.available || liveId === c.id) return;
    freeLive();
    const s = Ground.surface(c.id, c.canvas, c.id, 'fit', optsOf(c.id));
    if (s) { s.active = true; liveId = c.id; }
  }
  function dropLive(c) {
    if (liveId !== c.id) return;
    M.add(() => {
      if (liveId !== c.id) return false;
      if (c.drag) return true;
      freeLive(); return false;
    });
  }
  function bindPress(c) {
    let st = null;
    c.el.addEventListener('pointerdown', (e) => {
      intent(c.id); // a press opens the lens: a touch, which never hovers, starts its rim's decode here (craft ex10)
      if (e.button !== 0 || G.ritual) return;
      cue('ui.press', c.el);
      st = { id: e.pointerId, x: e.clientX, y: e.clientY, type: e.pointerType, moved: false };
      // a touch held still for 300 ms picks the card up, to drag in any direction (onto the dock below it); a move of
      // more than 3 px before then is a scroll and lets it go, and a hold let go where it was is a tap (W-P4)
      if (e.pointerType !== 'mouse') { const s = st; s.hold = setTimeout(() => { if (st === s && !s.drag) { startDrag(); s.held = true; } }, 300); }
    });
    function startDrag() {
      st.drag = true;
      liftLive(c); // kevinliu.studio phone memory
      try { c.el.setPointerCapture(st.id); } catch (err) {}
      c.drag = { x: 0, y: 0 };
      c.el.classList.add('lift'); c.pocket.classList.add('up', 'dragging');
    }
    c.el.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      const dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.drag && Math.hypot(dx, dy) > 3) {
        st.moved = true;
        if (st.type === 'mouse') startDrag();
        else { clearTimeout(st.hold); st = null; return; }
      }
      if (st.held && Math.hypot(dx, dy) > 3) st.held = false;
      if (st && st.drag) {
        c.drag.x = dx; c.drag.y = dy;
        dockEl.classList.toggle('drop', overDock(e.clientX, e.clientY));
        write(c);
      }
    });
    c.el.addEventListener('touchmove', (e) => { if (st && st.drag) e.preventDefault(); }, { passive: false });
    const end = (e, cancel) => {
      if (!st || e.pointerId !== st.id) return;
      const was = st; st = null;
      clearTimeout(was.hold);
      if (was.drag) {
        dockEl.classList.remove('drop');
        const into = !cancel && overDock(e.clientX, e.clientY);
        c.drag = null;
        c.pocket.classList.remove('dragging');
        if (into) { if (!add(c.id)) refuse(c.id); }
        c.el.classList.remove('lift'); c.pocket.classList.remove('up');
        rest(c);
        dropLive(c); // kevinliu.studio phone memory
        if (was.held && !cancel) openInspect(c.id);
        return;
      }
      if (!cancel && !was.moved) openInspect(c.id);
    };
    c.el.addEventListener('pointerup', (e) => end(e, false));
    c.el.addEventListener('pointercancel', (e) => end(e, true));
    c.el.addEventListener('click', (e) => { if (e.detail === 0) openInspect(c.id); });
  }
  function overDock(x, y) { const r = dockEl.getBoundingClientRect(); return x >= r.left - 16 && x <= r.right + 16 && y >= r.top - 24 && y <= r.bottom + 8; }

  // keys: arrows walk; Enter and Space press the card as a click does (the lens opens); A adds or removes; F turns over
  // the wall's own column count (ui.css's wall-rule block sets it by the gallery's width, tools/wall-rule.mjs)
  const wallEl = $('.wall');
  function cols() { return (wallEl && Number(getComputedStyle(wallEl).getPropertyValue('--cols'))) || 1; }
  function walk(from, key) {
    // the arrows walk the wall as it prints: ui.css's wall-order block may swap cards inside a row (REQUESTS 587), so the
    // tiles are read in their pockets' CSS order, not the DOM's
    const seen = tiles.map((t, k) => [t, Number(getComputedStyle(t.closest('.pocket') || t).order) || 0, k]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).map((x) => x[0]);
    const i = seen.indexOf(from);
    if (i < 0) return;
    const n = cols();
    const j = key === 'ArrowRight' ? i + 1 : key === 'ArrowLeft' ? i - 1 : key === 'ArrowDown' ? i + n : i - n;
    const to = seen[clamp(j, 0, seen.length - 1)];
    if (to && to !== from) { to.focus({ preventScroll: true }); to.scrollIntoView({ block: 'nearest' }); }
  }
  function onCardKey(e, c) {
    // the lens is open and its focus lands after its first paint: a key in between is the lens's, never the wall's
    if (e.altKey || e.metaKey || e.ctrlKey || I.id) return;
    const k = e.key;
    if (/^Arrow/.test(k)) { e.preventDefault(); walk(c.el, k); }
    else if (k === 'a' || k === 'A') { e.preventDefault(); toggle(c.id); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); openInspect(c.id); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); cue('card.flip', c.el); c.to.flip = c.to.flip ? 0 : 180; write(c); }
  }
  for (const t of tiles) if (!t.classList.contains('card')) t.addEventListener('keydown', (e) => { if (/^Arrow/.test(e.key)) { e.preventDefault(); walk(t, e.key); } });

  // ---------- your team ----------
  function toggle(id) { if (S.you.includes(id)) removeCard(id); else if (!add(id)) refuse(id); }
  // rival: false leaves the rival to the caller, so a pack names its own cards before the rival they complete; batch: false
  // leaves the dock to the caller too (a pack writes it once for its three cards)
  function add(id, { silent = false, rival = true, batch = false } = {}) {
    if (S.you.includes(id) || !fits(id)) return false;
    if (S.rival.includes(id)) S.rival = [];
    S.you.push(id);
    if (!silent) cue(S.you.length === SIZE ? 'team.complete' : 'team.add');
    if (!batch) teamSoon();
    if (!silent) say(`${titleOf(id)} joined your team, ${spent()} of ${BUDGET} inks`);
    if (rival && S.you.length === SIZE) formRival();
    return true;
  }
  function removeCard(id) {
    S.you = S.you.filter((x) => x !== id);
    cue('team.remove');
    teamSoon();
    say(`${titleOf(id)} left your team, ${spent()} of ${BUDGET} inks`);
  }
  // A refused card names its reason on the dock in the frame of the press, and the reason holds until the next press or
  // key: Team Full rings your three wells, Over Budget rings the gauge (ui.css [data-refused]); the status line says it.
  function refuse(id) {
    const full = S.you.length >= SIZE, why = full ? 'Team Full' : 'Over Budget';
    cue('team.refuse');
    dockEl.dataset.refused = full ? 'full' : 'over';
    say(`${titleOf(id)}: ${why}`);
  }
  const wells = { you: $$('.dock .you .well'), rival: $$('.dock .rival .well') };
  G.add = add;
  G.formRival = formRival;
  G.teamChanged = () => teamSoon();
  function mini(id) {
    const el = copyOf(id);
    $$('canvas, .glare', el).forEach((n) => n.remove());
    return el;
  }
  // The next pack's well cards wait in the empty wells they will fill, unseen (ui.css .premini), cut and laid out at
  // idle (rituals.js ready()), so a pack's press only shows them: cut and laid out as it was pressed, each new card in the
  // dock was 111 to 213 ms of style, layout and paint with the CPU slowed 4x. A pack that completes the team forms the
  // rival in the same press: the rival is known (formRival's own rule), so its well cards wait too.
  function premini(ids) {
    for (const n of $$('.dock .premini')) n.remove();
    if (!ids) return;
    const wait = (hold, id, theirs) => {
      if (!('id' in hold.dataset)) hold.dataset.id = ($('.card:not(.premini)', hold) || { dataset: {} }).dataset.id || '';
      const m = mini(id);
      m.classList.add('premini');
      if (theirs) m.classList.add('theirs');
      hold.append(m);
      m.offsetWidth; // its style and layout, now, in idle time
    };
    ids.forEach((id, j) => {
      const w = wells.you[S.you.length + j], hold = w && $('.hold', w);
      if (hold && !hold.dataset.id) wait(hold, id, false);
    });
    const you = [...S.you, ...ids];
    if (you.length !== SIZE) return;
    const rival = S.rival.length === SIZE && !S.rival.some((id) => you.includes(id)) ? S.rival : Engine.rivalHand(RULES, FIGHTERS.filter((f) => inBattle(f.id)), you, S.seed);
    rival.forEach((id, j) => {
      const hold = wells.rival[j] && $('.hold', wells.rival[j]);
      if (hold && (('id' in hold.dataset ? hold.dataset.id : ($('.card:not(.premini)', hold) || { dataset: {} }).dataset.id) || '') !== id) wait(hold, id, true);
    });
  }
  G.premini = premini;
  let prerendered = null;
  const was = {};
  // A team change shows on the frame after the press's own: the press's frame carries what the hand is on (the lens's
  // Add To Team and its card's ring, a pressed control's own :active), as 1b374cf6's did, whose dock cards flew in and
  // whose pack revealed over the frames after; the dock, the wall's marks and the gauge are written on the next frame in
  // one pass, however many cards one press moved (fix3 review: an add's Event Timing 40 to 56 ms on Chromium, 40 to 64 on
  // a WebKit phone; a pack's next paint 19 to 32 there). The state changes at the press, so every later press reads it;
  // the page's own API (Gallery.toggle, openPack) writes the dock before it returns.
  let teamPend = 0;
  function teamSoon() {
    if (I.id) { updateAdd(); const l = $('#lifted'); if (l) { l.classList.toggle('mine', S.you.includes(I.id)); l.classList.toggle('theirs', S.rival.includes(I.id)); } }
    if (teamPend) return;
    teamPend = requestAnimationFrame(() => { teamPend = requestAnimationFrame(() => { teamPend = 0; teamChanged(); }); });
  }
  function teamNow() { if (!teamPend) return; cancelAnimationFrame(teamPend); teamPend = 0; teamChanged(); }
  function teamChanged() {
    const full = S.you.length >= SIZE;
    unrefuse();
    // each card's state is one key; a card is written only when its key changes, so adding a card restyles
    // the cards it touches, not all of them
    for (const [id, c] of Object.entries(cards)) {
      const mine = S.you.includes(id), theirs = S.rival.includes(id), nofit = !mine && !fits(id);
      const key = (mine ? 'm' : '') + (theirs ? 't' : '') + (nofit ? 'n' : '');
      const prev = was[id];
      if (prev === key) continue;
      was[id] = key;
      c.el.classList.toggle('mine', mine);
      c.el.classList.toggle('theirs', theirs);
      c.el.classList.toggle('nofit', nofit);
      c.el.setAttribute('aria-label', labelOf(id));
    }
    wells.you.forEach((w, i) => {
      const id = S.you[i];
      const hold = $('.hold', w);
      if (hold.dataset.id !== (id || '')) {
        hold.dataset.id = id || '';
        // a pack's card lands on the well card that waited for it (premini); any other add cuts its own
        const pre = id && [...hold.children].find((n) => n.classList.contains('premini') && n.dataset.id === id);
        if (pre) { for (const n of [...hold.children]) if (n !== pre) n.remove(); pre.classList.remove('premini'); }
        else hold.replaceChildren(...(id ? [mini(id)] : []));
      }
      w.classList.toggle('full', !!id);
      w.setAttribute('aria-label', id ? `Remove ${titleOf(id)}` : `Fill Team, Slot ${i + 1}`);
      w.tabIndex = id ? 0 : -1;
      w.disabled = !id && full;
    });
    wells.rival.forEach((w, i) => {
      const id = S.rival[i];
      const hold = $('.hold', w);
      if (!('id' in hold.dataset)) hold.dataset.id = ($('.card:not(.premini)', hold) || { dataset: {} }).dataset.id || '';
      if (hold.dataset.id !== (id || '')) {
        hold.dataset.id = id || '';
        const pre = id && [...hold.children].find((n) => n.classList.contains('premini') && n.dataset.id === id);
        if (pre) { for (const n of [...hold.children]) if (n !== pre) n.remove(); pre.classList.remove('premini'); }
        else {
          const m = id ? mini(id) : null;
          if (m) m.classList.add('theirs'); // rimmed in their ink
          hold.replaceChildren(...(m ? [m] : []));
        }
      }
      w.classList.toggle('full', !!id);
      if (id) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', titleOf(id)); } else { w.removeAttribute('role'); w.removeAttribute('aria-label'); }
    });
    const g = $('.gauge');
    $$('i', g).forEach((sq, i) => sq.classList.toggle('on', i < spent()));
    g.setAttribute('aria-label', `${spent()} of ${BUDGET} inks`);
    const pack = $('#pack');
    if (full) pack.setAttribute('aria-disabled', 'true'); else pack.removeAttribute('aria-disabled');
    pack.setAttribute('aria-label', full ? 'Open Pack, Team Full' : 'Open Pack');
    const both = full && S.rival.length === SIZE, out = both ? unheld() : [];
    const playEl = $('#play');
    // held: both teams exist but the battle does not hold one of their cards yet, and the cell says so (ui.css)
    playEl.dataset.state = !both ? 'wait' : out.length ? 'held' : 'go';
    if (both && !out.length) playEl.removeAttribute('aria-disabled'); else playEl.setAttribute('aria-disabled', 'true');
    playEl.setAttribute('aria-label', !both ? 'Play, Pick Three' : out.length ? `Play, ${and(out.map(titleOf))} Not In The Battle Yet` : 'Play');
    if (I.id) {
      updateAdd();
      const l = $('#lifted');
      if (l) { l.classList.toggle('mine', S.you.includes(I.id)); l.classList.toggle('theirs', S.rival.includes(I.id)); }
    }
    // the battle prerenders once both teams exist, so Play shows it at once
    const url = battleUrl();
    if (url !== prerendered) {
      prerendered = url;
      const old = $('#prerender');
      if (old) old.remove();
      // kevinliu.studio phone memory: no battle prerender on a touch screen or a small-memory device (scripts/phone-memory.mjs)
      if (url && !(matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4) && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        // right after the add's own paint (an idle period, at most 50 ms on), so the add that completes the teams never
        // shares its frame with the rule and a quick Play still finds the battle prerendering
        M.idle(() => {
          if (prerendered !== url || $('#prerender')) return;
          const s = document.createElement('script');
          s.type = 'speculationrules'; s.id = 'prerender';
          s.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: [url], eagerness: 'immediate' }] });
          document.head.append(s);
        }, 50);
      }
    }
    R.ready(); // the next pack's copies and packet wait ready, cut at idle
  }
  wells.you.forEach((w, i) => w.addEventListener('click', () => {
    if (G.ritual) return;
    const id = S.you[i];
    if (id) removeCard(id); else openPack({ keyboard: true });
  }));

  // ---------- the rival: formed once your team is whole (its well cards waited at idle, premini) ----------
  function formRival() {
    if (S.rival.length === SIZE && !S.rival.some((id) => S.you.includes(id))) { teamSoon(); return; }
    S.rival = Engine.rivalHand(RULES, FIGHTERS.filter((f) => inBattle(f.id)), S.you, S.seed);
    cue('rival.deal');
    teamSoon();
    say(`Rival: ${and(S.rival.map(titleOf))}`);
  }

  // ---------- the battle: Play opens it with both teams ----------
  function battleUrl() {
    if (S.you.length < SIZE || S.rival.length < SIZE || !battleTakes(S.you) || !battleTakes(S.rival)) return null;
    return `${BATTLE}#team=${S.you.join(',')}&rival=${S.rival.join(',')}&seed=${S.seed}`;
  }
  let leaving = false;
  function go() {
    const url = battleUrl();
    if (!url || leaving) return;
    if (globalThis.__holdNavigation) return; // the judges' frame-time probe stays on the page
    leaving = true;
    cue('entry', $('#play')); // the entry's glints and riser (r4/sound entryCues), from the press
    history.replaceState(history.state, '', location.pathname.replace(/\/cards\/[^/]+$/, '/') + location.search + `#you=${S.you.join(',')}&rival=${S.rival.join(',')}&seed=${S.seed}`);
    location.assign(url);
  }
  addEventListener('pageshow', () => { leaving = false; });
  function play() {
    if (G.ritual) return; // a pack's tear in the hand
    if (!battleUrl()) { // waiting: the button reads Pick Three, or it is held for a card the battle does not hold yet
      const out = unheld();
      if (S.you.length === SIZE && S.rival.length === SIZE && out.length) say(`${and(out.map(titleOf))} ${out.length > 1 ? 'are' : 'is'} not in the battle yet`);
      return;
    }
    go();
  }
  $('#play').addEventListener('click', play);

  // ---------- the pack's draw: a seeded uniform pick from your team's legal completions ----------
  function completions() {
    const pool = FIGHTERS.map((f) => f.id).filter((id) => !S.you.includes(id) && inBattle(id));
    const need = SIZE - S.you.length, room = BUDGET - spent();
    // a team the battle holds whole is finished only in ways the battle accepts under its own costs
    const strict = S.you.every(inBattle);
    const out = [];
    const rec = (start, pick, c) => {
      if (pick.length === need) { if (c <= room && (!strict || battleTakes([...S.you, ...pick]))) out.push(pick.slice()); return; }
      for (let i = start; i < pool.length; i++) { const k = c + cost(pool[i]); if (k <= room) { pick.push(pool[i]); rec(i + 1, pick, k); pick.pop(); } }
    };
    rec(0, [], 0);
    return out;
  }
  function draw() {
    const all = completions();
    if (!all.length) return null;
    const r = Engine.rng((S.seed + 7919 * ++S.packs) >>> 0);
    const pick = all[Math.floor(r() * all.length)];
    // cheapest first, costliest last; ties keep Kevin's order
    return pick.sort((x, y) => cost(x) - cost(y) || FIGHTERS.findIndex((f) => f.id === x) - FIGHTERS.findIndex((f) => f.id === y));
  }
  G.draw = draw;
  const openPack = R.openPack;

  // ---------- inspection: the lens holds the lifted card and its sheet ----------
  const ins = $('#inspect'), insCard = $('.ins-card', ins), sheetHead = $('.sheet-head', ins), sheetBody = $('.sheet-body', ins);
  const addBtn = $('.addbtn', ins), visit = $('.visit', ins), closeBtn = $('.close', ins), room = $('.room', ins);
  function updateAdd() {
    const id = I.id;
    if (!id) return;
    const mine = S.you.includes(id);
    const state = mine ? 'remove' : fits(id) ? 'add' : S.you.length >= SIZE ? 'full' : 'over';
    addBtn.dataset.state = state;
    if (state === 'full' || state === 'over') addBtn.setAttribute('aria-disabled', 'true'); else addBtn.removeAttribute('aria-disabled');
    addBtn.setAttribute('aria-label', state === 'remove' ? `Remove ${titleOf(id)}` : MARKUP.ADD_LABEL[state]);
  }
  addBtn.addEventListener('click', () => { if (addBtn.getAttribute('aria-disabled') === 'true') { refuse(I.id); return; } toggle(I.id, {}); updateAdd(); });
  // Each card's sheet and its info back (markup.js infoBack), typeset and parsed once into templates: at idle after boot,
  // one card per idle period, or on demand. A lift then only clones them.
  const sheets = {}, backs = {};
  const parsed = (cache, id, html) => {
    if (!cache[id]) { const t = document.createElement('template'); t.innerHTML = html(F[id], MEDIA); cache[id] = t; }
    return cache[id];
  };
  const sheetOf = (id) => parsed(sheets, id, MARKUP.sheet);
  const backOf = (id) => MARKUP.infoBack && parsed(backs, id, MARKUP.infoBack);
  {
    const queue = FIGHTERS.map((f) => f.id);
    // one card per idle period, more while the period has room
    const next = (d) => { do { const id = queue.shift(); sheetOf(id); backOf(id); } while (queue.length && d && d.timeRemaining() > 3); if (queue.length) M.idle(next); };
    addEventListener('load', () => M.idle(next), { once: true });
  }
  // A card's sheet, written into the lens: its head takes the disciplines beside Close, its body the rest.
  // The lift writes it on the frame after the one that shows the card, so no frame lays out both; the sheet
  // shows 120 ms later. It starts at its top, and pointing at a stat on the lifted face lights its row.
  // A scroll position is written only once it has moved (its scroll event says so): writing one lays the page out
  // first, in whatever frame writes it.
  let sheetMoved = false, lensMoved = false;
  sheetBody.addEventListener('scroll', () => { sheetMoved = sheetBody.scrollTop !== 0; }, { passive: true });
  ins.addEventListener('scroll', () => { lensMoved = ins.scrollTop !== 0; }, { passive: true });
  const top0 = (el, moved) => { if (moved) el.scrollTop = 0; return false; };
  function writeSheet(id) {
    sheetMoved = top0(sheetBody, sheetMoved); // before the write, while the lens's layout is clean
    if (sheetBody.dataset.id !== id) {
      const frag = sheetOf(id).content.cloneNode(true);
      $('.disc', sheetHead).replaceWith($('.disc', frag));
      sheetBody.replaceChildren(frag);
      sheetBody.dataset.id = id;
    }
  }
  const litRow = (e, on) => {
    const s = e.target.closest('.stat'), face = s && s.parentElement;
    const row = s && sheetBody.querySelectorAll('.facts li')[[...face.children].indexOf(s)];
    if (row) row.classList.toggle('lit', on);
  };
  // the lens card's box, read once per lens and again only after the lens scrolls or the window resizes, so
  // no pointermove forces a layout
  let lensBox = null;
  const boxOfLens = () => lensBox || (lensBox = rectOf(insCard));
  ins.addEventListener('scroll', () => { lensBox = null; }, { passive: true });
  addEventListener('resize', () => { lensBox = null; });
  // Without a GPU the room is the card's world as the live pour prints it around a lens card at rest, baked
  // once (grounds/<id>.webp, ground.js bakeRoom) and placed where the pour would print it (Ground.roomAt),
  // so the two rooms come from one source; ui.css shows it only then. A lens not yet measured, or a ground
  // without roomAt, takes the card's poster as large as the room.
  function placeRoom(id) {
    const at = Ground.roomAt && I.at ? Ground.roomAt(I.at) : null;
    room.style.setProperty('--room', `url(${at ? 'grounds' : 'posters'}/${id}.webp)`);
    room.style.setProperty('--room-at', at ? `${at.x}px ${at.y}px / ${at.w}px ${at.h}px` : '50% 40% / cover');
    room.classList.toggle('baked', !!at);
    // device px per baked px: nearest sampling keeps every cell only where it is a whole number (ui.css .whole)
    const k = at ? (I.at.w / Ground.ROOM.W) * (devicePixelRatio || 1) : 0;
    room.classList.toggle('whole', k >= 1 && Math.abs(k - Math.round(k)) < 0.01);
  }
  // The info back of a lens copy is styled and laid out only when the card turns over (flipLens): it faces away until
  // then, and printed with the face it made the lift's two longest frames longer (the copy's layout 37 to 49 ms with the
  // CPU slowed 4x, then the lens's restyle as it shows, 31 ms; 19 and 29 without it; .work/room-ex5/t/liftstyle.mjs).
  // Skipped (content-visibility: hidden), its parts take no style, layout, focus or reading until it is let go, at idle
  // after the lens opens (60 ms of a frame with the CPU slowed 6x), so the turn that shows it pays for none of it; a turn
  // that comes first lets it go itself.
  let lockedBack = null;
  function backLive() { const b = lockedBack; lockedBack = null; if (b) { b.style.contentVisibility = ''; getComputedStyle(b).visibility; } }
  function lockBack(b) { lockedBack = b; b.style.contentVisibility = 'hidden'; M.idle(() => { if (lockedBack === b && b.isConnected) backLive(); }); }
  // Art printings (EX.md 24, k6 install 11-05): a card with alternate art (media.gen.js printings, printings.js) shows a
  // plain control in the lens, one button per printing. A press prints that art on the lens card, on its wall card and
  // on every later copy of it (prints[id]) for this visit. Style (data-card-style) and art are independent; the battle
  // prints the primary only.
  const PR = globalThis.PRINTINGS || null;
  const arts = document.createElement('div');
  arts.className = 'arts';
  arts.setAttribute('role', 'group');
  arts.setAttribute('aria-label', 'Art');
  arts.hidden = true;
  $('.acts', ins).append(arts);
  const artNow = {};
  function setArts(id) {
    const P = PR && PR.of(id);
    arts.hidden = !P;
    if (!P) { arts.replaceChildren(); return; }
    const now = artNow[id] || P[0].label;
    arts.replaceChildren(...P.map((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'press';
      b.dataset.art = p.label;
      b.setAttribute('aria-pressed', String(p.label === now));
      const s = document.createElement('span');
      s.textContent = p.name;
      b.append(s);
      return b;
    }));
  }
  function art(id, label) {
    const P = PR && PR.of(id);
    if (!P) return null;
    const want = (P.find((p) => p.label === label) || P[0]).label;
    artNow[id] = want;
    PR.apply(prints[id], id, want);
    if (cards[id]) PR.apply(cards[id].el, id, want, cardRect(id).w);
    const lens = I.id === id ? $('#lifted', insCard) : null;
    if (lens) { const w = lensRect().w; PR.apply(lens, id, want, w); toHi(lens, id, w, true); }
    if (I.id === id) setArts(id);
    return want;
  }
  arts.addEventListener('click', (e) => { const b = e.target.closest('button[data-art]'); if (b && I.id) art(I.id, b.dataset.art); });
  // a mouse or focus on an art printing's button warms its cut before the click (a phone's lens warmed them as it opened)
  const warmArtBtn = (e) => { if (e.type === 'pointerover' && e.pointerType !== 'mouse') return; const b = e.target.closest && e.target.closest('button[data-art]'); if (b && I.id && !COARSE.matches) warmArt(I.id, b.dataset.art); };
  for (const k of ['pointerover', 'focusin']) arts.addEventListener(k, warmArtBtn, { passive: true });
  // Frame printings (EX.md 25, Kevin 11-06): a card with alternate frames (design/frames.gen.js, frames.js) shows a second
  // plain control beside the art's, one button per frame. A press prints that frame on the lens card, its wall card and
  // every later copy for this visit, independent of the art printing and of the style; the battle prints the primary.
  const FRS = globalThis.FRAMES || null;
  const frs = document.createElement('div');
  frs.className = 'arts frs';
  frs.setAttribute('role', 'group');
  frs.setAttribute('aria-label', 'Frame');
  frs.hidden = true;
  $('.acts', ins).append(frs);
  const frameNow = {};
  function setFrames(id) {
    const F = FRS && FRS.of(id);
    frs.hidden = true;
    if (frs.hidden) { frs.replaceChildren(); return; }
    const now = frameNow[id] || F[0].label;
    frs.replaceChildren(...F.map((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'press';
      b.dataset.frame = f.label;
      b.setAttribute('aria-pressed', String(f.label === now));
      const s = document.createElement('span');
      s.textContent = f.name;
      b.append(s);
      return b;
    }));
  }
  function frame(id, label) {
    const F = FRS && FRS.of(id);
    if (!F) return null;
    const want = (F.find((f) => f.label === label) || F[0]).label;
    frameNow[id] = want;
    FRS.apply(prints[id], id, want);
    if (cards[id]) FRS.apply(cards[id].el, id, want);
    const lens = I.id === id ? $('#lifted', insCard) : null;
    if (lens) FRS.apply(lens, id, want);
    if (I.id === id) setFrames(id);
    return want;
  }
  frs.addEventListener('click', (e) => { const b = e.target.closest('button[data-frame]'); if (b && I.id) frame(I.id, b.dataset.frame); });
  // a frame printing's SVGs warm as a mouse or focus reaches its button, before the click that prints it; never in a
  // press (a touch's pointerover comes with its pointerdown): parsing them there was the WebKit phone's switch's (fix3
  // review: Event Timing 16 to 24 ms), and 1b374cf6 never warmed them
  const warmFrame = (e) => { if (e.type === 'pointerover' && e.pointerType !== 'mouse') return; const b = e.target.closest && e.target.closest('button[data-frame]'); if (b && I.id) warmRim(I.id, b.dataset.frame); };
  for (const k of ['pointerover', 'focusin']) frs.addEventListener(k, warmFrame, { passive: true });
  // The tray wraps to as many rows as a card's printings need; on the phone it floats over the sheet's foot, so the sheet
  // ends its height clear of it (ui.css --trayh). Read from the observer's own box after layout, written on the next frame.
  if (typeof ResizeObserver === 'function') {
    let trayRaf = 0, trayH = 0;
    new ResizeObserver((es) => {
      const e = es[es.length - 1], b = e.borderBoxSize && e.borderBoxSize[0];
      const h = Math.ceil(b ? b.blockSize : e.contentRect.height + 8);
      if (h <= 0 || h === trayH) return;
      trayH = h;
      if (!trayRaf) trayRaf = requestAnimationFrame(() => { trayRaf = 0; ins.style.setProperty('--trayh', trayH + 'px'); });
    }).observe($('.acts', ins));
  }
  function fill(id, { hi = true } = {}) {
    const el = copyOf(id);
    el.id = 'lifted';
    ins.dataset.side = 'front'; // card.css hides the sheet's what line, trait and moves while the info back shows them
    el.removeAttribute('aria-hidden');
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.classList.add('lift');
    el.classList.toggle('mine', S.you.includes(id));
    el.classList.toggle('theirs', S.rival.includes(id));
    el.setAttribute('aria-label', labelOf(id));
    el.setAttribute('aria-keyshortcuts', 'Enter A Space F');
    // its flip side is the info back: the product, its trait, all four moves and the receipts (markup.js infoBack)
    const back = $('.back', el);
    const tb = back && backOf(id);
    if (tb) { const nb = tb.content.firstElementChild.cloneNode(true); back.replaceWith(nb); lockBack(nb); }
    // the lens's cut and its frame's SVG rim were decoded at idle (warmCard), so both go in before the copy is in the page
    // and its first frame is sharp
    if (hi) toHi(el, id, lensRect().w, true);
    const warmed = hi && warm[id] && warm[id].done;
    if (warmed) unbake(el, lensRect().w);
    insCard.replaceChildren(el);
    ins.classList.remove('empty');
    placeRoom(id);
    const p = printOf(el, 'lens');
    // a lens opened before its rim was in (a deep link, a press in the first idle seconds) takes the SVGs as they decode;
    // the print's streaks are read again
    if (hi && !warmed) {
      warmRim(id);
      if (warm[id] && warm[id].p) warm[id].p.then(() => { if (!el.isConnected || !el.querySelector('.rim[data-bake]')) return; unbake(el, lensRect().w); p.spec = $$('.rim .spec, .gl > .tw', el); });
    }
    const at = lensRect();
    R.size(p, at.w, at.h); // its size is the lens's, known: its first frame reads no layout
    p.keepActive = true;
    // its poster shows until its ground is drawn (dress, on the frame after)
    $('canvas.ground', el).style.opacity = 0;
    // a click on the lens turns it over (the tap that lifted it never reaches it: one press, one click)
    el.addEventListener('click', flipLens);
    // a mouse tilts the lens toward the hand
    lensBox = null;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || RM()) return;
      const r = boxOfLens();
      aim(p, clamp((e.clientX - r.x) / r.w), clamp((e.clientY - r.y) / r.h)); p.to.rise = 0; write(p);
    });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') rest(p); });
    // a finger tilts it by dragging, at most 8 degrees, and it stands flat on release. A gesture that starts
    // upright belongs to the page's scroll: the card's pan-y lets the browser take it, and the tilt
    // never starts.
    let tp = null;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && !RM()) tp = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
    el.addEventListener('pointermove', (e) => {
      if (!tp || e.pointerId !== tp.id) return;
      const dx = e.clientX - tp.x, dy = e.clientY - tp.y;
      if (!tp.on) {
        if (Math.hypot(dx, dy) <= 3) return;
        if (Math.abs(dy) > Math.abs(dx)) { tp = null; return; }
        tp.on = true;
      }
      const r = boxOfLens();
      aim(p, clamp(0.5 + dx / r.w), clamp(0.5 + dy / r.h)); p.to.rise = 0; write(p);
    });
    const release = (e) => { if (tp && e.pointerId === tp.id) { const was = tp.on; tp = null; if (was) rest(p); } };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    visit.href = F[id].url;
    ins.setAttribute('aria-label', titleOf(id));
    p.flipped = 0;
    I.print = p;
    I.id = id;
    $$('.stat', el).forEach((s) => {
      s.addEventListener('pointerenter', (e) => litRow(e, true));
      s.addEventListener('pointerleave', (e) => litRow(e, false));
    });
    return el;
  }
  // The rest of the lens, on the frame after the card (rituals.js open; a step dresses in its own frame): the sheet, its
  // tray, and the lens card's live ground, whose poster shows until it is drawn (the same pixels, ground.js view). The
  // lens's width is known (lensRect), so its ground's first size reads no layout (engineer ex9).
  function dress(id) {
    if (I.id !== id || !I.print) return;
    writeSheet(id);
    updateAdd();
    setArts(id);
    setFrames(id);
    const cv = $('canvas.ground', I.print.el), was = Ground.surfaces && Ground.surfaces.get('lens');
    if (Ground.available && cv && !(was && was.el === cv)) {
      const s = Ground.surface('lens', cv, id, 'fit', { ...optsOf(id), w: lensRect().w });
      if (s) s.active = true;
    }
  }
  function flipLens() {
    const p = I.print;
    if (!p) return;
    cue('card.flip');
    backLive();
    p.to.flip = p.to.flip ? 0 : 180;
    ins.dataset.side = p.to.flip ? 'back' : 'front';
    write(p);
  }
  // While the lens is open the page behind it is inert: Tab, the pointer and assistive technology stay in the
  // dialog, and the one status line outside it still speaks.
  const behind = $('#behind');
  // inert is inherited: switched on #behind at once it restyled every element under it in one frame (3,615 with a full
  // dock, 229 to 264 ms with the CPU slowed 4x, engineer ex.3). So it switches a piece at a time, in idle time between
  // frames, each piece's restyle paid there (its computed style read at once) within the idle period's budget: the
  // header, each pocket of the wall, each well and the dock's middle, then #behind, whose own switch restyles only the
  // boxes between it and the pieces (a piece already inert keeps its style, so the change stops there). The open starts
  // it after its own frame; the close wakes #behind and the card's own pocket in its own task, and the rest of the page at
  // idle after it. Until it is whole the dialog already holds the focus and Tab, covers the page from the pointer and
  // is aria-modal.
  // A card is switched in its parts (round ex.5): each part of its face and its back first, then its pocket or well,
  // whose own switch then restyles only the few boxes between them. Switched whole, one card's restyle was 45 to 60 ms
  // with the CPU slowed 6x, more than an idle period, so each piece ran as a long task between the lift's and the
  // close's frames (inertIdle: 271 ms of a lift and 696 ms of a close at 6x, .work/room-ex5/t/lifttr.mjs); a part is a
  // few ms. Waking goes the other way: every pocket and well first (their parts still inert keep their style), so each
  // card takes a press from the first slice on (a press lands on the card's own box, which is no part), then the parts.
  // A wake is not idle work: someone may tap the next card at once. It runs in 12 ms tasks one after another from the
  // frame after the close, with no idle gate (the idle fallback, one 6 ms slice per painted frame and none within 100
  // ms of a scroll, left about 450 nodes inert for 0.85 to 1.1 s after a close on a WebKit phone and swallowed a tap in
  // that time, review 3: 0 to 355 ms at 1b374cf6), and a press or a key while it runs wakes every pocket left at once.
  const holders = () => [...$$('.wall > li', behind), ...$$('.dock .well', behind)];
  const partsOf = (n) => $$('.face > *, .body > .back, .body > .sleeve', n);
  const pieces = (on) => {
    const out = [$('.top', behind)];
    const hs = holders();
    if (on) for (const h of hs) out.push(...partsOf(h), h);
    else { out.push(...hs); for (const h of hs) out.push(...partsOf(h)); }
    out.push($('.dock .mid', behind));
    return out.filter(Boolean);
  };
  const idle = (f) => M.idle(f, 60);
  const waking = (f) => requestAnimationFrame(() => setTimeout(f, 0));
  let inertTo = false, inertTodo = [], inertQueued = false, hoverWoken = false;
  function inertIdle(d) {
    inertQueued = false;
    const t0 = performance.now(), budget = inertTo ? (d && !d.didTimeout ? Math.max(4, Math.min(12, d.timeRemaining())) : 6) : 12;
    while (inertTodo.length) {
      const n = inertTodo.shift();
      if (n.inert === inertTo) continue;
      n.inert = inertTo;
      getComputedStyle(n).visibility; // its restyle, now, in idle time
      if (performance.now() - t0 >= budget) break;
    }
    // a close's wake that ends with the mouse still where it was hovers the card under it (the card a slice woke after
    // wakeClosed looked: fix3 refix sound-chromium-final, card.close and ui.step with no ui.hover)
    if (!inertTo && !inertTodo.length && hoverWoken) { hoverWoken = false; hoverUnder(); }
    queueInert();
  }
  function queueInert() {
    if (!inertTodo.length || inertQueued) return;
    inertQueued = true;
    if (inertTo) idle(inertIdle); else setTimeout(inertIdle, 0);
  }
  // a press or a key while the page wakes: every pocket and well left wakes now, so the pointerup and the click that
  // follow land on their card
  let wakeAfter = null;
  function wakeClosed(input) {
    const id = wakeAfter;
    wakeAfter = null;
    if (id == null || I.id) return;
    unwarmLens();
    // (a touch screen's pockets all at once, wakeHolders; a fine pointer's a slice at a time, as at 1b374cf6: woken at
    // once, the whole wall restyled in one task and the frame after the close held the hover that followed it 88 to 96 ms
    // on Chromium, fix3 etclose.mjs, where 1b374cf6's held it 24 to 56; a mouse's press wakes the rest at once, wakeNow)
    setInert(false, id, true); if (COARSE.matches) wakeHolders();
    // the card takes the focus back once its pocket is awake (a blur() in the close forced the focus's pass, 20 of its
    // 33 ms: the hidden lens's card keeps the focus until here, and no key reaches it, the lens being closed). A focus that
    // shows its ring (a close by key) sounds ui.step, as 1b374cf6's did as its focus came back after the close.
    const a = document.activeElement;
    if (!a || a === document.body || ins.contains(a)) { const el = cards[id].el, r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) el.scrollIntoView({ block: 'nearest' }); focusQuiet(el); }
    if (input !== true) { hoverUnder(); hoverWoken = !COARSE.matches && inertTodo.length > 0; } // (a press or key's own wake leaves the hit-test to that input)
  }
  // every pocket and well wakes at once (their cards' parts still a slice at a time, a forced style each): a slice at a
  // time, the last pockets woke 110 to 420 ms after a WebKit phone's close, and a tap there in that time was lost, as a
  // touch's click goes where its start was hit-tested and wakeNow comes too late for it (fix3 tapafter)
  function wakeHolders() {
    const hs = new Set(holders());
    for (const n of inertTodo) if (hs.has(n) || n === behind) n.inert = false;
    inertTodo = inertTodo.filter((n) => n.inert);
  }
  const wakeNow = () => {
    hoverWoken = false;
    if (wakeAfter != null) wakeClosed(true);
    if (inertTo || !inertTodo.length) return;
    wakeHolders();
  };
  addEventListener('pointerdown', wakeNow, true);
  addEventListener('keydown', wakeNow, true);
  // now: wake #behind and the card's own pocket in this frame (the close, as the card lands in it), the rest at idle
  function setInert(on, id, now) {
    if (on === inertTo && (inertTodo.length || behind.inert === on)) {
      if (!(now && !on && id && cards[id] && (behind.inert || cards[id].pocket.inert))) return;
    }
    inertTo = on;
    if (on) hoverWoken = false;
    // (a wake with no card, the machine view's Human, wakes #behind first too: left out, it stayed inert for good)
    const first = on ? [] : id && cards[id] ? [behind, cards[id].pocket] : [behind];
    // the card that lands wakes first, its parts next, so it answers the hand before the rest of the page
    const own = !on && id && cards[id] ? partsOf(cards[id].pocket) : [];
    inertTodo = [...first, ...own, ...pieces(on).filter((n) => !first.includes(n) && !own.includes(n)), ...(on ? [behind] : [])].filter((n) => n.inert !== on);
    if (now) for (const n of first) if (n.inert) { n.inert = false; inertTodo = inertTodo.filter((x) => x !== n); }
    // a wake's first slice goes after the close's own paint, the rest one task after another
    if (!on && inertTodo.length && !inertQueued) { inertQueued = true; waking(inertIdle); }
    queueInert();
  }
  // the lens calls these to print its card and its sheet and to keep the address and the focus, which moves in the same
  // task as the press; it makes the page behind inert as it opens and lets it go as it closes
  Object.assign(G, {
    fill,
    dress,
    lensRect,
    lensTop() { lensMoved = top0(ins, lensMoved); },
    inert: setInert,
    opened(id, push) {
      // the wall's entry and the card's restore no scroll: a close's history.back() lands a frame or more after the close
      // has painted, and WebKit put the scroll back where the open left it, under a swipe made in that time (fix3
      // tapafter: a tap 1.2 s after a close found no card under it); leaving the page hands its entry back to 'auto'
      if (push) { history.scrollRestoration = 'manual'; history.pushState({ card: id }, '', `/cards/${id}`); I.pushed = true; } retitle();
      // focus moves right after the open's paint, so the paint does not wait on the focus's style and layout pass (a
      // focus() in the press forces both for the whole lens: 4.9 ms, review 12-11; fix3: a key's open 4.5 to 17.8 ms):
      // a key's to the card, whose ring shows on the next frame, a pointer's to the dialog, which draws nothing
      const keys = viaKeys;
      requestAnimationFrame(() => setTimeout(() => { if (I.id === id && !ins.contains(document.activeElement)) focusQuiet(keys ? $('#lifted') : ins); }, 0));
      warmLens(id);
    },
    stepped(id) {
      history.replaceState({ card: id }, '', `/cards/${id}`); retitle();
      if (!ins.contains(document.activeElement)) focusQuiet(viaKeys ? $('#lifted') : ins);
      warmLens(id);
    },
    leaving(fromPop) {
      if (!fromPop) {
        if (history.state && history.state.card) history.back();
        else { history.replaceState(null, '', '/' + location.search + location.hash); retitle(); }
      }
      I.pushed = false;
    },
    // the lens has closed: the page wakes once the close is on screen (wakeClosed), #behind and every pocket at once,
    // their cards' parts a slice at a time after them, and a press or a key before then wakes it at once (wakeNow); the
    // card takes the focus back with it. Woken in the press (the wake's list and #behind's restyle), a WebKit phone's
    // close took 60 ms to its next paint against 30 at 1b374cf6 (fix3 ab4); focused in the press, a key's close spent
    // 22 of its 33 ms on the focus's style pass with the CPU slowed 4x (fix3 trace-op; 1b374cf6 focused two frames on).
    closed(id) {
      wakeAfter = id;
      // (where the idle callback is the browser's own, Chromium, 100 ms on: the wake's restyle, right after the close's
      // frame, held that frame from the screen, Event Timing 40 at 1b374cf6, 96 a frame on, 40 at 100 ms, fix3 wkz.mjs;
      // a WebKit phone shows its close first either way, 32 against 152 at 1b374cf6, and a tap there needs the pockets)
      if (typeof requestIdleCallback === 'function') setTimeout(wakeClosed, 100); else waking(wakeClosed);
    },
  });
  const openInspect = R.lift.open, closeInspect = R.lift.close, stepTo = R.lift.step, landInspect = R.lift.land;
  closeBtn.addEventListener('click', () => closeInspect(false));
  ins.addEventListener('click', (e) => { if (e.target === ins || e.target === insCard || e.target === room) closeInspect(false); });
  addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  addEventListener('popstate', (e) => {
    retitle();
    const id = e.state && e.state.card;
    if (id && cards[id] && root.dataset.mode !== 'machine') openInspect(id, { push: false });
    else if (I.id) closeInspect(true);
  });
  // Keys in the lens, from any focus inside it: arrows step card to card, A adds or removes, F (or Enter and Space
  // on the card, which press it as a click does) turns it over, the up and down keys scroll the sheet, and Tab
  // cycles the dialog's own stops.
  ins.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || !I.id) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      e.preventDefault();
      const order = FIGHTERS.map((f) => f.id);
      const i = order.indexOf(I.id);
      stepTo(order[(i + (k === 'ArrowRight' ? 1 : order.length - 1)) % order.length]);
    } else if (k === 'a' || k === 'A') { e.preventDefault(); addBtn.click(); }
    else if (k === 'f' || k === 'F' || ((k === ' ' || k === 'Enter') && e.target.id === 'lifted')) { e.preventDefault(); flipLens(); }
    else if (/^(ArrowUp|ArrowDown|PageUp|PageDown)$/.test(k) && sheetBody.scrollHeight > sheetBody.clientHeight + 1 && getComputedStyle(sheetBody).overflowY === 'auto') {
      e.preventDefault();
      const page = sheetBody.clientHeight * 0.85;
      sheetBody.scrollBy({ top: { ArrowUp: -48, ArrowDown: 48, PageUp: -page, PageDown: page }[k], behavior: 'instant' });
    } else if (k === 'Tab') {
      const f = $$('#lifted, .sheet a[href], .sheet button:not([disabled])', ins).filter((n) => n.offsetParent || n.id === 'lifted');
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ---------- global keys: Esc closes the lens (a tear's Esc is rituals.js's); P plays ----------
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (I.id) { e.preventDefault(); closeInspect(false); }
    } else if ((e.key === 'p' || e.key === 'P') && e.target.closest && e.target.closest('.dock') && !I.id && !e.metaKey && !e.ctrlKey) { play(); }
  });

  // ---------- boot ----------
  function restore() {
    const h = new URLSearchParams(location.hash.slice(1));
    const ids = (k) => (h.get(k) || '').split(',').filter((id) => cards[id]);
    const mine = ids('you'), theirs = ids('rival').filter((id) => !mine.includes(id));
    if (Number(h.get('seed')) > 0) S.seed = Math.floor(Number(h.get('seed')));
    if (!mine.length || mine.length > SIZE || spent(mine) > BUDGET) return;
    S.you = mine;
    if (theirs.length === SIZE && spent(theirs) <= BUDGET && mine.length === SIZE) S.rival = theirs;
    teamChanged();
  }
  restore();
  teamChanged();

  // Without a GPU the canvases stay empty and each poster <img> shows, as at first paint without scripts;
  // a live print reaches the same pixels through its own mipmaps (ground.js view), so none of the three
  // paints pops into another.
  function bootGround() {
    if ('nogpu' in root.dataset) return Promise.resolve(false);
    return Ground.init().then((ok) => {
      if (!ok) { root.dataset.nogpu = ''; return false; }
      Ground.table = getComputedStyle(root).getPropertyValue('--clay').trim() ? '#e6e2dc' : '#e6e2dc';
      // kevinliu.studio phone memory: on a touch screen a wall card is its poster, with no surface (scripts/phone-memory.mjs)
      if (!matchMedia('(pointer: coarse)').matches) for (const c of Object.values(cards)) Ground.surface(c.id, c.canvas, c.id, phoneQ.matches ? 'fit' : 1, optsOf(c.id));
      const tick = (dt) => Ground.frame(dt);
      Ground.driver = () => M.add(tick);
      Ground.paused = pauseBtn.getAttribute('aria-pressed') === 'true';
      if (I.id) {
        const cv = $('#lifted canvas.ground');
        if (cv) { const s = Ground.surface('lens', cv, I.id, 'fit', optsOf(I.id)); if (s) s.active = true; }
        landInspect();
      }
      return true;
    });
  }
  // a card's own page opens with that card inspected over its world; so does ?og=<id>, for its share loop
  const og = params.get('og');
  // a share frame holds the card and its world, never the controls or the sheet around it
  if (og && og.split(',').every((id) => cards[id])) root.dataset.og = '';
  const lens = root.dataset.lens || (og && cards[og] ? og : '');
  if (lens && cards[lens]) openInspect(lens, { push: false, instant: true });
  const booting = bootGround();
  // window.ogFrame(t), t in [0, 1): one frame of a seamless loop for tools/og.cjs. The worlds hold still
  // (the clock pauses); the hand's light circles the inspected card once, tilting it with the light, so
  // the frame at t = 1 is the frame at t = 0. Resolves once the frame is painted.
  // ?og=a,b,c: the home page's loop, a team of three standing side by side on the clay, the hand's light
  // circling each a third of a turn behind the one before, so the foil travels down the row.
  const trio = og ? og.split(',').filter((id) => cards[id]) : [];
  const ogPrints = [];
  if (trio.length === 3) {
    const row = document.createElement('div');
    row.className = 'og3';
    row.setAttribute('aria-hidden', 'true');
    trio.forEach((id, j) => {
      const el = copyOf(id);
      el.classList.add('lift');
      row.append(el);
      // the cut the copy's drawn size needs (the triptych's cards are about 400 css px): a 2400 px picture under a
      // filter rasters a little differently frame to frame, which broke the loop's seam
      toHi(el, id, el.offsetWidth || 400);
      const pr = printOf(el, 'og-' + j);
      pr.keepActive = true;
      ogPrints.push(pr);
    });
    $('.human').append(row);
  } else if (og && cards[og]) ogPrints.push(null); // the lens: I.print once it is open
  if (ogPrints.length) {
    globalThis.ogFrame = async (t) => {
      await booting;
      if (!ogPrints[0] && !I.print) return false;
      Ground.paused = true;
      const ps = ogPrints[0] ? ogPrints : [I.print];
      ps.forEach((p, j) => {
        if (ps.length > 1 && Ground.available && !Ground.surfaces.get(p.surfId)) {
          const s = Ground.surface(p.surfId, $('canvas.ground', p.el), trio[j], 'fit', optsOf(trio[j]));
          if (s) s.active = true;
        }
        const a = 2 * Math.PI * ((((t - j / ps.length) % 1) + 1) % 1);
        aim(p, 0.5 + 0.32 * Math.sin(a), 0.42 - 0.22 * Math.cos(a));
        write(p);
      });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const p of ps) { const s = Ground.surfaces && Ground.surfaces.get(p.surfId); if (s) s.dirty = true; }
      Ground.frame(0);
      await new Promise((r) => requestAnimationFrame(r));
      return true;
    };
  }
  addEventListener('resize', () => { if (I.id) { I.at = rectOf(insCard); placeRoom(I.id); landInspect(); } });

  // ---------- the deck: its lead card turns to the previous site's own card ----------
  // The deck is a link to Kevin's previous site (markup.js deck()); its lead card's face is that site as a promo card of
  // this set (build.mjs prints it into media/previous-site/card.html, so no page carries its markup).
  // A fine pointer turns it on hover and a key on focus, and Enter opens the site; a touch, which never hovers, turns it
  // with its first tap and opens the site with the next; a press anywhere else turns it back. The turn shows the face at
  // once (.face): at rest, back or face up, the deck holds no layer, no will-change and no 3D.
  {
    const deck = $('#deck'), prev = deck && $('.prev', deck);
    if (deck && prev) {
      // The face is built before it can show: card.html is fetched at idle once the deck nears the screen (or at the first
      // hover, focus or press, whichever is first), held in the hidden .prev, and its pictures and the rim's masks are decoded.
      // Only then does it turn, so the face never shows half-built: a slow network delays the turn, the back holding
      // meanwhile, never a blank or a bare face. If the face cannot be fetched the card never turns and a tap opens the
      // site at once (each press fetches again).
      let ready = null, failed = false, touch = false;
      // loaded, then decoded: WebKit's decode() of an SVG can settle before the file arrives, so the load is awaited first
      const loaded = (i) => (i.complete ? Promise.resolve() : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })).then(() => i.decode()).catch(() => {});
      // a CSS mask is fetched in CORS mode (as the rim's masks are), so its warm copy must be too, or it is fetched again
      const decoded = (src) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src; return loaded(i); };
      const build = () => ready || (ready = fetch(new URL('media/previous-site/card.html', document.baseURI)).then((r) => (r.ok ? r.text() : '')).then((html) => {
        const t = document.createElement('template');
        t.innerHTML = html.trim();
        const c = t.content.firstElementChild;
        if (!c) throw new Error('no face');
        prev.replaceChildren(c);
        const waits = [...c.querySelectorAll('img')].map(loaded);
        for (const m of new Set([...html.matchAll(/url\(([^)"']+)\)/g)].map((m) => m[1]))) waits.push(decoded(new URL(m, document.baseURI).href));
        // decoded here, so the card's loading state (markup.js ARRIVE) never shows on the face
        return Promise.all(waits).then(() => { c.setAttribute('data-in', ''); failed = false; return true; });
      }).catch(() => { ready = null; failed = true; return false; }));
      // fetched once the deck is within a screen of the view: built earlier, its card would join the wall's own cards for
      // every reader of .wall .card before anyone could turn it, and a phone would hold it from the first load
      {
        const soon = () => M.idle(build, 300);
        const near = new IntersectionObserver((es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          near.disconnect();
          if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
        }, { rootMargin: '100% 0px' });
        near.observe(deck);
      }
      let want = false, seq = 0;
      const go = async (to) => {
        want = to;
        const n = ++seq;
        if (to && !(await build())) { if (n === seq) want = false; return; }
        // on the frame after the press's own, as 1b374cf6's turn first showed: the press's frame carries the hover or
        // the press (.deck:active), and the face's first raster goes to the next (fix3 review: a WebKit phone's turn
        // 26 to 40 ms to its next paint, back 34 to 60)
        if (n === seq) requestAnimationFrame(() => requestAnimationFrame(() => { if (n === seq) deck.classList.toggle('face', to); }));
      };
      const up = () => { if (!want) go(true); };
      const down = () => { if (want) go(false); };
      deck.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && fine.matches) up(); });
      deck.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !deck.matches(':focus-visible')) down(); });
      deck.addEventListener('focus', () => { if (deck.matches(':focus-visible')) up(); });
      deck.addEventListener('blur', () => { if (!deck.matches(':hover')) down(); });
      // a touch: the first tap turns the card and the next opens the site
      deck.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; build(); });
      deck.addEventListener('click', (e) => { if (touch && !want && !failed) { e.preventDefault(); up(); } touch = false; });
      // a press anywhere else turns it back
      addEventListener('pointerdown', (e) => { if (want && !deck.contains(e.target) && !deck.matches(':focus-visible')) down(); }, true);
    }
  }

  // read-only state for agents (the twins describe it), and the handles the judges' scripts drive
  globalThis.__table = Object.freeze({
    get order() { return FIGHTERS.map((f) => f.id); },
    get you() { return S.you.slice(); },
    get rival() { return S.rival.slice(); },
    get seed() { return S.seed; },
    get inspected() { return I.id || null; },
    get ritual() { return !!G.ritual; },
    get budget() { return { size: SIZE, inks: BUDGET, spent: spent() }; },
    get battleUrl() { return battleUrl(); },
  });
  // a card's default style (data-style-default, from design/assign.json style; k7 install) prints until the viewer picks
  // a style on the page's switch (styles/breakout/switch.js fires cardstyle): from then every defaulted card, and every
  // later copy of one, takes the pick
  let stylePick = null;
  const takeStyle = (root) => { if (stylePick) for (const c of root.querySelectorAll('.card[data-style-default]')) c.dataset.cardStyle = stylePick; };
  addEventListener('cardstyle', (e) => { stylePick = e.detail === 'breakout' ? 'breakout' : 'ex'; takeStyle(document); });
  new MutationObserver((rs) => { if (stylePick) for (const r of rs) for (const n of r.addedNodes) if (n.nodeType === 1) { if (n.matches('.card[data-style-default]')) n.dataset.cardStyle = stylePick; takeStyle(n); } }).observe(document.body, { childList: true, subtree: true });
  globalThis.Gallery = {
    get state() { return { you: S.you.slice(), rival: S.rival.slice(), seed: S.seed, inspected: I.id, ritual: !!G.ritual, battle: battleUrl() }; },
    openPack(o) { const r = openPack(o); teamNow(); return r; }, openInspect, closeInspect, play,
    toggle(...a) { const r = toggle(...a); teamNow(); return r; },
    completions, finish() { if (G.ritual) G.ritual.finish(); },
    // a card's art printings (EX.md 24): the list, and the one to print (the lens, its wall card and later copies)
    printings(id) { return (PR && PR.of(id)) || null; },
    art,
    // a card's frame printings (EX.md 25): the list, and the one to print, independent of the art
    frames(id) { return (FRS && FRS.of(id)) || null; },
    frame,
    // a card's rim and effect from their own files in place of the bake (design/card.js), as a card drawn wider than the
    // bake takes them; w is the drawn width in css px
    unbake(el, w) { unbake(el, w); },
    // true while the lens is open: its card stands at rest over its whole world from the press on (a probe that reads the
    // lens checks it, E6b, owner ex6)
    get lensSettled() { return !!(R.I && R.I.id && R.I.settled); },
  };
})();
