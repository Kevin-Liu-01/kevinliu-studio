// The gallery, the ui lane's: state, keys, the dock, team logic and the inspection's content. Every card
// is face up at first paint (the HTML is prerendered); this file adds state and wiring, and rituals.js
// writes each print's transform, opacity and shader uniforms. Every answer lands on the next paint (Kevin, 12-10: "make
// every single operation ... 100x faster"):
//   hover     the card rises 4 px out of its pocket and tilts toward the hand; its finish answers
//   lift      a click, Enter or Space: the lens opens with the card over its whole world
//   flip      F on a wall card (the lens's card is a picture: its keys are A and the arrows)
//   team      A, the dock's wells, or a drag onto the dock; a refused card says why
//   pack      the pack tile, an empty well, or N from the dock: its three cards join at once (a drag tears it with the hand)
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
  const SND = () => globalThis.Sound || null;
  const snd = (id, o) => SND()?.play(id, o) ?? null;
  const pan = (el) => SND()?.panOf(el) ?? 0;
  document.addEventListener('cue', (e) => { const d = e.detail || {}, p = d.el ? pan(d.el) : 0; switch (d.id) {
    case 'ui.hover': snd('ui.hover', { pan: p, key: d.card }); if (d.card) SND()?.load('sig:' + d.card); break;
    case 'ui.step': snd('ui.step', { pan: p }); if (d.card) SND()?.load('sig:' + d.card); break;
    case 'card.tilt': snd('card.tilt', { key: d.card, pan: p }); break;
    case 'ui.press': case 'pack.grab': snd(d.id, { pan: p }); break;
    case 'pack.tear.grain': snd(d.id, { gainDb: d.gainDb, pan: p }); break;
    case 'pack.reveal': snd('pack.reveal', { cost: Math.min(4, Math.max(1, d.cost || 1)) }); snd(d.base + d.n >= SIZE ? 'team.complete' : 'team.add', { offsetMs: 0 }); break;
    case 'team.add': case 'team.complete': snd(d.id, { offsetMs: 0 }); break;
    case 'card.lift': snd('card.lift'); snd('lift', { card: d.card }); break;
    case 'entry': { const S = SND(); if (S?.entryCues) S.schedule(S.entryCues()); else snd('ui.tap'); break; }
    case 'ui.mode': case 'ui.toggle': case 'ui.tap': case 'card.flip': case 'card.step': case 'card.close': case 'team.remove': case 'team.refuse': case 'pack.rip': case 'pack.reseal': snd(d.id); break;
  } });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('a, button'); if (b && !b.closest('.card, #pause, #sound, [data-mode-set], #play, #pack, .addbtn, .close')) snd('ui.tap'); });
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
  // detail is { id, el, card, cost }: el places the cue left or right, card names a card's own lift. A card's cues send
  // its place (placeOf) for el: its box as the idle measure holds it, so a listener that pans by el.getBoundingClientRect()
  // reads no layout in the input's task, before or after the input's own writes.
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
  function setMode(mode) {
    root.dataset.mode = mode;
    Ground.keep = mode === 'machine'; // ui.css: the human view is skipped, not taken down, while the machine view shows
    try { localStorage.setItem('ill-mode', mode); } catch (e) {}
    $$('[data-mode-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeSet === mode)));
    $$('.seg').forEach((s) => s.style.setProperty('--i', mode === 'machine' ? 1 : 0));
  }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-mode-set]'); if (b) { cue('ui.mode', b); setMode(b.dataset.modeSet); } });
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
  // The prints are kept in a document of their own with no window (12-14, round 3): a picture there never loads, where
  // a clone in this page's document, though detached, loads at once, lazy or not (the wall's lazy posters, build.mjs, were
  // every one fetched at boot by these clones). A copy is imported into the page, so it loads its pictures as before.
  const prints = {}, INERT = document.implementation.createHTMLDocument('');
  function copyOf(id) {
    const el = document.importNode(prints[id], true);
    for (const a of ['id', 'role', 'tabindex', 'aria-label', 'aria-describedby', 'aria-keyshortcuts']) el.removeAttribute(a);
    el.setAttribute('aria-hidden', 'true');
    $$('.sr', el).forEach((n) => n.remove());
    // the loading state (markup.js ARRIVE): a copy shows its pictures as its wall card does, so a copy of a card whose
    // art is in never shows the preview, and a copy of one still waiting shows it until its own pictures arrive
    if (cards[id] && cards[id].el.hasAttribute('data-in')) el.setAttribute('data-in', ''); else el.removeAttribute('data-in');
    return el;
  }
  G.copyOf = copyOf; // the pack's opening stands its copies on the stage (rituals.js)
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
  G.toHi = (el, id, w) => toHi(el, id, w);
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
  // Each SVG is warmed once a visit (svgs, by its url and fetch mode) and its Image kept: Blink parses every SVG image
  // into a document of its own, and a warm copy dropped and made again parsed another (review 2, 12-11: 611 Images over
  // 242 urls in 26 opens, live documents 84 at base to 327). So the documents are at most the files warmed, never more
  // with each open; the rasters (warmCut) are the ones given back.
  const warm = {}, svgs = new Map();
  const warmSvg = (u, cors) => {
    const k = (cors ? 'c ' : 'i ') + u;
    if (!svgs.has(k)) { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.src = u; svgs.set(k, { i, p: i.decode().catch(() => {}) }); }
    return svgs.get(k).p;
  };
  // warmRim(id, label): a frame printing's files (EX.md 25) warm under their own key; the primary under the card's id
  function warmRim(id, label) {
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
    w.p = Promise.all(urls.map((u) => warmSvg(u.slice(2), u[0] === 'c'))).then(() => { w.done = true; });
  }
  // What an open shows is fetched and decoded before it: once the page's boxes are read (measure), one card per idle
  // period, each card within half a screen of the view gets its frame SVGs (warmRim) and the cut its lens copy takes
  // (warmCut), so a lens opens with its sharp rim and its own cut in its first frame and no picture arrives after the
  // press. An open lens's two neighbours (the arrows' steps) and its other art printings are warmed as it opens; a frame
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
    if (wanted(id)) { warmRim(id); warmCut(prints[id], id); }
    M.idle(warmNext);
  }
  function warmSoon(id) {
    warmQ.push(id);
    if (!warming && lensAt) { warming = true; M.idle(warmNext); }
  }
  function warmLens(id) {
    const order = FIGHTERS.map((f) => f.id), i = order.indexOf(id), n = order.length;
    const now = new Set([id, order[(i + 1) % n], order[(i + n - 1) % n]]);
    for (const x of lensNear) if (!now.has(x) && !near.has(x)) release(x);
    lensNear = now;
    for (const x of now) if (x !== id) warmSoon(x);
    const P = PR && PR.of(id);
    if (P && P.length > 1) M.idle(() => {
      if (!lensNear.has(id)) return;
      for (const p of P.slice(1)) { const t = prints[id].cloneNode(true); PR.apply(t, id, p.label); warmCut(t, id); }
    });
  }
  function unwarmLens() { for (const x of lensNear) if (!near.has(x)) release(x); lensNear = new Set(); }
  // On a touch screen a wall card keeps its baked rim at any drawn width (Kevin, 12-01: "add borders", the frames on every
  // screen): the atlas is one flat raster, where the SVG rim is a masked stack per card that WebKit composites (about 250
  // MB over a phone's wall, the 11-08 "desktop-only frames" read). A 3x phone draws the 600 px strike up to 1.75 times
  // its size; the lens and a card's own page still take the SVGs
  const COARSE = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : { matches: false };
  function unbake(el, w) {
    if (COARSE.matches && el && el.closest('.wall')) return;
    const rim = el && $('.rim[data-bake]', el), fx = el && $('.fx.dzfx[data-fx]', el);
    if ((!rim && !fx) || !(w * DPR > (rim ? +rim.dataset.bake : 600) * 1.15)) return;
    // an alternate printing (printings.js, data-art) holds its own cut of the effect (data-fxp): the wider copy keeps that
    // one; data-fx is the primary's (alt-jarhead-1211h: a reopened lens on Jarhead's wake took the primary's cut back)
    if (fx) {
      const alt = el.dataset.art && fx.dataset.fxp && new Map(fx.dataset.fxp.split(' ').map((x) => x.split('|'))).get(el.dataset.art);
      if (!alt) fx.innerHTML = `<img src="${fx.dataset.fx}" alt="" draggable="false">`;
      delete fx.dataset.fx;
    }
    const id = el.dataset.id;
    if (!rim || !globalThis.FRAMES || !FRAMES.apply(el, id, el.dataset.bd || FRAMES.primary(id))) return;
    const c = cards[id];
    if (c && c.el === el) c.spec = $$('.rim .spec, .gl > .tw', el);
  }
  $$('.wall .card').forEach((el, i) => {
    const id = el.dataset.id;
    prints[id] = INERT.importNode(el, true);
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
    }, { rootMargin: '50% 0px' });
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
    snapDock(dockBar ? dockBar.getBoundingClientRect().width : 0);
    measureWells();
    measuredAt = innerWidth; sy = y;
    if (!warming && warmQ.length && lensAt) { warming = true; M.idle(warmNext); }
  };
  // The dock centres itself by translate: -50%, and its width is its Play cell's text, a fraction of a px (526.48 at
  // 1440), so every well card stood at x.26 and printed resampled (E6b: Turboslide's 50 px well card matched 98.9% of
  // its own pixels). Read at idle with the other boxes, the centring is written in whole px, so a well's card stands on
  // the device grid at scale 1. A phone's dock (no translate) is left alone. w is the dock's width as the caller knows it
  // (the idle read, or the ResizeObserver's entry): its untranslated left edge is the viewport's centre (left: 50% of the
  // viewport, wherever the scrollbar gutter puts it), read before the one write, so it forces no layout or style.
  const dockBar = $('.dock');
  function snapDock(w) {
    if (!dockBar) return;
    if (phoneQ.matches) { dockBar.style.translate = ''; return; }
    const cx = document.documentElement.clientWidth / 2, dpr = devicePixelRatio || 1;
    dockBar.style.translate = `${(Math.round((cx - w / 2) * dpr) / dpr - cx).toFixed(4)}px 0`;
  }
  // your wells' boxes, read at idle with the rest (the dock is fixed, so a scroll never moves them) and again after the
  // dock resizes, so a card that lands in its well (land) reads no layout in its press
  let wellAt = null;
  function measureWells() {
    wellAt = dockBar0 ? { size: dockBar0.dataset.size, iw: innerWidth, ih: innerHeight, you: wells.you.map(rectOf), dock: rectOf(dockBar0) } : null;
  }
  const measureLater = () => M.idle(measure);
  // the page's scroll as its scroll events leave it, so no frame reads it (window.scrollY lays the page out first)
  let sy = 0;
  addEventListener('scroll', () => { sy = scrollY; }, { passive: true });
  const cardRect = (id) => { const c = cards[id]; return measuredAt === innerWidth && c.at ? { x: c.at.x, y: c.at.y - sy, w: c.at.w, h: c.at.h } : rectOf(c.el); };
  const lensRect = () => (measuredAt === innerWidth && lensAt ? { ...lensAt } : rectOf(insCard));
  // a card's place for a cue's pan: its box read only if a listener asks, and then from the idle measure (cardRect)
  const placeOf = (id) => ({ getBoundingClientRect() { const r = cardRect(id); return { x: r.x, y: r.y, left: r.x, top: r.y, width: r.w, height: r.h, right: r.x + r.w, bottom: r.y + r.h }; } });
  if (document.readyState === 'complete') measureLater(); else addEventListener('load', measureLater, { once: true });
  addEventListener('resize', () => { measuredAt = -1; measureLater(); });
  // hover and tilt, the active card only; a fine pointer and motion allowed
  for (const c of Object.values(cards)) {
    const el = c.el;
    // the pocket's box is held while the hand stays (shifted by any scroll since), so no pointermove forces
    // a layout
    el.addEventListener('focus', () => warmRim(c.id));
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') warmRim(c.id);
      if (e.pointerType !== 'mouse' || !fine.matches || RM() || G.ritual) return;
      c.sy = sy;
      c.box = measuredAt === innerWidth && c.home ? { x: c.home.x, y: c.home.y - c.sy, w: c.home.w, h: c.home.h } : rectOf(c.pocket);
      // the cue first, and with the card's place: nothing in this task reads layout after its writes
      cue('ui.hover', placeOf(c.id), { card: c.id });
      el.classList.add('lift'); c.pocket.classList.add('up');
      c.to.rise = 4; write(c);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !fine.matches || RM() || c.drag) return;
      if (!c.box) { c.box = rectOf(c.pocket); c.sy = sy; }
      const r = c.box, top = r.y - (sy - c.sy);
      // a hand that turns back faster than 0.6 card widths a second sounds the tilt (the cue's own cooldown spaces them),
      // sent before the tilt's write and with the card's place, so it reads no layout
      const t = e.timeStamp;
      if (c.tx !== undefined) {
        const v = (((e.clientX - c.tx) / Math.max(1, t - c.tt)) * 1000) / r.w;
        if (c.tdir && Math.sign(v) && Math.sign(v) !== c.tdir && Math.abs(v) > 0.6) cue('card.tilt', placeOf(c.id), { card: c.id });
        if (Math.abs(v) > 0.05) c.tdir = Math.sign(v);
      }
      c.tx = e.clientX; c.tt = t;
      aim(c, clamp((e.clientX - r.x - 6) / (r.w - 12)), clamp((e.clientY - top - 6) / (r.h - 12)));
      write(c);
    });
    el.addEventListener('pointerleave', () => {
      c.box = null;
      if (c.drag) return;
      el.classList.remove('lift'); c.pocket.classList.remove('up');
      rest(c);
    });
    el.addEventListener('focus', () => {
      if (!el.matches(':focus-visible')) return;
      cue('ui.step', placeOf(c.id), { card: c.id });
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

  // press, click and drag. A mouse drags after 3 px, any way. A touch drags at once on a move that is plainly sideways
  // (10 px, more than twice as far across as up or down), then anywhere, down onto the dock included; any other move is
  // the page's scroll, so a thumb's scroll that leans a few px sideways never picks a card up. No timer gates a touch
  // (review 2, 12-11: a 300 ms hold lifted a resting thumb's card and swallowed its scroll and its tap): a press of any
  // length that does not move opens the lens on its release.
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
      if (c.drag || Math.abs(c.to.rx) + Math.abs(c.to.ry) > 0.01) return true; // the tilt's spring home (rituals.js rest); the lift and the turn are written at once
      freeLive(); return false;
    });
  }
  function bindPress(c) {
    let st = null;
    c.el.addEventListener('pointerdown', (e) => {
      warmRim(c.id); // a press opens the lens: a touch, which never hovers, starts its rim's decode here (craft ex10)
      if (e.button !== 0 || G.ritual) return;
      cue('ui.press', placeOf(c.id));
      st = { id: e.pointerId, x: e.clientX, y: e.clientY, type: e.pointerType, moved: false };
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
        if (st.type === 'mouse' || (Math.abs(dx) > 10 && Math.abs(dx) > 2 * Math.abs(dy))) startDrag();
        else if (Math.hypot(dx, dy) > 10) { st = null; return; }
      }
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
      if (was.drag) {
        dockEl.classList.remove('drop');
        const into = !cancel && overDock(e.clientX, e.clientY);
        c.drag = null;
        c.pocket.classList.remove('dragging');
        if (into) { if (!add(c.id)) refuse(c.id); }
        c.el.classList.remove('lift'); c.pocket.classList.remove('up');
        rest(c);
        dropLive(c); // kevinliu.studio phone memory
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
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const k = e.key;
    if (/^Arrow/.test(k)) { e.preventDefault(); walk(c.el, k); }
    else if (k === 'a' || k === 'A') { e.preventDefault(); toggle(c.id); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); openInspect(c.id); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); cue('card.flip', placeOf(c.id)); c.to.flip = c.to.flip ? 0 : 180; write(c); }
  }
  for (const t of tiles) if (!t.classList.contains('card')) t.addEventListener('keydown', (e) => { if (/^Arrow/.test(e.key)) { e.preventDefault(); walk(t, e.key); } });

  // ---------- your team ----------
  // Every change is committed in the input's own task and shows on the next frame (the well's picture, the budget's
  // counter, Play); what moves after is a settle that the next input finishes (motion.js Kit). A removed card says so
  // in the toast with Undo, which puts it back in its slot.
  const K = globalThis.Kit;
  function toggle(id) { if (S.you.includes(id)) removeCard(id); else if (!add(id)) refuse(id); }
  // rival: false leaves the rival to the caller, so a pack names its own cards before the rival they complete
  function add(id, { silent = false, at = -1, rival = true } = {}) {
    if (S.you.includes(id) || !fits(id)) return false;
    if (S.rival.includes(id)) S.rival = [];
    S.you.push(id);
    if (!silent) cue(S.you.length === SIZE ? 'team.complete' : 'team.add');
    teamChanged();
    if (at >= 0 && at < S.you.length - 1) { S.you.splice(S.you.indexOf(id), 1); S.you.splice(at, 0, id); teamChanged(); }
    if (!silent) say(`${titleOf(id)} joined your team, ${spent()} of ${BUDGET} inks`);
    if (rival && S.you.length === SIZE) formRival({ silent });
    return true;
  }
  function removeCard(id, { silent = false } = {}) {
    const at = S.you.indexOf(id);
    S.you = S.you.filter((x) => x !== id);
    cue('team.remove');
    teamChanged();
    say(`${titleOf(id)} left your team, ${spent()} of ${BUDGET} inks`);
    if (!silent && K) K.toast({ id: 'team', text: `${titleOf(id)} left your team`, action: 'Undo', actionIcon: 'undo', onAction: () => undo(id, at) });
  }
  // Undo: the card goes back to the slot it left, and the same toast says so in place. A toast never repeats the dock's
  // count or its Play: the dock shows one team count and one Play at a time (fix 1)
  const joined = (ids) => `${and(ids.map(titleOf))} joined your team`;
  function undo(id, at) {
    if (!add(id, { silent: true, at })) { refuse(id); return; }
    say(`${titleOf(id)} joined your team, ${spent()} of ${BUDGET} inks`);
    if (K) K.toast({ id: 'team', text: joined([id]) });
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
  // a well's picture: the card's poster at its half and its logo (markup.js wellPic), never a copy of the card
  const picOf = (w) => $('.pic', w);
  // logoInto(canvas, id): a card's logo drawn from the wall card's own logo picture, contained and centred, so a well and the
  // readout ask for no second copy of a picture the wall already holds (phone-1-8: a phone whose
  // worker answers the pictures fetches and decodes one copy per <img>). A wall logo not yet loaded (a far card's lazy
  // one) is asked for now, once, and drawn when it lands.
  function logoInto(cv, id) {
    const img = cv && cards[id] && $('.logo img', cards[id].el);
    if (!img) return;
    cv.dataset.logo = id;
    const draw = () => {
      const x = cv.dataset.logo === id && cv.getContext('2d');
      if (!x) return;
      const W = cv.width, H = cv.height, iw = img.naturalWidth || W, ih = img.naturalHeight || H, k = Math.min(W / iw, H / ih);
      x.clearRect(0, 0, W, H);
      try { x.drawImage(img, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k); } catch (e) {}
    };
    if (img.complete && img.naturalWidth) draw();
    else { if (img.loading === 'lazy') img.loading = 'eager'; img.addEventListener('load', draw, { once: true }); }
  }
  // the wells the page printed (meta[name=team]) take their logos from the wall the same way
  for (const w of [...$$('.dock .you .well'), ...$$('.dock .rival .well')]) { const pic = picOf(w), cv = pic && $('.pl canvas', pic); if (cv) logoInto(cv, pic.dataset.id); }
  function setPic(w, id) {
    const p = picOf(w);
    if ((p ? p.dataset.id : '') === (id || '')) return false;
    if (p) p.remove();
    if (id) { $('.hold', w).insertAdjacentHTML('afterend', MARKUP.wellPic(F[id], { media: MEDIA })); logoInto($('.pl canvas', w), id); }
    return true;
  }
  let prerendered = null;
  const was = {};
  const dockBar0 = $('.dock');
  // the team as the visit left it: written on every change, read back at boot (adopt), so a reload, a card page and the
  // battle's way back all hold the same team. It keeps the packs drawn too (draw's counter), so the visit's next pack is
  // its next draw, never its first again. A change also lets go an address team the boot did not take (the battle's way
  // back restored from the back-forward cache, or a hash typed on the wall), so a reload after it keeps the change
  const saveTeam = () => {
    try { sessionStorage.setItem('kl:team', JSON.stringify({ you: S.you, rival: S.rival, seed: S.seed, packs: S.packs })); } catch (e) {}
    if (/(^#|&)you=/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search);
  };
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
      setPic(w, id);
      w.classList.toggle('full', !!id);
      w.setAttribute('aria-label', id ? `Remove ${titleOf(id)}` : `Fill Team, Slot ${i + 1}`);
      w.tabIndex = id ? 0 : -1;
      w.disabled = !id && full;
    });
    wells.rival.forEach((w, i) => {
      const id = S.rival[i];
      setPic(w, id);
      if (id) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', titleOf(id)); } else { w.removeAttribute('role'); w.removeAttribute('aria-label'); }
      w.classList.toggle('full', !!id);
      if (id) { w.setAttribute('role', 'img'); w.setAttribute('aria-label', titleOf(id)); } else { w.removeAttribute('role'); w.removeAttribute('aria-label'); }
    });
    const g = $('.gauge');
    const gn = $('.n', g);
    if (K) K.roll(gn, spent()); else gn.textContent = spent();
    g.setAttribute('aria-label', `${spent()} of ${BUDGET} inks`);
    const pack = $('#pack');
    pack.dataset.state = full ? 'new' : 'open';
    pack.setAttribute('aria-label', full ? 'New Pack' : 'Open Pack');
    pack.removeAttribute('aria-disabled');
    const both = full && S.rival.length === SIZE, out = both ? unheld() : [];
    const playEl = $('#play');
    // held: both teams exist but the battle does not hold one of their cards yet, and the cell says so (ui.css). A team
    // still forming plays too (fill): the press deals the rest first, into the dock, then enters (play)
    playEl.dataset.state = !both ? 'fill' : out.length ? 'held' : 'go';
    if (out.length) playEl.setAttribute('aria-disabled', 'true'); else playEl.removeAttribute('aria-disabled');
    playEl.setAttribute('aria-label', out.length ? `Play, ${and(out.map(titleOf))} Not In The Battle Yet` : 'Play');
    if (dockBar0) dockBar0.dataset.size = S.you.length || S.rival.length ? 'team' : 'compact';
    if (I.id) {
      updateAdd();
      const l = $('#lifted');
      if (l) { l.classList.toggle('mine', S.you.includes(I.id)); l.classList.toggle('theirs', S.rival.includes(I.id)); }
    }
    saveTeam();
    document.dispatchEvent(new CustomEvent('gallery:team', { detail: { you: S.you.slice(), rival: S.rival.slice(), seed: S.seed, complete: both } }));
    // the battle prerenders once both teams exist, so Play shows it at once: at once on a fine pointer, and at moderate
    // eagerness on a touch screen (a phone holds one prerendered page at a time)
    const url = battleUrl();
    if (url !== prerendered) {
      prerendered = url;
      const old = $('#prerender');
      if (old) old.remove();
      // kevinliu.studio phone memory: on a touch screen or a small-memory device the battle is not held prerendered while the wall is browsed;
      // Play's own press (pointerdown, before its click) starts it, so the page it opens is already loading (redesign A, S7)
      const lean = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4;
      if (url && lean && !playEl.dataset.pr && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        playEl.dataset.pr = '1';
        playEl.addEventListener('pointerdown', () => {
          if (!prerendered || playEl.dataset.state !== 'go' || $('#prerender')) return;
          const s = document.createElement('script');
          s.type = 'speculationrules'; s.id = 'prerender';
          s.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: [prerendered], eagerness: 'immediate' }] });
          document.head.append(s);
        });
      }
      if (url && !lean && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
        // right after the add's own paint (an idle period, at most 50 ms on), so the add that completes the teams never
        // shares its frame with the rule and a quick Play still finds the battle prerendering
        M.idle(() => {
          if (prerendered !== url || $('#prerender')) return;
          const s = document.createElement('script');
          s.type = 'speculationrules'; s.id = 'prerender';
          s.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: [url], eagerness: fine.matches ? 'immediate' : 'moderate' }] });
          document.head.append(s);
        }, 50);
      }
    }
  }
  wells.you.forEach((w, i) => w.addEventListener('click', () => {
    if (G.ritual) return;
    const id = S.you[i];
    if (id) removeCard(id); else deal();
  }));

  // ---------- the rival: formed once your team is whole ----------
  function formRival({ silent = false } = {}) {
    if (S.rival.length === SIZE && !S.rival.some((id) => S.you.includes(id))) { teamChanged(); return; }
    S.rival = Engine.rivalHand(RULES, FIGHTERS.filter((f) => inBattle(f.id)), S.you, S.seed);
    cue('rival.deal');
    teamChanged();
    if (!silent) say(`Rival: ${and(S.rival.map(titleOf))}`);
  }
  // adopt({ you, rival, seed }): a whole state at once (a saved visit, the page's printed team, a caller), checked as an
  // add would check it; returns whether it took
  function adopt(o) {
    if (!o) return false;
    const ok = (ids) => Array.isArray(ids) && ids.every((id) => cards[id]) && new Set(ids).size === ids.length;
    const you = ok(o.you) ? o.you.slice(0, SIZE) : null;
    if (!you || spent(you) > BUDGET) return false;
    if (Number(o.seed) > 0) S.seed = Math.floor(Number(o.seed));
    if (Number(o.packs) > S.packs) S.packs = Math.floor(Number(o.packs));
    S.you = you;
    // a rival is kept whatever the team's length, as the visit keeps it after a Remove (one rule for the visit and the
    // boot): a whole rival that shares no card with the team
    S.rival = ok(o.rival) && o.rival.length === SIZE && spent(o.rival) <= BUDGET && !o.rival.some((id) => you.includes(id)) ? o.rival.slice() : [];
    if (you.length === SIZE && !S.rival.length) S.rival = Engine.rivalHand(RULES, FIGHTERS.filter((f) => inBattle(f.id)), S.you, S.seed);
    teamChanged();
    return true;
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
    // the three well pictures are the cross-document transition's named elements (the battle lands them in its slots)
    try { sessionStorage.setItem('kl:handoff', JSON.stringify({ ids: S.you.slice(), at: Date.now() })); } catch (e) {}
    wells.you.forEach((w, i) => { const p = picOf(w); if (p) p.style.viewTransitionName = `vt-w${i}`; });
    cue('entry', $('#play')); // the entry's glints and riser (r4/sound entryCues), from the press
    // the battle's way back is the wall's own entry with the team in its address and no card in its state
    // and the wall's scroll, so Leave lands where Play was pressed (Back restores it by itself)
    const away = () => { try { sessionStorage.setItem('kl:wally', String(Math.round(root.scrollTop || scrollY))); } catch (e) {} history.replaceState(null, '', location.pathname.replace(/\/cards\/[^/]+$/, '/') + location.search + `#you=${S.you.join(',')}&rival=${S.rival.join(',')}&seed=${S.seed}`); location.assign(url); };
    // Play pressed over an open lens (a wide screen's dock stays live): the lens closes first and its own history entry
    // goes (a step back), so Back from the battle lands on the wall, closed, with no dead step behind it
    if (I.id && history.state && history.state.card) {
      let done = false;
      const once = () => { if (done) return; done = true; removeEventListener('popstate', once); away(); };
      addEventListener('popstate', once);
      closeInspect(false);
      setTimeout(once, 400); // a step back that never lands still leaves
      return;
    }
    if (I.id) closeInspect(true);
    away();
  }
  addEventListener('pageshow', () => { leaving = false; wells.you.forEach((w) => { const p = picOf(w); if (p) p.style.viewTransitionName = ''; }); });
  function play() {
    if (G.ritual) return; // a pack's tear in the hand
    // a team still forming is filled first: the pack deals the rest into the dock, its opening plays, and the battle opens
    // once the cards have landed (an input lands them at once; Esc stays on the wall)
    if (S.you.length < SIZE && !leaving) { if (deal({ then: go })) return; }
    if (!battleUrl()) { // held for a card the battle does not hold yet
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
  // deal(): the Pack key's press. A team still forming is completed; a whole team is dealt again (New Pack). Your three and
  // the rival are committed in this task, so the next frame shows both teams and Play live; the reveal is a flourish over
  // the wall that any input ends (rituals.js). o.ids: these cards instead of a draw (the judges' scripts deal this way).
  function deal(o = {}) {
    if (G.ritual) G.ritual.finish();
    const before = { you: S.you.slice(), rival: S.rival.slice() };
    if (S.you.length >= SIZE) { S.you = []; S.rival = []; }
    const given = Array.isArray(o.ids) && o.ids.length && o.ids.every((id) => cards[id]) ? o.ids.slice(0, SIZE - S.you.length) : null;
    let ids = given || draw();
    // New Pack never deals the team it replaces: a draw of the same three draws again (the next pack, a few at most)
    const same = (a) => a && a.length === before.you.length && a.every((id) => before.you.includes(id));
    for (let k = 0; !given && before.you.length === SIZE && same(ids) && k < 8; k++) ids = draw();
    if (!ids || !ids.length || spent([...S.you, ...ids]) > BUDGET) { Object.assign(S, before); return null; }
    S.you = [...S.you, ...ids];
    const rivalWas = S.rival.join();
    // the pack sounds once, at its press: its costliest card's reveal and fanfare, and the seat (r4/sound packCues)
    cue('pack.reveal', $('#pack'), { cost: Math.max(...ids.map((id) => cost(id))), n: ids.length, base: S.you.length - ids.length });
    if (S.you.length === SIZE && !(S.rival.length === SIZE && !S.rival.some((id) => S.you.includes(id)))) S.rival = Engine.rivalHand(RULES, FIGHTERS.filter((f) => inBattle(f.id)), S.you, S.seed);
    teamChanged();
    say(`Pack: ${and(ids.map(titleOf))}, ${spent()} of ${BUDGET} inks${S.rival.length === SIZE ? `. Rival: ${and(S.rival.map(titleOf))}` : ''}`);
    // the toast names the cards dealt, and Undo puts back the team (and rival) the pack replaced; the dock keeps the one
    // count and the one Play
    // (only while the team is still the one the pack dealt)
    const dealt = S.you.join();
    // Undo answers as Remove's does: the status line and the same toast say the team it put back (no toast for an empty one)
    if (K) K.toast({ id: 'pack', text: joined(ids), action: 'Undo', actionIcon: 'undo', onAction: () => {
      if (S.you.join() !== dealt) return;
      if (G.ritual) G.ritual.finish();
      S.you = before.you; S.rival = before.rival;
      teamChanged();
      if (before.you.length) { say(`${and(before.you.map(titleOf))} joined your team, ${spent()} of ${BUDGET} inks`); K.toast({ id: 'pack', text: joined(before.you) }); }
      else say(`${spent()} of ${BUDGET} inks`);
    } });
    // the pack opens over the wall (rituals.js opening); o.then runs once its cards have landed, or on the next paint
    // when it does not play (reduced motion, a quiet deal), after a beat in which the dock shows the team
    const opened = !o.quiet && R.reveal && R.reveal(ids, { base: S.you.length - ids.length, rival: S.rival.join() !== rivalWas, then: o.then });
    if (o.then && !opened) { if (K) K.afterPaint(() => setTimeout(o.then, 350)); else setTimeout(o.then, 350); }
    return { you: S.you.slice(), rival: S.rival.slice(), seed: S.seed };
  }
  G.deal = deal;
  const openPack = (o = {}) => deal(o);

  // ---------- the readout: the card under the hand, read out in the dock ----------
  // Its logo, what it is and its live address, written in the task of the hover or focus that names the card (a text
  // swap on touch, where it follows the card nearest the screen's middle as the wall scrolls). On a wide screen it floats
  // over the pill (ui.css), so it never moves the dock, and it never describes a card the dock or itself stands over. The dock's width follows its team and morphs by clip-path (a settle).
  const readout = $('.dock .readout'), rLogo = readout && $('.rlogo', readout), rWhat = readout && $('.rwhat', readout), rLive = readout && $('.rlive', readout);
  let readId = null, dockAt = null;
  // the dock and the readout over it, read once (the dock is fixed) and again after a resize: a card any part of which
  // stands under them is not described, so the readout never covers the card it names. The readout is as wide as its
  // line (ui.css), centred on the dock: each card's width is measured once, off the page, in the readout's own fonts
  // (a canvas, no layout), so the test is the box the readout would take for that card
  addEventListener('resize', () => { dockAt = null; });
  const readW = {};
  let measureCx = null, fWhat = '', fLive = '';
  // the readout's fonts are read at idle, so a first hover reads no style either
  const fontsOf = () => {
    if (measureCx || !readout) return;
    measureCx = document.createElement('canvas').getContext('2d');
    const a = getComputedStyle(rWhat), b = getComputedStyle(rLive);
    fWhat = `${a.fontWeight} ${a.fontSize} ${a.fontFamily}`; fLive = `${b.fontWeight} ${b.fontSize} ${b.fontFamily}`;
  };
  M.idle(fontsOf);
  const widthOf = (id) => {
    if (readW[id] != null) return readW[id];
    fontsOf();
    measureCx.font = fWhat; const w1 = measureCx.measureText(F[id].what || '').width;
    measureCx.font = fLive; const w2 = measureCx.measureText(MARKUP.hostOf(F[id].url || '')).width;
    return (readW[id] = Math.ceil(6 + 28 + 10 + w1 + 10 + w2 + 14));
  };
  const under = (id) => {
    // (the dock's box from the idle read with the wells', so a first hover reads no layout either)
    if (!dockAt) { const r = wellAt && wellAt.iw === innerWidth && wellAt.ih === innerHeight ? wellAt.dock : rectOf(dockBar0); dockAt = { x: r.x, y: r.y, w: r.w, h: r.h, cx: r.x + r.w / 2, max: innerWidth - 32 }; }
    const r = cardRect(id), d = dockAt;
    if (!r) return false;
    const hw = Math.min(widthOf(id), d.max) / 2;
    const hit = (x, y, w, h) => r.x < x + w && r.x + r.w > x && r.y < y + h && r.y + r.h > y;
    return hit(d.x, d.y, d.w, d.h) || hit(d.cx - hw, d.y - 48, hw * 2, 48);
  };
  function setRead(id) {
    if (!readout) return;
    if (id && fine.matches && under(id)) id = null;
    if (id === readId) return;
    readId = id;
    if (!id) { hideRead(); delete dockBar0.dataset.reading; return; }
    const l = (MEDIA[id] || {}).logo;
    if (l) { logoInto(rLogo, id); rLogo.hidden = false; rLogo.style.setProperty('--lg', l.ground || 'transparent'); } else rLogo.hidden = true;
    rWhat.textContent = (F[id].what || '').replace(/(\d) v (\d)/g, '$1\u00a0v\u00a0$2'); // a score (7 v 7) never breaks at its v
    rLive.textContent = MARKUP.hostOf(F[id].url || '');
    // its arrival rises 4 px in over --t-in from the frame the hover names a card; from one card to the next it is a text
    // swap (and always on touch, where it follows the scroll)
    const fresh = readout.hidden || 'out' in readout.dataset;
    delete readout.dataset.out;
    readout.hidden = false;
    dockBar0.dataset.reading = '';
    if (fresh && K && fine.matches) K.fade(readout, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { token: 'in' });
  }
  // it leaves over --t-out (it takes no pointer at any time), and is hidden once the fade is done unless a card came back
  function hideRead() {
    if (readout.hidden) return;
    const a = K && fine.matches ? K.fade(readout, [{ opacity: 1 }, { opacity: 0 }], { token: 'out' }) : null;
    if (!a) { readout.hidden = true; return; }
    readout.dataset.out = '';
    a.addEventListener('finish', () => { if ('out' in readout.dataset) { delete readout.dataset.out; readout.hidden = true; } });
  }
  G.setRead = setRead;
  // a toast takes the readout's place over the dock (ui.css .readout[data-toast]): marked on the readout alone
  if (readout) document.addEventListener('kit:toast', (e) => readout.toggleAttribute('data-toast', !!e.detail.on));
  if (readout && wallEl) {
    wallEl.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || !fine.matches) return; const c = e.target.closest('.card'); if (c && c.dataset.id && cards[c.dataset.id]) setRead(c.dataset.id); });
    wallEl.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setRead(null); });
    wallEl.addEventListener('focusin', (e) => { const c = e.target.closest('.card'); if (c && cards[c.dataset.id]) setRead(c.dataset.id); });
    wallEl.addEventListener('focusout', (e) => { if (fine.matches && !wallEl.contains(e.relatedTarget)) setRead(null); });
    if (!fine.matches && 'IntersectionObserver' in globalThis) {
      const mid = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { const c = $('.card', e.target); if (c && cards[c.dataset.id]) setRead(c.dataset.id); } }, { rootMargin: '-48% 0px -48% 0px' });
      for (const c of Object.values(cards)) mid.observe(c.pocket);
    }
  }
  if (dockBar0 && typeof ResizeObserver === 'function') {
    let w0 = 0, held = false;
    new ResizeObserver((es) => {
      const e = es[es.length - 1], b = e.borderBoxSize && e.borderBoxSize[0];
      const w = b ? b.inlineSize : dockBar0.offsetWidth;
      if (held) return;
      const d = w - w0, first = !w0;
      w0 = w;
      snapDock(w);
      if (Math.abs(d) >= 0.5) { wellAt = null; dockAt = null; M.idle(measureWells); }
      if (first || Math.abs(d) < 0.5 || !K || phoneQ.matches) return;
      if (d > 0) { K.fade(dockBar0, [{ clipPath: `inset(0 ${(d / 2).toFixed(1)}px round 22px)` }, { clipPath: 'inset(0 0 round 22px)' }], { token: 'spring' }); return; }
      // a shrinking dock holds its width while the clip closes in, then lets go
      held = true;
      dockBar0.style.width = `${w - d}px`;
      const a = K.fade(dockBar0, [{ clipPath: 'inset(0 0 round 22px)' }, { clipPath: `inset(0 ${(-d / 2).toFixed(1)}px round 22px)` }], { token: 'out' });
      const done = () => { held = false; dockBar0.style.width = ''; };
      if (a) { a.addEventListener('finish', done); a.addEventListener('cancel', done); } else done();
    }).observe(dockBar0);
  }

  // ---------- inspection: the lens holds the lifted card and its record ----------
  const ins = $('#inspect'), insCard = $('.ins-card', ins), sheetHead = $('.sheet-head', ins), sheetBody = $('.sheet-body', ins);
  const addBtn = $('.addbtn', ins), visit = $('.visit', ins), closeBtn = $('.close', ins), room = $('.room', ins);
  const srcKey = $('.src', ins), pageKey = $('a[data-page]', ins), recEl = $('.rec', ins), swapEl = $('.swapin', ins), sheetEl = $('.sheet', ins);
  const stepKeys = { prev: $('[data-step="prev"]', ins), next: $('[data-step="next"]', ins) };
  const lposRolls = $$('[data-lpos] [data-roll]', ins);
  const ORDER = FIGHTERS.map((f) => f.id).filter((id) => cards[id]);
  // the card one step away in Kevin's order, round the end
  const nextOf = (id, dir) => ORDER[(ORDER.indexOf(id) + (dir > 0 ? 1 : ORDER.length - 1)) % ORDER.length];
  // a card's page: the site's own address where it sets one (language-prefixed), else the round's
  const pageOf = (id) => (typeof globalThis.__cardHref === 'function' ? globalThis.__cardHref(id) : `cards/${id}/`);
  // Add To Team says what a press does here: Add To Team (it fits), Remove (it is yours), Swap In (the team is whole and a
  // swap fits the budget: the chooser), Team Full (no swap fits), or Over Budget where it costs more
  const swapsOf = (id) => S.you.map((cur, slot) => ({ slot, cur, after: spent() - cost(cur) + cost(id) })).map((r) => ({ ...r, ok: r.after <= BUDGET && battleTakes(S.you.map((x, i) => (i === r.slot ? id : x))) }));
  function updateAdd() {
    const id = I.id;
    if (!id) return;
    const mine = S.you.includes(id);
    const full = S.you.length >= SIZE;
    const state = mine ? 'remove' : fits(id) ? 'add' : full ? (swapsOf(id).some((r) => r.ok) ? 'swap' : 'full') : 'over';
    addBtn.dataset.state = state;
    if (state === 'full' || state === 'over') addBtn.setAttribute('aria-disabled', 'true'); else addBtn.removeAttribute('aria-disabled');
    addBtn.setAttribute('aria-label', state === 'remove' ? `Remove ${titleOf(id)}` : MARKUP.ADD_LABEL[state]);
    if (state !== 'swap' && !swapEl.hidden) closeSwap();
    else if (state === 'swap' && !swapEl.hidden) openSwap(false);
  }
  // The Swap In chooser (C graft): one row per slot, each naming the card it replaces and the budget after the swap
  // ("6 / 7 ink"); a row that would pass the budget is shown and disabled. Choosing one commits in its own click task.
  function openSwap(raise = true) {
    const id = I.id;
    swapEl.replaceChildren(...swapsOf(id).map((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swaprow';
      b.dataset.slot = String(r.slot);
      if (!r.ok) b.setAttribute('aria-disabled', 'true');
      b.innerHTML = `${MARKUP.wellPic(F[r.cur], { media: MEDIA })}<span class="sn">${MARKUP.esc(titleOf(r.cur))}</span><span class="sb"><span class="n">${r.after}</span> / ${BUDGET} <span class="unit">ink</span></span>`;
      b.setAttribute('aria-label', `${titleOf(r.cur)}, ${r.after} of ${BUDGET} inks`);
      return b;
    }));
    swapEl.hidden = false;
    addBtn.setAttribute('aria-expanded', 'true');
    // the narrow lens's sheet rises to full in this task, so the rows show under the press on the next frame (at its peek
    // they stood below the screen)
    if (raise && G.sheetFull) G.sheetFull();
  }
  function closeSwap() { swapEl.hidden = true; swapEl.replaceChildren(); addBtn.setAttribute('aria-expanded', 'false'); }
  // swap(slot, id): the card takes that slot, the one there leaves (the toast says so, with Undo), the rival is dealt
  // again against the new team if it shares a card; committed in the caller's task
  function swap(slot, id) {
    const cur = S.you[slot];
    if (!cur || !cards[id] || S.you.includes(id)) return false;
    const after = spent() - cost(cur) + cost(id);
    if (after > BUDGET) return false;
    const before = { you: S.you.slice(), rival: S.rival.slice() };
    S.you = S.you.map((x, i) => (i === slot ? id : x));
    if (S.rival.includes(id)) S.rival = Engine.rivalHand(RULES, FIGHTERS.filter((f) => inBattle(f.id)), S.you, S.seed);
    teamChanged();
    say(`${titleOf(id)} joined your team, ${titleOf(cur)} left, ${spent()} of ${BUDGET} inks`);
    // Undo puts back the team and the rival the swap replaced, as the pack's Undo does (only while the team is still the
    // one the swap made), and the same toast says so in place
    const made = S.you.join();
    if (K) K.toast({ id: 'team', text: `${titleOf(cur)} left your team`, action: 'Undo', actionIcon: 'undo', onAction: () => {
      if (S.you.join() !== made) return;
      S.you = before.you; S.rival = before.rival;
      teamChanged();
      say(`${titleOf(cur)} joined your team, ${spent()} of ${BUDGET} inks`);
      K.toast({ id: 'team', text: joined([cur]) });
      land(cur);
    } });
    land(id);
    return true;
  }
  swapEl.addEventListener('click', (e) => {
    const b = e.target.closest('.swaprow');
    if (!b || b.getAttribute('aria-disabled') === 'true' || !I.id) return;
    swap(Number(b.dataset.slot), I.id);
    closeSwap();
    updateAdd();
  });
  // A card that joins lands in its well from where it stands (the lens card): its picture is drawn from that rect to the
  // well's on --spring, a settle; the well already holds it
  function land(id) {
    const i = S.you.indexOf(id), w = wells.you[i], p = w && picOf(w);
    const from = I.id === id ? lensRect() : cardRect(id);
    if (!p || !K || !from) return;
    p.style.zIndex = '5';
    // the well's box as the idle read holds it (the press reads no layout); a dock that changed since reads it once
    const wa = wellAt && wellAt.size === dockBar0.dataset.size && wellAt.iw === innerWidth && wellAt.ih === innerHeight ? wellAt.you[i] : null;
    const a = K.tail(p, from, { uniform: false, to: wa || undefined });
    const done = () => { p.style.zIndex = ''; };
    if (a) { a.addEventListener('finish', done); a.addEventListener('cancel', done); } else done();
  }
  addBtn.addEventListener('click', () => {
    const id = I.id;
    if (!id) return;
    const st = addBtn.dataset.state;
    if (st === 'swap') { if (swapEl.hidden) openSwap(); else closeSwap(); return; }
    if (addBtn.getAttribute('aria-disabled') === 'true') { refuse(id); return; }
    const had = S.you.includes(id);
    toggle(id);
    if (!had && S.you.includes(id)) land(id);
    updateAdd();
  });
  // Each card's record, typeset and parsed once into a template: at idle after boot, one card per idle period, or on
  // demand. A lift then only clones it.
  const sheets = {};
  globalThis.__sheetDrop = (id) => { if (id) { delete sheets[id]; return; } for (const k in sheets) delete sheets[k]; if (I.id && recEl.dataset.id === I.id) { recEl.dataset.id = ''; writeSheet(I.id); } };
  const sheetOf = (id) => {
    if (!sheets[id]) { const t = document.createElement('template'); t.innerHTML = MARKUP.sheet(F[id], MEDIA, { stills: inBattle(id) }); sheets[id] = t; }
    return sheets[id];
  };
  {
    const queue = FIGHTERS.map((f) => f.id);
    // one card per idle period, more while the period has room
    const next = (d) => { do { const id = queue.shift(); sheetOf(id); } while (queue.length && d && d.timeRemaining() > 3); if (queue.length) M.idle(next); };
    addEventListener('load', () => M.idle(next), { once: true });
  }
  // A card's record, written into the lens in the task that opens or steps it: its head (logo, name, what) beside Close,
  // its keys' addresses, the record itself with the printings before the pinned commit, its place in Kevin's order and
  // the step keys' names. Stepping, the four figures roll from the last card's numbers to this one's.
  // A scroll position is written only once it has moved (its scroll event says so): writing one lays the page out
  // first, in whatever frame writes it.
  let sheetMoved = false, lensMoved = false;
  sheetBody.addEventListener('scroll', () => { sheetMoved = sheetBody.scrollTop !== 0; }, { passive: true });
  ins.addEventListener('scroll', () => { lensMoved = ins.scrollTop !== 0; }, { passive: true });
  const top0 = (el, moved) => { if (moved) el.scrollTop = 0; return false; };
  // The lens's one primary (Add To Team, Swap In) on the card's own colour at 7:1 for its label (BRIEF 4): the card's energy
  // where white or near-black ink reads at 7:1 on it, else its deep colour, else ink, with the ink that reads best (WCAG
  // relative luminance). The same rule as the card page's Battle key (kevinliu-studio src/lib/cards.ts primaryOf). The
  // colours are the wall card's own (markup.js card(): --e and --d on its inline style), read without a layout.
  const lum = (hex) => { const n = hex.slice(1), c = (n.length === 3 ? [...n].map((x) => x + x).join('') : n).match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const prim = {};
  function primaryOf(id) {
    if (prim[id]) return prim[id];
    const st = cards[id].el.style, INK = '#1a1714', DARK = lum('#111111');
    for (const bg of [st.getPropertyValue('--e').trim(), st.getPropertyValue('--d').trim(), INK].filter((x) => /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(x))) {
      const L = lum(bg), w = contrast(L, 1), k = contrast(L, DARK);
      if (Math.max(w, k) >= 7) return (prim[id] = { bg, ink: w >= k ? '#ffffff' : '#111111' });
    }
    return (prim[id] = { bg: INK, ink: '#ffffff' });
  }
  const printsEl = document.createElement('div');
  printsEl.className = 'prints';
  function writeSheet(id) {
    sheetMoved = top0(sheetBody, sheetMoved); // before the write, while the lens's layout is clean
    if (recEl.dataset.id === id) return;
    const was = recEl.dataset.id ? [...$$('.figs .fig b', recEl)].map((b) => b.textContent) : null;
    const frag = sheetOf(id).content.cloneNode(true);
    $('.rhead', sheetHead).replaceWith($('.rhead', frag));
    const pin = $('.pin', frag) || $('.credit', frag);
    if (pin) pin.before(printsEl); else frag.append(printsEl);
    recEl.replaceChildren(frag);
    recEl.dataset.id = id;
    const f = F[id];
    visit.href = f.url || '#';
    const host = MARKUP.hostOf(f.url || '');
    $('.host', visit).textContent = host;
    visit.style.setProperty('--hn', String(Math.max(1, host.length))); // its length: the address fits its key by its size (ui.css)
    visit.hidden = !f.url;
    const src = MARKUP.sourceOf(f);
    srcKey.href = src || '#';
    srcKey.hidden = !src;
    pageKey.href = pageOf(id);
    ins.style.setProperty('--hue', cards[id].el.dataset.hue || '250');
    const pr = primaryOf(id);
    ins.style.setProperty('--hc', pr.bg); ins.style.setProperty('--hc-ink', pr.ink); ins.style.setProperty('--hc-away', pr.ink === '#ffffff' ? '#000000' : '#ffffff');
    closeSwap();
    const at = ORDER.indexOf(id) + 1;
    if (K && lposRolls.length === 2) { K.roll(lposRolls[0], at); K.roll(lposRolls[1], ORDER.length); }
    // the step keys are icon keys: their tooltip (the site's [data-tip]) says their accessible name, the card they step to
    for (const [k, dir] of [['prev', -1], ['next', 1]]) if (stepKeys[k]) { const n = titleOf(nextOf(id, dir)); stepKeys[k].setAttribute('aria-label', n); stepKeys[k].dataset.tip = n; }
    // the figures roll from the last card's numbers (the same column count rolls digit by digit)
    if (was && K) $$('.figs .fig b', recEl).forEach((b, i) => { const v = b.textContent; if (was[i] != null && was[i] !== v) { b.dataset.v = was[i]; b.textContent = was[i]; b.setAttribute('data-roll', ''); K.roll(b, v); } });
  }
  const litRow = (e, on) => {
    const s = e.target.closest('.stat'), face = s && s.parentElement;
    const row = s && sheetBody.querySelectorAll('.figs .fig')[[...face.children].indexOf(s)];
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
  // Art printings (EX.md 24, k6 install 11-05): a card with alternate art (media.gen.js printings, printings.js) shows a
  // picker in the lens, one button per printing, each showing that printing's own subject at its smallest cut (round 5,
  // Kevin 12-18: no "Art / Alt art 2" text pills; the name is the button's accessible name and its tooltip). A press prints that art on the lens card, on its wall card and
  // on every later copy of it (prints[id]) for this visit. Style (data-card-style) and art are independent; the battle
  // prints the primary only.
  const PR = globalThis.PRINTINGS || null;
  const arts = document.createElement('div');
  arts.className = 'arts lart';
  arts.setAttribute('role', 'group');
  arts.setAttribute('aria-label', 'Art');
  arts.hidden = true;
  // under the lens card, as the card page's stand holds them (round 6, Kevin 12-19), not in the record; after the card in
  // the dialog's order, so Tab reaches them before the step keys and the record
  insCard.after(arts);
  const artNow = {};
  // each card's picker is built once and kept (artBtns), and its pictures are asked for only after the step's next paint,
  // so stepping the lens paints the card first (round 5 A/B: a fresh lazy <img> per printing per step cost lens-step ~100 ms)
  const artBtns = {};
  function setArts(id) {
    const P = PR && PR.of(id);
    arts.hidden = !P;
    if (!P) { arts.replaceChildren(); return; }
    arts.style.setProperty('--n', String(P.length)); // the narrow tray sizes its thumbnails by their count (ui.css .lart)
    const now = artNow[id] || P[0].label;
    let bs = artBtns[id];
    if (!bs) {
      const m = (globalThis.MEDIA || {}).media || {}, ims = [];
      bs = artBtns[id] = P.map((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pthumb';
        b.dataset.art = p.label;
        b.setAttribute('aria-label', p.name);
        b.title = p.name;
        const pop = p.primary ? (m[id] || {}).pop : p.pop, cut = pop && pop.cuts && pop.cuts[0];
        if (cut) {
          const i = document.createElement('img');
          i.alt = ''; i.decoding = 'async'; i.draggable = false;
          i.width = 56; i.height = 40;
          ims.push([i, cut[1]]);
          b.append(i);
        }
        return b;
      });
      requestAnimationFrame(() => setTimeout(() => { for (const [i, src] of ims) i.src = src; }));
    }
    for (const b of bs) b.setAttribute('aria-pressed', String(b.dataset.art === now));
    arts.replaceChildren(...bs);
  }
  function art(id, label) {
    const P = PR && PR.of(id);
    if (!P) return null;
    const want = (P.find((p) => p.label === label) || P[0]).label;
    artNow[id] = want;
    PR.apply(prints[id], id, want);
    if (cards[id]) PR.apply(cards[id].el, id, want);
    const lens = I.id === id ? $('#lifted', insCard) : null;
    if (lens) { PR.apply(lens, id, want); toHi(lens, id, lensRect().w, true); }
    if (I.id === id) setArts(id);
    return want;
  }
  arts.addEventListener('click', (e) => { const b = e.target.closest('button[data-art]'); if (b && I.id) art(I.id, b.dataset.art); });
  // Frame printings (EX.md 25, Kevin 11-06; brought back 12-20: "we had varieties for the border and frame art ... give
  // the option to customize this too"): a card with alternate frames shows a row of them in its record, one button per
  // frame as a swatch of it on this card, primary first. A press prints that frame on the lens card, its wall card and every later copy for
  // this visit (prints[id]), as the art printing does, independent of the art and of the style; the battle prints the
  // primary. The row reads design/frame-names.gen.js (labels and names), fetched at idle after load and by the first lens
  // (loadNames: every card has three frames or more since 12-21, so their names left the wall's first bytes; a
  // translated home names its own copy in FRAMENAMES_SRC); the frames' markup (design/frames.gen.js, frames.js, 70 KB)
  // is fetched on the row's first use (loadFrames), so a page that never asks for one never loads it.
  let NAMES = globalThis.FRAMENAMES || null;
  const FRS = () => globalThis.FRAMES || null;
  const addScript = (src) => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false; // run in order: frames.js reads the sets frames.gen.js defines
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });
  let namesP = null;
  function loadNames() {
    if (NAMES) return Promise.resolve(NAMES);
    if (namesP) return namesP;
    return (namesP = addScript(globalThis.FRAMENAMES_SRC || 'design/frame-names.gen.js').then(() => {
      if (!globalThis.FRAMENAMES) throw new Error('frame names');
      return (NAMES = globalThis.FRAMENAMES);
    }).catch((e) => { namesP = null; throw e; }));
  }
  if (!NAMES) addEventListener('load', () => setTimeout(() => M.idle(() => loadNames().catch(() => {})), 1500), { once: true });
  let framesP = null;
  function loadFrames() {
    if (FRS()) return loadNames().then(FRS);
    if (framesP) return framesP;
    return (framesP = Promise.all([loadNames(), addScript('design/frames.gen.js'), addScript('frames.js')]).then(() => {
      if (!FRS()) throw new Error('frames');
      return FRS();
    }).catch((e) => { framesP = null; throw e; }));
  }
  // the names are always design/frame-names.gen.js's, before and after the frames' markup is in, so a page that renames
  // them there (a translated home) is read the same way by the row, its tooltips and the status line
  const nameOf = (id, label) => (((NAMES || {})[id] || []).find((x) => x[0] === label) || [])[1];
  const frameList = (id) => {
    const fs = FRS() && FRS().of(id);
    return fs ? fs.map((f) => ({ ...f, name: nameOf(id, f.label) || f.name })) : ((NAMES || {})[id] || []).map(([label, name]) => ({ label, name }));
  };
  const frs = document.createElement('div');
  frs.className = 'arts frs';
  frs.setAttribute('role', 'group');
  frs.setAttribute('aria-label', 'Frame');
  frs.hidden = true;
  printsEl.append(frs);
  const frameNow = {};
  // each frame is a swatch, that frame printed on this card's top-left corner (tools/frame-thumbs.mjs bakes them,
  // design/frame-thumbs/<id>.<label>.webp, Kevin 12-20: "make the previews better instead of just buttons"), named by
  // its label and tooltip and ringed when picked, as the art tray's are; a card's swatches are built once (frameBtns) and
  // asked for only after the next paint of the first lens that shows them, so the wall never loads one
  const frameBtns = {};
  function setFrames(id) {
    if (!NAMES) { frs.hidden = true; loadNames().then(() => { if (I.id === id) setFrames(id); }, () => {}); return; }
    const F = frameList(id);
    frs.hidden = F.length < 2;
    if (frs.hidden) { frs.replaceChildren(); return; }
    const now = frameNow[id] || F[0].label;
    let bs = frameBtns[id];
    if (!bs || bs.length !== F.length) {
      const ims = [];
      bs = frameBtns[id] = F.map((f) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pthumb';
        b.dataset.frame = f.label;
        b.setAttribute('aria-label', f.name);
        b.title = f.name;
        const i = document.createElement('img');
        i.alt = ''; i.decoding = 'async'; i.draggable = false;
        i.width = 56; i.height = 40;
        ims.push([i, `design/frame-thumbs/${id}.${f.label}.webp`]);
        b.append(i);
        return b;
      });
      requestAnimationFrame(() => setTimeout(() => { for (const [i, src] of ims) i.src = src; }));
    }
    for (const b of bs) b.setAttribute('aria-pressed', String(b.dataset.frame === now));
    frs.replaceChildren(...bs);
  }
  // frame(id, label): the press is marked at once; the frame prints as soon as the frames' markup is in (at once after
  // the first use), on the card it was asked for even if the lens has stepped on
  function frame(id, label) {
    const F = frameList(id);
    if (!F.length) return null;
    const want = (F.find((f) => f.label === label) || F[0]).label;
    frameNow[id] = want;
    if (I.id === id) setFrames(id);
    const print = (X) => {
      if (frameNow[id] !== want) return;
      X.apply(prints[id], id, want);
      if (cards[id]) X.apply(cards[id].el, id, want);
      const lens = I.id === id ? $('#lifted', insCard) : null;
      if (lens) X.apply(lens, id, want);
    };
    if (FRS()) print(FRS()); else loadFrames().then(print, () => {});
    return want;
  }
  frs.addEventListener('click', (e) => { const b = e.target.closest('button[data-frame]'); if (b && I.id) frame(I.id, b.dataset.frame); });
  // a press on the lens card itself (a click, a tap, Enter or Space) prints its next frame, wrapping, and the row's pick
  // follows (Kevin 12-20: "make clicking the card also change frame"); the status line names it
  function nextFrame(id) {
    if (!NAMES) { loadNames().then(() => { if (I.id === id) nextFrame(id); }, () => {}); return null; }
    const F = frameList(id);
    if (F.length < 2) return null;
    const at = F.findIndex((f) => f.label === (frameNow[id] || F[0].label));
    const f = F[(at + 1) % F.length];
    loadFrames().then(() => warmRim(id, f.label), () => {});
    frame(id, f.label);
    say(`${titleOf(id)}: ${f.name}`);
    return f.label;
  }
  // a hand, a press or focus on the row fetches the frames' markup, then warms that frame's SVGs, before the click that
  // prints it
  const warmFrame = (e) => {
    const b = e.target.closest && e.target.closest('button[data-frame]'), id = I.id;
    if (b && id) loadFrames().then(() => warmRim(id, b.dataset.frame), () => {});
  };
  for (const k of ['pointerover', 'pointerdown', 'focusin']) frs.addEventListener(k, warmFrame, { passive: true });
  function fill(id, { hi = true } = {}) {
    const el = copyOf(id);
    el.id = 'lifted';
    el.removeAttribute('aria-hidden');
    // the card, named, that holds the lens's focus for its keys (A and the arrows); a card with frames to choose from is a
    // button whose press prints its next frame (nextFrame), one with a single frame a picture
    const framed = NAMES ? frameList(id).length > 1 : true;
    el.setAttribute('role', framed ? 'button' : 'img');
    if (framed) el.setAttribute('aria-roledescription', 'card');
    el.tabIndex = 0;
    el.classList.add('lift');
    el.classList.toggle('mine', S.you.includes(id));
    el.classList.toggle('theirs', S.rival.includes(id));
    el.setAttribute('aria-label', labelOf(id));
    el.setAttribute('aria-keyshortcuts', 'A ArrowLeft ArrowRight');
    if (framed) {
      el.addEventListener('click', () => { if (!swiped) nextFrame(id); swiped = false; });
      el.addEventListener('keydown', (e) => { if (e.target === el && (e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); nextFrame(id); } });
    }
    // the lens's cut and its frame's SVG rim were decoded at idle (warmCard), so both go in before the copy is in the page
    // and its first frame is sharp
    if (hi) toHi(el, id, lensRect().w, true);
    const warmed = hi && warm[id] && warm[id].done;
    if (warmed) unbake(el, lensRect().w);
    insCard.replaceChildren(el);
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
    const cv = $('canvas.ground', el);
    cv.style.opacity = 0;
    // the lens's width is known (lensRect), so its ground's first size reads no layout (engineer ex9)
    if (Ground.available) { const s = Ground.surface('lens', cv, id, 'fit', { ...optsOf(id), w: at.w }); if (s) s.active = true; }
    // a mouse tilts the lens toward the hand
    lensBox = null;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || RM()) return;
      const r = boxOfLens();
      aim(p, clamp((e.clientX - r.x) / r.w), clamp((e.clientY - r.y) / r.h)); p.to.rise = 0; write(p);
    });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') rest(p); });
    // a finger tilts it by dragging, at most 8 degrees, and it stands flat on release; a sideways swipe past 56 px (or a
    // quick flick) steps to the next card in its direction. A gesture that starts upright belongs to the page's scroll:
    // the card's pan-y lets the browser take it, and the tilt never starts.
    let tp = null, swiped = false; // swiped: the click a drag ends with is the drag's, not a press for the next frame
    el.addEventListener('pointerdown', (e) => { swiped = false; if (e.pointerType !== 'mouse') tp = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, on: false }; });
    el.addEventListener('pointermove', (e) => {
      if (!tp || e.pointerId !== tp.id) return;
      const dx = e.clientX - tp.x, dy = e.clientY - tp.y;
      if (!tp.on) {
        if (Math.hypot(dx, dy) <= 3) return;
        if (Math.abs(dy) > Math.abs(dx)) { tp = null; return; }
        tp.on = true;
      }
      tp.dx = dx;
      if (RM()) return;
      const r = boxOfLens();
      aim(p, clamp(0.5 + dx / r.w), clamp(0.5 + dy / r.h)); p.to.rise = 0; write(p);
    });
    const release = (e) => {
      if (!tp || e.pointerId !== tp.id) return;
      const was = tp, v = Math.abs(was.dx || 0) / Math.max(1, e.timeStamp - was.t);
      tp = null;
      if (!was.on) return;
      swiped = true;
      rest(p);
      if (e.type === 'pointerup' && (Math.abs(was.dx) > 56 || (Math.abs(was.dx) > 24 && v > 0.5))) step(was.dx < 0 ? 1 : -1);
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    ins.setAttribute('aria-label', titleOf(id));
    p.flipped = 0;
    I.print = p;
    I.id = id;
    updateAdd();
    setArts(id);
    setFrames(id);
    $$('.stat', el).forEach((s) => {
      s.addEventListener('pointerenter', (e) => litRow(e, true));
      s.addEventListener('pointerleave', (e) => litRow(e, false));
    });
    return el;
  }
  // While the lens is open the page behind it is inert: Tab, the pointer and assistive technology stay in the
  // dialog, and the one status line outside it still speaks.
  const behind = $('#behind');
  // The status line (#toast) is printed beside the lens, outside #behind. While the lens is open it stands inside the dialog,
  // so an Undo raised by Remove or Swap In is pressed, tabbed to and read there; the close puts it back, where it stays
  // over the dock until its time is up.
  const toastEl = $('#toast');
  const toastIn = (on) => { if (!toastEl || !ins) return; if (on) { if (toastEl.parentNode !== ins) ins.append(toastEl); } else if (toastEl.parentNode === ins) ins.before(toastEl); };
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
  // few ms. Waking goes the other way: the pocket first (its parts still inert keep their style), then its parts.
  const holders = () => [...$$('.wall > li', behind), ...$$('.dock .well', behind)];
  const partsOf = (n) => $$('.face > *, .body > .back, .body > .sleeve', n);
  const pieces = (on) => {
    const out = [$('.top', behind)];
    for (const h of holders()) out.push(...(on ? [...partsOf(h), h] : [h, ...partsOf(h)]));
    out.push($('.dock .mid', behind));
    return out.filter(Boolean);
  };
  const idle = (f) => M.idle(f, 60);
  let inertTo = false, inertTodo = [], inertQueued = false;
  function inertIdle(d) {
    inertQueued = false;
    const t0 = performance.now(), budget = d && !d.didTimeout ? Math.max(4, Math.min(12, d.timeRemaining())) : 6;
    while (inertTodo.length) {
      const n = inertTodo.shift();
      if (n.inert === inertTo) continue;
      n.inert = inertTo;
      getComputedStyle(n).visibility; // its restyle, now, in idle time
      if (performance.now() - t0 >= budget) break;
    }
    if (inertTodo.length && !inertQueued) { inertQueued = true; idle(inertIdle); }
  }
  // now: wake #behind and the card's own pocket in this frame (the close, as the card lands in it), the rest at idle
  function setInert(on, id, now) {
    if (on === inertTo && (inertTodo.length || behind.inert === on)) {
      if (!(now && !on && id && cards[id] && (behind.inert || cards[id].pocket.inert))) return;
    }
    inertTo = on;
    const first = !on && id && cards[id] ? [behind, cards[id].pocket] : [];
    // the card that lands wakes first, its parts next, so it answers the hand before the rest of the page
    const own = first.length ? partsOf(cards[id].pocket) : [];
    inertTodo = [...first, ...own, ...pieces(on).filter((n) => !first.includes(n) && !own.includes(n)), ...(on ? [behind] : [])].filter((n) => n.inert !== on);
    if (now) for (const n of first) if (n.inert) { n.inert = false; inertTodo = inertTodo.filter((x) => x !== n); }
    if (inertTodo.length && !inertQueued) { inertQueued = true; idle(inertIdle); }
  }
  // the lens calls these to print its card and its sheet and to keep the address and the focus, which moves in the same
  // task as the press; it makes the page behind inert as it opens and lets it go as it closes
  let pushing = null;
  const pushAddress = (id, push) => {
    if (push) { history.pushState({ card: id }, '', `/cards/${id}`); I.pushed = true; } retitle();
  };
  Object.assign(G, {
    fill,
    sheet: writeSheet,
    lensRect,
    cardRect,
    lensTop() { lensMoved = top0(ins, lensMoved); },
    inert: setInert,
    opened(id, push) {
      toastIn(true);
      // the address is pushed once the open has painted: pushState in the press's task laid the open's whole restyle out
      // there (11 ms of forced style and layout in Chromium's pointerup, speed review 2). A step before then moves the
      // address it will push; a close before then pushes none
      if (push) { pushing = id; const now = () => { if (!pushing) return; const at = pushing; pushing = null; pushAddress(at, true); }; if (K && K.afterPaint) K.afterPaint(now); else now(); }
      // a key's open shows its ring on the card in the same frame; a pointer's focus goes to the dialog, which draws
      // nothing, right after the open's paint, so the paint does not wait on the focus's style pass (4.9 ms, review 12-11)
      if (viaKeys) $('#lifted').focus({ preventScroll: true });
      else requestAnimationFrame(() => setTimeout(() => { if (I.id === id && !ins.contains(document.activeElement)) ins.focus({ preventScroll: true }); }, 0));
      warmLens(id);
      document.dispatchEvent(new CustomEvent('gallery:lens', { detail: { id, open: true } }));
    },
    // a step replaces the address (history.replaceState): the lens is one entry however far it walks
    stepped(id) {
      if (pushing) pushing = id; else history.replaceState({ card: id }, '', `/cards/${id}`); retitle();
      if (!ins.contains(document.activeElement)) (viaKeys ? $('#lifted') : ins).focus({ preventScroll: true });
      warmLens(id);
      document.dispatchEvent(new CustomEvent('gallery:lens', { detail: { id, open: true } }));
    },
    leaving(fromPop) {
      pushing = null;
      if (!fromPop) {
        if (history.state && history.state.card) history.back();
        else { history.replaceState(null, '', '/' + location.search + location.hash); retitle(); }
      }
      I.pushed = false;
    },
    // the lens has closed: #behind and the card's own pocket wake now, the rest of the page at idle; the card takes the
    // focus back once the close has painted (refocus, from rituals.js close), so the close's task reads no layout
    closed(id) {
      toastIn(false);
      unwarmLens();
      document.dispatchEvent(new CustomEvent('gallery:lens', { detail: { id, open: false } }));
      setInert(false, id);
      for (const n of [behind, cards[id].pocket]) if (n.inert) { n.inert = false; inertTodo = inertTodo.filter((x) => x !== n); }
    },
    // the frame after a close: the card it closed takes the focus (unless a lens opened again or the focus moved on)
    refocus(id) {
      if (I.id || !cards[id]) return;
      const a = document.activeElement;
      if (a && a !== document.body && !ins.contains(a)) return;
      { const el = cards[id].el, r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) el.scrollIntoView({ block: 'nearest' }); el.focus({ preventScroll: true }); }
    },
  });
  const openInspect = R.lift.open, closeInspect = R.lift.close, stepTo = R.lift.step, landInspect = R.lift.land;
  // step(dir): the next card in Kevin's order (-1 or 1), committed in the input's own task; the lens slides it in from
  // that side as a settle the next step finishes
  function step(dir) { if (!I.id) return null; const id = nextOf(I.id, dir); stepTo(id, dir); return id; }
  for (const [k, dir] of [['prev', -1], ['next', 1]]) if (stepKeys[k]) stepKeys[k].addEventListener('click', () => step(dir));
  closeBtn.addEventListener('click', () => closeInspect(false));
  ins.addEventListener('click', (e) => { if (e.target === ins || e.target === insCard || e.target === room) closeInspect(false); });
  addEventListener('popstate', (e) => {
    retitle();
    const id = e.state && e.state.card;
    if (id && cards[id] && root.dataset.mode !== 'machine') openInspect(id, { push: false });
    else if (I.id) closeInspect(true);
  });
  // Keys in the lens, from any focus inside it: arrows step card to card, A adds or removes, the up and down keys
  // scroll the sheet, and Tab cycles the dialog's own stops.
  ins.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || !I.id) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      e.preventDefault();
      step(k === 'ArrowRight' ? 1 : -1);
    } else if (k === 'a' || k === 'A') { e.preventDefault(); addBtn.click(); }
    else if (/^(ArrowUp|ArrowDown|PageUp|PageDown)$/.test(k) && sheetBody.scrollHeight > sheetBody.clientHeight + 1 && getComputedStyle(sheetBody).overflowY === 'auto') {
      e.preventDefault();
      const page = sheetBody.clientHeight * 0.85;
      sheetBody.scrollBy({ top: { ArrowUp: -48, ArrowDown: 48, PageUp: -page, PageDown: page }[k], behavior: 'instant' });
    } else if (k === 'Tab') {
      const f = $$('#lifted, .lart button, [data-step], .sheet a[href]:not([hidden]), .sheet button:not([disabled]), .sheet summary, #toast:not([hidden]) .toast-act', ins).filter((n) => n.offsetParent || n.id === 'lifted');
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ---------- the narrow lens's bottom sheet: a peek and full ----------
  // It follows the finger 1:1 from its head (or from anywhere on it while it peeks); the release commits the detent the
  // position plus 120 ms of the release velocity is nearer, in the release's own task, and the sheet lands there on the
  // gesture spring carrying that velocity. A tap on the grab or the head toggles it. The sheet's height and its peek (the
  // registered --peek, ui.css, so it reads in px with the safe area in it) are read once at the press. A phone on its side
  // has no bottom sheet (ui.css). Reduced motion lands at once.
  {
    const narrowQ = matchMedia('(max-width: 1055px)'), sideQ = matchMedia('(orientation: landscape) and (max-height: 560px)');
    const narrow = { get matches() { return narrowQ.matches && !sideQ.matches; } };
    let g = null, stop = null, swallow = false;
    const setY = (y) => { sheetEl.style.transform = `translateY(${y.toFixed(1)}px)`; };
    const live = (t) => !t.closest('a, button, summary, .swapin');
    function landAt(detent, y, v) {
      if (stop) { stop(); stop = null; }
      sheetEl.dataset.detent = detent;
      const to = detent === 'full' ? 0 : g ? g.max : 0;
      if (!K || !K.tokens().spring || y == null) { sheetEl.style.transform = ''; return; }
      const s = { x: y, v: v * 1000 };
      stop = M.add((dt) => { const more = K.spring(s, to, dt); setY(s.x); if (!more) { sheetEl.style.transform = ''; stop = null; } return more; });
    }
    // full, from a key (Swap In): the detent is committed in the press's task and the sheet rises from its peek on --spring
    G.sheetFull = () => {
      if (!narrow.matches || !I.id || sheetEl.dataset.detent === 'full') return;
      if (stop) { stop(); stop = null; }
      sheetEl.style.transform = '';
      sheetEl.dataset.detent = 'full';
      if (K) K.tail(sheetEl, 'translateY(calc(100% - var(--peek)))');
    };
    sheetEl.addEventListener('pointerdown', (e) => {
      // a new press is never the drag's click: a touch drag makes none, so the flag would eat the next tap (phone review 2)
      swallow = false;
      if (!narrow.matches || !I.id || e.button) return;
      const full = sheetEl.dataset.detent === 'full';
      const onHead = !!e.target.closest('.grab, .sheet-head');
      if (full ? !onHead : !live(e.target) && !onHead) return;
      if (stop) { stop(); stop = null; }
      const max = sheetEl.offsetHeight - (parseFloat(getComputedStyle(sheetEl).getPropertyValue('--peek')) || 0);
      g = { id: e.pointerId, y0: e.clientY, at: full ? 0 : max, y: full ? 0 : max, max, t: e.timeStamp, v: 0, on: false, head: onHead && live(e.target) };
    });
    sheetEl.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dy = e.clientY - g.y0;
      if (!g.on) { if (Math.abs(dy) < 6) return; g.on = true; try { sheetEl.setPointerCapture(g.id); } catch (x) {} }
      const y = clamp(g.at + dy, 0, g.max);
      const dt = Math.max(1, e.timeStamp - g.t);
      g.v = 0.6 * ((y - g.y) / dt) + 0.4 * g.v;
      g.y = y; g.t = e.timeStamp;
      setY(y);
    });
    const end = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const was = g;
      swallow = was.on;
      if (!was.on) { g = null; if (was.head && e.type === 'pointerup') landAt(sheetEl.dataset.detent === 'full' ? 'peek' : 'full', null, 0); return; }
      const v = e.type === 'pointercancel' ? 0 : was.v;
      const fling = was.y + v * 120;
      landAt(fling < was.max / 2 ? 'full' : 'peek', was.y, v);
      g = null;
    };
    sheetEl.addEventListener('pointerup', end);
    sheetEl.addEventListener('pointercancel', end);
    // a drag that moved swallows the click its own release makes (a mouse's); the next pointerdown lets the flag go
    sheetEl.addEventListener('click', (e) => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } }, true);
    // every lift starts at the peek
    document.addEventListener('gallery:lens', (e) => { if (!e.detail.open) { if (stop) { stop(); stop = null; } sheetEl.style.transform = ''; delete sheetEl.dataset.detent; } });
  }

  // ---------- global keys: Esc closes the lens (a tear's Esc is rituals.js's); P plays ----------
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (I.id) { e.preventDefault(); closeInspect(false); }
    } else if ((e.key === 'p' || e.key === 'P') && e.target.closest && e.target.closest('.dock') && !I.id && !e.metaKey && !e.ctrlKey) { play(); }
    // N deals a pack, as the Pack key announces (aria-keyshortcuts), while focus is in the dock: a bare letter key
    // nowhere else on the page (WCAG 2.1.4)
    else if ((e.key === 'n' || e.key === 'N') && e.target.closest && e.target.closest('.dock') && !I.id && !G.ritual && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); deal(); }
  });

  // ---------- boot ----------
  // The team at boot: the address's (the battle's way back carries #you=&rival=&seed=), else this visit's own
  // (sessionStorage kl:team, written on every change), else the team the page printed (meta[name=team], which the dock already
  // shows, so Play is live from the first paint). A visit that emptied its team keeps it empty, and keeps its rival.
  function restore() {
    // the address first: the battle's way back is fresher than anything this visit kept
    const h = new URLSearchParams(location.hash.slice(1));
    const list = (q, k) => (q.get(k) || '').split(',').filter((id) => cards[id]);
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('kl:team') || 'null'); } catch (e) {}
    // the packs this visit drew count whichever team wins, so a pack after the battle's way back is still a new draw
    if (saved && Number(saved.packs) > S.packs) S.packs = Math.floor(Number(saved.packs));
    // once taken, the address lets the team go (kl:team holds it from here): a change after the battle's way back and a
    // reload keep the change, where the old address's team came back over it
    // the battle's way back also lands at the scroll Play left (kl:wally, once)
    let y = 0;
    try { y = Number(sessionStorage.getItem('kl:wally')) || 0; sessionStorage.removeItem('kl:wally'); } catch (e) {}
    if (h.get('you') && adopt({ you: list(h, 'you'), rival: list(h, 'rival'), seed: h.get('seed') })) { history.replaceState(history.state, '', location.pathname + location.search); if (y > 0) scrollTo(0, y); return; }
    if (saved && Array.isArray(saved.you) && adopt(saved)) return;
    const m = $('meta[name="team"]');
    if (m) { const q = new URLSearchParams(m.content.replace(/;/g, '&')); adopt({ you: list(q, 'you'), rival: list(q, 'rival'), seed: q.get('seed') }); }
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
  if (lens && cards[lens]) openInspect(lens, { push: false });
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
        if (n === seq) deck.classList.toggle('face', to);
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
    openPack, openInspect, closeInspect, play, toggle, completions, finish() { if (G.ritual) G.ritual.finish(); if (R.endReveal) R.endReveal(); if (K) K.finish(document); },
    deal, adopt, swap, step,
    // openFrom(el, id): the lens opens drawn out of any element (a card page's poster, a related card), not the wall card
    openFrom(el, id) { if (!cards[id]) return; I.src = el || null; openInspect(id); },
    // a card's art printings (EX.md 24): the list, and the one to print (the lens, its wall card and later copies)
    printings(id) { return (PR && PR.of(id)) || null; },
    art,
    // a card's frame printings (EX.md 25): the list, and the one to print, independent of the art
    frames(id) { const F = frameList(id); return F.length ? F : null; },
    loadFrames,
    frame,
    // a card's rim and effect from their own files in place of the bake (design/card.js), as a card drawn wider than the
    // bake takes them; w is the drawn width in css px
    unbake(el, w) { unbake(el, w); },
    // true while the lens is open: its card stands at rest over its whole world from the press on (a probe that reads the
    // lens checks it, E6b, owner ex6)
    get lensSettled() { return !!(R.I && R.I.id && R.I.settled); },
  };
  document.dispatchEvent(new CustomEvent('gallery:ready'));
})();
