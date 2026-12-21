// The battle page, one for both modes. One engine (the battle's own, vendor/broadcast/kit.js), the Broadcast's Stage,
// grammar, effects and every scene file, the Director with the seam (runtime.js), one shot plan (plan.js), the console,
// the matte HUD, the cut-in, the Log and the result. Under the Stage sits one stage layout at a time: the Mat (six
// cards on a clay mat) or the Arena (the leaders and their cards on a dimetric dais). The page talks to a layout only
// through the seam: prepare, mount, set, land, flush, cue, anchor, skip, hold, unmount and layout (MODES.md section 2).
// Switching modes is an unmount, a mount and a set(view) in one frame under the 4x4 Bayer dissolve (section 5).
import { install, defineScenes, Stage, Director, boardShort } from './runtime.js';
import { createStore, createPlan } from './plan.js';
import { leaderData, leadersFor, faceOf, POSE } from './leaders.js';
import { createHud, tone as hudTone } from './hud.js';
import { createRules } from './rules.js';
import { engineFor } from './engines.js';
import { createBeats } from './beats.js';
import { createTowerUi, useForms } from './tower.js';
import { ico } from './icons.js';
import { t as txt, list as listOf, override, word, sceneWords } from './strings.js';

/** Each layout's code and sheet, loaded once: the mode on screen at boot, the other once the battle is under way. */
const MODES = { mat: () => import('../mat/board.js').then((m) => m.MatBoard), arena: () => import('../arena/board.js').then((m) => m.ArenaBoard) };
const loaded = {};
function layoutOf(name) {
  loaded[name] ??= Promise.all([MODES[name](), new Promise((done) => {
    let l = document.querySelector(`link[data-mode="${name}"]`);
    if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(`../${name}/${name}.css`, import.meta.url).href; l.dataset.mode = name; l.media = 'not all'; document.head.append(l); }
    if (l.sheet) done(); else { l.addEventListener('load', done, { once: true }); l.addEventListener('error', done, { once: true }); }
  })]).then(([Layout]) => Layout);
  return loaded[name];
}
const TITLES = { mat: 'Battle | Kevin Liu', arena: 'Battle, Arena | Kevin Liu' };
const K = window.bcKit;
// a card the kit's gallery has no cut-out for (the eight r4/ex added, plan 026) shows its ex card's own cut-out, r4/ex
// media.gen.js `pop` at half size, so the team rail, the Switch panel and the Mat's fx never ask for an empty src. One
// wrapper at the seam for every page caller (arena/board.js, hud.js, mat/board.js); the kit's own scenes keep theirs.
{
  const own = K.subjectOf;
  const exCut = (id) => {
    const p = globalThis.MEDIA?.media?.[id]?.pop, base = globalThis.EX_CARD?.base;
    if (!p || !base) return null;
    const half = p.cuts?.find(([k]) => k === 0.5);
    const w = half ? half[2] : p.lw ?? p.w;
    return { src: new URL(half ? half[1] : p.src, base).href, w, h: Math.round((w * p.h) / p.w), window: false };
  };
  K.subjectOf = (id, ...a) => { const s = own(id, ...a); return s?.src ? s : exCut(id) ?? s; };
}
const sd = window.showdown;
const { runtime } = sd;
// the engine this address plays on: today's, or the frozen one an older saved replay was written by (shared/engines.js).
// A recorded fixture (?fixture=N, the tools') names its own.
const FIXTURE = new URLSearchParams(location.search).get('fixture');
const fixtureData = FIXTURE ? await fetch(`../fixtures/replay-${FIXTURE}.json`).then((r) => r.json()).catch(() => null) : null;
const BOOT = await engineFor(location.hash, sd.engine, { fixture: fixtureData?.engine });
const R = createRules(BOOT.engine, { runtime, ...(BOOT.forms ? { forms: BOOT.forms } : {}) });
useForms(R.forms);
const engine = R.engine;
/** A battle's address without the leading # (the engine's toHash has one), with forms=1 when forms are on (decision 8)
 *  and v=<n> naming the engine that plays it, so a saved replay keeps its engine (shared/engines.js). */
const hashOf = (m) => R.toHash({ team: m.team, rival: m.rival, seed: m.seed, forms: Boolean(m.forms), stamp: true }).replace(/^#/, '');
const $ = (s) => document.querySelector(s);
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const app = $('#app');
const q = new URLSearchParams(location.search);
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
// the Instant speed plays the battle as reduced motion does (stills, no shakes or flashes) with no pop-up scenes, on the
// clock at pace.INSTANT: the whole battle at its fastest without a flash the flash rule would count (shared/pace.js)
const instant = () => Boolean(window.battlePace && window.battlePace.speed === window.battlePace.INSTANT);
const reduced = () => reducedQuery.matches || q.get('reduced') === '1' || instant();
const markReduced = () => { if (reduced()) document.documentElement.dataset.reduced = 'true'; else delete document.documentElement.dataset.reduced; };
markReduced();
window.battlePace?.onSpeed(markReduced);
// the window's width, read when it changes: reading innerWidth mid-turn makes the page lay itself out at once
let VW = innerWidth;
addEventListener('resize', () => { VW = innerWidth; });
const narrow = () => VW < 720;
const title = (id) => engine.fighterDef(id).title;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const frozen = () => q.get('frozen') === '1' || q.get('gpu') === '0';

// ============================================================ the gallery's ground: only the battle's programs
// The cards' ground (r4/ex/ground.js, the home page's) links a program for every card it knows in one task when it
// starts. The battle prints only its own six cards live, so it sees only theirs: a third of that task.
const groundCards = new Set();
(() => {
  let all = globalThis.GROUND_PROGRAMS;
  const seen = (o) => new Proxy(o, { get: (t, k) => (typeof k !== 'string' || groundCards.has(k) ? t[k] : undefined), has: (t, k) => groundCards.has(k) && k in t, ownKeys: (t) => Reflect.ownKeys(t).filter((k) => groundCards.has(k)), getOwnPropertyDescriptor: (t, k) => (groundCards.has(k) ? Reflect.getOwnPropertyDescriptor(t, k) : undefined) });
  Object.defineProperty(globalThis, 'GROUND_PROGRAMS', { configurable: true, get: () => (all ? seen(all) : all), set: (v) => { all = v; } });
})();

// ============================================================ the runtime: effects and scenes, the Stage, the matte HUD
// Each card's own scene files load with its hand (kit.js loadScenes: a chunk per card), and are defined over the
// grammar's defaults before the entrance; a ?debug page loads every card's first, so the tools that read
// bcKit.SCENES see them all. ?scenes=three keeps only three cards' own files (a test page).
const SCENE_THREE = q.get('scenes') === 'three' ? new Set(['claude-of-tanks', 'jarhead', 'katagami']) : null;
const scenesDefined = new Set();
function cardScenes(ids) {
  const want = [...new Set(ids)].filter((id) => !scenesDefined.has(id) && (!SCENE_THREE || SCENE_THREE.has(id)));
  if (!want.length || !K.loadScenes) return Promise.resolve();
  for (const id of want) scenesDefined.add(id);
  return K.loadScenes(want).then(defineScenes, (err) => { for (const id of want) scenesDefined.delete(id); console.warn('battle: card scenes did not load; their moves play the defaults', err); });
}
install(K, { ...engine, FIGHTERS: [...engine.FIGHTERS, ...R.moveDefs()] }, K.loadScenes ? [] : SCENE_THREE ? K.SCENES.filter((d) => SCENE_THREE.has(d.id.split('/')[0])) : K.SCENES);
if (q.has('debug') && K.loadScenes) await cardScenes(K.sceneCardIds);
const media = runtime.createMedia(window.BROADCAST_MEDIA, window.MAT_BATTLE_BASE);
const shaderOn = q.get('gpu') !== '0' && q.get('shader') !== '0';
const stage = new Stage($('#stage'), { media, input: false, shaderGrounds: shaderOn, fit: (ref) => (narrow() || ref.kind === 'image' ? 'contain' : 'cover') });
K.ensureSprite();
// a card with forms is pictured in its scenes as the form it stands in (fixes-1 I1): the still of that form at its
// level, your cannon and mortar from behind (their player aim), the struck form as the target, the new form in its
// own transform scene. Undefined for a card without forms (its cut-out), null when no form can be read.
const AIMED_REAR = new Set(['cannon', 'mortar']);
stage.formRef = (scene, role, st = view) => {
  const card = role === 'subject' ? scene.card : scene.kind === 'ko' ? scene.card : scene.target;
  if (!card || !R.hasForms?.(card)) return undefined;
  let f = null, side = '';
  if (scene.kind === 'transform' && role === 'subject') {
    const e = scene.post?.find((x) => x.kind === 'transform');
    if (e?.to) { f = { id: card, form: e.to.form, level: e.to.level }; side = e.side ?? scene.side; }
  }
  if (!f && st) {
    const want = role === 'subject' ? [scene.side] : scene.kind === 'ko' ? ['player', 'rival'] : [scene.side === 'player' ? 'rival' : 'player'];
    for (const x of want) {
      const sd = st.sides[x], a = sd?.team[sd.active];
      const hit = a?.id === card ? a : sd?.team.find((t) => t.id === card && (scene.kind !== 'ko' || t.hp <= 0));
      if (hit) { f = hit; side = x; break; }
    }
  }
  // (forms off: the card stands as itself, its own cut-out)
  if (f && !f.form) return undefined;
  return formStill(card, f, side);
};
function formStill(card, f, side) {
  const fo = f && R.formOf({ ...f, id: card });
  if (!fo) return null;
  const file = `${fo.key}${side === 'player' && AIMED_REAR.has(fo.form) ? '-rear' : ''}@2x.webp`;
  return { kind: 'image', form: true, key: fo.key, file, src: new URL(`../media/figures/${card}/forms/${file}`, import.meta.url).href };
}
/** As each batch is planned, before any of it plays: the forms it builds or upgrades into, and every form standing on
 *  either side, start cropping, so a new form's first scene finds its still ready (critic of fixes-1 I1). */
// a card print a scene deals (the KO card, a reduced still's struck card) of a card with forms shows the form that
// stands, or fell, in its art pane: that form's front still from Princeton TD's worker (stage.cropOnce), on its accent's
// wash, as the Mat's slots and its own dealt prints do (fixes-3 I5). The Mat's dealtArt dresses first where its slot
// holds the form; this dresses only a print it left as the card's own.
function standingForm(id) {
  const st = view ?? match?.state;
  for (const x of ['player', 'rival']) { const t = st?.sides?.[x]?.team?.find((m) => m.id === id); if (t?.form) return t; }
  return null;
}
// the print sits in the pane's place under the glass (z 1, as the Mat's .form-art), so the card's own subject, which
// breaks out of the frame above the pane (.pop.art z 5, its .cast and its glow), is hidden while a print stands
// (critic of fix pass 3: the overlay sat under the Lab illustration and nothing on screen changed)
let printCss = null;
function printStyle() {
  if (printCss) return;
  printCss = document.createElement('style');
  printCss.textContent = '.bc-card[data-art="print"] .face:has(> .form-print) :is(.cast, .pop.art, img.glw) { visibility: hidden; }';
  document.head.append(printCss);
}
function dressPrint(card) {
  const id = card.dataset.card, face = card.querySelector('.face');
  if (!id || !face || card.closest('.slot') || card.dataset.art === 'form' || face.querySelector(':scope > .form-art') || !R.hasForms?.(id)) return;
  const f = standingForm(id), ref = f && formStill(id, f, 'rival');
  if (!ref) return;
  if (face.querySelector(':scope > .form-print')?.dataset.key === ref.key) return;
  card.dataset.art = 'print';
  printStyle();
  stage.cropOnce(ref).then((r) => {
    if (!r || !card.isConnected || face.querySelector(':scope > .form-art')) return;
    const pn = face.querySelector('.pane'), W = face.offsetWidth, H = face.offsetHeight;
    if (!pn || !W || !H) return;
    face.querySelector(':scope > .form-print')?.remove();
    const accent = R.formOf?.({ ...f, id })?.accent ?? '#8ea2ff';
    const pc = (v, L) => `${((v / L) * 100).toFixed(2)}%`;
    const a = document.createElement('div');
    a.className = 'form-print';
    a.dataset.key = r.key; a.dataset.file = r.file;
    a.setAttribute('aria-hidden', 'true');
    a.style.cssText = `position:absolute;left:${pc(pn.offsetLeft, W)};top:${pc(pn.offsetTop, H)};width:${pc(pn.offsetWidth, W)};height:${pc(pn.offsetHeight, H)};z-index:1;overflow:hidden;pointer-events:none;border-radius:3px;background:radial-gradient(70% 60% at 50% 78%, color-mix(in oklch, ${accent} 55%, transparent), transparent 72%), linear-gradient(#141826, #0b0d14)`;
    const im = new Image();
    im.alt = ''; im.decoding = 'async'; im.src = r.src;
    im.style.cssText = 'position:absolute;left:50%;bottom:4%;height:90%;width:auto;max-width:94%;object-fit:contain;transform:translateX(-50%);filter:drop-shadow(0 4px 6px rgb(0 0 0 / .5))';
    a.append(im);
    pn.after(a);
  }, () => {});
}
if (typeof MutationObserver !== 'undefined' && $('#stage')) {
  new MutationObserver((recs) => {
    const cards = [];
    for (const r of recs) for (const n of r.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.matches?.('.bc-card[data-card]')) cards.push(n);
      for (const c of n.querySelectorAll?.('.bc-card[data-card]') ?? []) cards.push(c);
    }
    // after every observer of this change has run, so a print the Mat's slot dressed is left as it is
    if (cards.length) queueMicrotask(() => { for (const c of cards) { try { dressPrint(c); } catch (err) { if (DEBUG) M.errors.push(String(err)); } } });
  }).observe($('#stage'), { childList: true, subtree: true });
}
/** Whether no card with forms stands on either side any more (every one knocked out, or none dealt). */
let formsGone = false;
function formsDone() {
  const st = match?.state;
  if (!st || formsGone) return false;
  const any = ['player', 'rival'].some((x) => (st.sides[x]?.team ?? []).some((t) => R.hasForms?.(t.id)));
  const left = ['player', 'rival'].some((x) => (st.sides[x]?.team ?? []).some((t) => t.hp > 0 && R.hasForms?.(t.id)));
  return any && !left && (formsGone = true);
}
function warmForms(shot) {
  const refs = [];
  for (const e of shot.post ?? []) if (e.kind === 'transform' && e.to?.form && R.hasForms?.(e.card)) refs.push(formStill(e.card, { id: e.card, form: e.to.form, level: e.to.level }, e.side));
  const st = shot.post?.find((e) => e.state)?.state;
  for (const x of st ? ['player', 'rival'] : []) for (const t of st.sides[x]?.team ?? []) if (t.form && R.hasForms?.(t.id)) {
    refs.push(formStill(t.id, t, x));
    // (its front still too, for a print that pictures it: the knockout card, a reduced still's struck card; fixes-3 I5)
    if (x === 'player') refs.push(formStill(t.id, t, 'rival'));
  }
  stage.warmForms(refs);
  // whether any card on either side has forms (a battle with none lets Princeton TD's worker go)
  return Boolean(st && ['player', 'rival'].some((x) => (st.sides[x]?.team ?? []).some((t) => R.hasForms?.(t.id))));
}
/** Under Auto, the next turn's build or upgrade (both sides choose it from the state the batch left: the player's
 *  `autoAction`, the rival's CPU, neither touching the battle's stream) starts its form's still at this batch's last
 *  contact, in the scene's tail, so the transform that opens the next batch finds it drawn rather than waiting for it
 *  (regate4: Princeton TD's deciding transform at 390 held 400-417 ms for its still). Once per turn and phase. */
let formsTurn = '';
function warmTurnForms() {
  let st = match?.state;
  if (!auto || !st || formsTurn === `${st.turn}|${st.phase}`) return;
  formsTurn = `${st.turn}|${st.phase}`;
  // (a batch that ends in a knockout of yours: the card Auto sends in is chosen as the page will choose it, so its
  // first turn's transform starts drawing a batch earlier, behind the knockout and the send-in)
  if (st.phase === 'replace' && st.pending?.includes('player')) { const r = R.internal.submitReplacement(st, 'player', R.internal.chooseReplacement(st, 'player')); if (r.errors?.length) return; st = r.state; }
  if (st.phase !== 'command') return;
  const refs = [];
  for (const side of ['player', 'rival']) {
    const sd = st.sides[side], f = sd?.team?.[sd.active];
    if (!f || f.hp <= 0 || !R.hasForms?.(f.id)) continue;
    const a = R.chooseAction(st, side);
    if (a?.kind !== 'build' && a?.kind !== 'upgrade') continue;
    const to = a.kind === 'build' ? { form: a.form, level: f.levels?.[a.form] ?? 1 } : { form: f.form, level: R.internal.nextLevel(f.level, a.branch) };
    refs.push(formStill(f.id, { id: f.id, ...to }, side));
  }
  if (refs.length) stage.warmForms(refs);
}
// the information layer (round 5): plates, the live log, tooltips, the multiplier call-out, the console's rows
const pace = window.battlePace;
const hud = createHud({ app, engine, K, title, reduced, narrow: () => narrow(), realTimeout: pace?.realTimeout ?? setTimeout, R });
// a phone's move list scrolls inside its console: a fade at its foot says more moves wait below, until the last is in view
function moreBelow() { const m = $('#moves'); if (m) m.dataset.more = String(m.scrollTop + m.clientHeight < m.scrollHeight - 2); }
$('#moves').addEventListener('scroll', moreBelow, { passive: true });
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(moreBelow).observe($('#moves'));
// The gallery's ground (the live prints of the cards) starts its WebGL context in one long task: never during the deal
// or the entrances. It starts once the board waits for a command and the page is idle; until then every card, the
// scenes' dealt cards included, prints from its poster, which is its live print's first frame.
K.setLive(false);
let groundG = null, groundAsked = false;
function groundAtRest() {
  if (groundG || groundAsked || frozen() || reduced()) return;
  groundAsked = true;
  const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f) : setTimeout(f, 200));
  idle(() => {
    groundAsked = false;
    if (!match || busy || auto || match.state.phase === 'over') return;
    K.setLive(true);
    K.ground().then((G) => { groundG = G; if (G) layout?.ground?.(G); });
  });
}
const topBar = stage.root.querySelector('.sd-bar-top');
// both actives' HP ride the top matte during every scene (Broadcast's, main.ts 152) and drop at the impact
const mhud = (() => {
  const box = el('div', 'bc-mhud', topBar);
  const tags = {};
  for (const s of ['player', 'rival']) {
    const t = el('div', 'bc-mhud-tag', box);
    t.dataset.side = s;
    const name = el('b', 'bc-mhud-name', t);
    const hp = el('div', 'bc-mhud-hp', t);
    const ghost = el('i', 'bc-mhud-ghost', hp);
    const fill = el('i', 'bc-mhud-fill', hp);
    tags[s] = { t, name, ghost, fill, num: el('b', 'bc-mhud-num', t) };
  }
  return { box, tags, turn: el('b', 'bc-mhud-turn', box) };
})();
const beats = createBeats(app, () => layout, { mhud, cardOf: (uid) => match?.cardOf(uid) ?? uid, title, formOf: (f) => R.formOf(f), reduced, auto: () => auto });
function drawMhud(v) {
  if (!v) return;
  mhud.turn.textContent = String(v.turn);
  for (const s of ['player', 'rival']) {
    const f = v.sides[s].team[v.sides[s].active];
    const m = mhud.tags[s];
    if (!f) continue;
    m.t.style.setProperty('--c', K.accent(f.id));
    if (m.name.textContent !== title(f.id)) m.name.textContent = title(f.id);
    m.fill.style.transform = m.ghost.style.transform = `scaleX(${f.maxHp ? f.hp / f.maxHp : 0})`;
    if (m.num.textContent !== String(f.hp)) m.num.textContent = String(f.hp);
  }
}
// The commanding leader's cut-in: the moment that ties commander to card. For every full attack, on every screen, the
// leader steps into the frame on its own side in its command pose (the rival's front, yours from behind), large (2, 1.5 or 1 css px per atlas px at
// whole device pixels), its name and title under it, and holds there until the contact, which belongs to the card.
// Where it stands is the layout's (cutinAt): the Arena puts it in the top corner on its side, over the top matte; the
// Mat beside the band a scene is staged in, on its side of the table. It never lies over the call-out, which every
// scene keeps on the bottom edge of its frame. Any line a leader says while a scene holds the screen rides its side's
// cut-in on a wide screen (on a phone the console's line carries it).
const cutins = {};
let staging = null;
/** The cut-in's scale: whole device pixels per atlas pixel. */
function cutinK() {
  const dpr = devicePixelRatio || 1, want = VW >= 1280 ? 2 : VW >= 720 ? 1.5 : 1;
  return Math.max(1, Math.floor(want * dpr + 1e-6)) / dpr;
}
function cutin(side, text = '', hideAt = 2200, face = true) {
  const c = cutinSet(side, text, face);
  if (!c) return false;
  c.style.opacity = '1';
  const dx = side === 'player' ? -36 : 36;
  c.animate([{ opacity: 0, transform: `translate3d(${dx}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.9,.1,1)' });
  c.t = setTimeout(() => cutout(side), Math.max(600, hideAt));
  return true;
}
/** A cut-in set in its place, unseen: the face, the name, the line and where it stands (it reads its size once). The
 *  'prepared' phase sets it while the pre-roll runs, so the scene's first frame only shows it; a set that still holds
 *  (same side, line and face) is not set again. */
function cutinSet(side, text = '', face = true) {
  const id = leadersNow[side === 'player' ? 0 : 1], t = leaderData(id);
  if (!t || reduced()) return null;
  let c = cutins[side];
  const key = `${id}|${text}|${face}|${staging?.rect?.top ?? ''}|${VW}`;
  if (c && c.ready === key && c.style.opacity === '0') { clearTimeout(c.t); c.getAnimations().forEach((a) => a.cancel()); return c; }
  if (!c) {
    c = cutins[side] = el('div', 'cutin', app);
    c.dataset.side = side;
    c.face = el('i', 'cutin-face', c);
    const p = el('p', '', c);
    c.name = el('b', '', p); c.line = el('span', '', p);
  }
  // the rival's front command and your back command: each points across at the other, as on the board
  const pose = side === 'player' ? POSE.rearCommand : POSE.command;
  const f = faceOf(id, cutinK(), pose);
  c.dataset.pose = String(pose);
  c.style.setProperty('--accent', t.accent);
  Object.assign(c.face.style, { backgroundImage: f.image, backgroundSize: f.size, backgroundPosition: f.position, width: `${f.w}px`, height: `${f.h}px` });
  c.dataset.face = face ? 'true' : 'false';
  c.name.textContent = txt('leader.nameTitle', { name: t.name, title: t.title });
  c.line.textContent = text;
  c.dataset.line = text ? 'true' : 'false';
  // where it stands: the layout's place for it, or the top corner on its side
  c.style.transform = 'none';
  const b = c.getBoundingClientRect();
  const at = layout?.cutinAt?.(side, b.width, b.height, staging?.rect ?? null) ?? { x: side === 'player' ? 16 : VW - 16 - b.width, y: 12 };
  // placed by `translate`, never left and top: a cut-in taking its place never shifts the page's layout
  c.style.translate = `${Math.round(at.x)}px ${Math.round(at.y)}px`;
  clearTimeout(c.t);
  c.getAnimations().forEach((a) => a.cancel());
  c.style.opacity = '0';
  c.ready = key;
  return c;
}
/** The leader steps back out of the frame. */
function cutout(side, now = false) {
  const c = cutins[side];
  if (!c || c.style.opacity === '0') return;
  clearTimeout(c.t);
  c.style.opacity = '0';
  if (!now && !reduced()) c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${side === 'player' ? -24 : 24}px,0,0)` }], { duration: 160, easing: 'cubic-bezier(.4,0,1,1)' });
}
/** A leader's line: the console's line on a phone, the cut-in while a scene holds the screen, else its plate. */
function onQuote(qt) {
  if (narrow()) { say(txt('say.quote', { name: qt.name, text: qt.text }), 2200); return false; }
  if (!staging || staging.box) return true;
  if (staging.started) return !cutin(qt.side, qt.text, 2200, cutins[qt.side]?.dataset.face === 'true' && cutins[qt.side].style.opacity !== '0');
  if (qt.side !== staging.side) return true;
  staging.line = qt.text;
  return false;
}

// ============================================================ the battle's state
let lastMove = 0, lastWasMove = false;
let match = null, view = null, busy = false, auto = false, gen = 0, panel = null, kitItem = null, lastShot = null;
let leadersNow = [], mapNow, said = new Set();
const store = createStore();
const plan = createPlan(store, {
  instant,
  specials: q.get('specials') !== 'off', repeats: q.get('repeats') !== 'off',
  // a form still known not to load: that shot plays on the board alone, never over another form's picture (I1)
  formFailed: (shot) => shot.scene?.kind === 'attack' && stage.cropFailed(stage.formRef(shot.scene, 'subject', shot.post.find((e) => e.state)?.state ?? view)),
});
const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
let mode = Object.hasOwn(MODES, hashParams.get('mode') ?? '') ? hashParams.get('mode') : /\/arena(\/|$)/.test(location.pathname) ? 'arena' : 'mat';
let layout = null, switching = null;

// ============================================================ sound (r4/sound, INTEGRATION.md section 3)
// A dynamic import, so a page whose player fails to load still deals and plays in silence; every hook calls `Sound?.`,
// and what a battle's start asks for waits for the import through `soundReady`. The player, its manifest, its kits and
// the theme load once the first deal goes live: on a phone network they had taken about 2.3 MB of the line while the
// deal and the entrance waited for their pictures (battle perf, 12-03: Mat 13.8 to 11.5 s, Arena 28.6 to 20.8 s).
// So the import starts once the first deal's board shows (its pictures in, the boot's scripts run), and the deal cue
// waits for it within the lead pictures' own cap: the deal, the entrances and the theme keep their designed cues.
let Sound = null, shotSound = null, soundCards = new Set();
let wentLive = null;
const firstLive = new Promise((done) => { wentLive = done; });
const soundReady = firstLive.then(() => import('../../sound/sound.js')).then((m) => {
  Sound = m.default;
  Sound.init({ manifest: new URL('../../sound/manifest.battle.json', import.meta.url).href, page: 'battle', resumeAtLoad: true, groups: ['battle', mode, `music:mus.${mode}`] });
  Sound.bindToggle(document.getElementById('sound'));
  return Sound;
}).catch(() => null);
/** Every board moment sounds: the board's cue and its sound together (but the moments a skipped pop-up passes on its
 *  way to its end: they land in silence, skip()). */
let skipping = false;
/** The scene-clock time a skipped pop-up's end frame holds to before the batch goes on (skip(), SKIP_REST). */
let skipRest = 0;
const cue = (verb, shot, at) => { if (!skipping) Sound?.board(mode, verb, shot, at); return layout.cue(verb, shot, at); };
/** A scene's sound on the stage's own clock. The player schedules in real time; the scene plays in scene time
 *  (shared/pace.js: the speed setting, a first use's quicker wind-up, the quicker tail) and its stage steps that time
 *  frame by frame with a capped step, so a stalled page slows the scene too. Each real frame hands the player the cues
 *  whose files must start before the next frame (at most `LOOK` ms ahead), timed by the stage's measured pace; the
 *  generic hits sound on the frame that shows the contact; builds into a beat go at once; a skip ends it (`end`). */
const LOOK = 150;
/** The stage's pace against the page clock as last measured (1 on a page that keeps up), carried from scene to scene
 *  so a short scene's first frames are timed by it, not by the nominal speed. */
let stageKeeps = 1;
function sceneSound(s, shot) {
  const S = Sound, c = shot.compiled;
  if (!S || !S.enabled || !S.context || !c || pace?.manual) return null;
  // the blow's size is its damage over the target's whole HP (the player's own rule, sound.js header); its fallback
  // reads the hit's HP after the blow, which makes nearly every hit heavy, so the battle hands it the share
  const hit = shot.post?.find((e) => e.kind === 'hit');
  const struck = hit && ['player', 'rival'].flatMap((x) => view?.sides[x].team ?? []).find((f) => f.uid === hit.target);
  const sc = hit && struck?.maxHp && s.share === undefined ? { ...s, share: hit.damage / struck.maxHp } : s;
  const pending = S.cuesOf(sc, c).slice().sort((a, b) => a.atMs - b.atMs);
  if (!pending.length) return null;
  const I = c.impact ?? 0, handles = [];
  let live = true;
  // a cue's peak lead in real ms (the manifest's latest peak among its takes, at the cue's rate)
  const peaksOf = (q) => { const k = S.manifest?.cues?.[q.id], al = q.align ?? k?.sync?.align ?? 'onset'; return al === 'peak' && k?.peakMs?.length ? k.peakMs.map((p) => p / (q.rate ?? 1)) : [0]; };
  const leadOf = (q) => Math.max(...peaksOf(q));
  // a stinger that takes the theme out starts its fade 260 ms before its first sound
  const startLead = (q) => leadOf(q) + (q.id && q.theme === 'fade' ? 260 : 0);
  const send = (q, inMs) => {
    const at = S.context.currentTime + Math.max(0, inMs) / 1000;
    if (q.id) handles.push({ q, at, h: S.schedule([{ ...q, atMs: 0, rawAnchor: true }], { t0: at }) });
    if (DEBUG && q.id) (window.__sceneSends ??= []).push({ id: q.id, atMs: Math.round(q.atMs), t: Math.round(stage.time), I, n: me });
    if (q.duckOnly) S.duck(q.duckOnly, { at: at + 0.005, ...(q.holdMs !== undefined ? { holdMs: q.holdMs } : {}), ...(q.blow ? { blow: true } : {}) });
    // the theme is gone before the stinger's first sound (its peak lead before its beat)
    if (q.id && q.theme === 'fade') S.music(null, { fadeMs: 260, at: Math.max(S.context.currentTime, at - leadOf(q) / 1000 - 0.26) });
  };
  // the stage takes the scene a frame or so after its start hook (`started`); once it has, another scene ends this one
  const mine = () => { const k = stage.current; return Boolean(k) && (k === c || (k.duration === c.duration && k.impact === c.impact && k.variant === c.variant)); };
  let started = false, first = true, contactSeen = false, from = null, lastR = 0;
  const hist = [], gaps = [];
  const coarseNow = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const until = (pace?.realNow ?? performance.now.bind(performance))() + 3000;
  const frame = () => {
    if (!live) return;
    if (!mine()) {
      if (started || (pace?.realNow ?? performance.now.bind(performance))() > until) { live = false; return; }
      (pace?.realRaf ?? requestAnimationFrame)(frame);
      return;
    }
    started = true;
    // the stage's own pace, as measured over the last frames: a long frame advances it less than the page clock
    // (its step is capped), so the cues follow what the stage really does
    const t = stage.time, nowR = (pace?.realNow ?? performance.now.bind(performance))();
    // (over the last 600 ms of real time: frames come unevenly, two at once and then a long one)
    if (hist.length && t < hist[hist.length - 1].t) hist.length = 0;
    hist.push({ t, r: nowR });
    while (hist.length > 2 && nowR - hist[1].r > 600) hist.shift();
    const h0 = hist[0], seen = hist.length > 1 && nowR - h0.r > 30 ? (t - h0.t) / (nowR - h0.r) : null;
    // the next frame is expected about one frame gap away: a cue is sent on the last frame before its file must start
    const gap = hist.length > 1 ? nowR - hist[hist.length - 2].r : 16;
    // the window widens by the page's measured overrun (the mean of the last 10 frames past 16.7 ms, at most 250), so a
    // stalled page sends a signature that much earlier (fixes-3 I9)
    const look = LOOK + Math.min(250, gaps.length ? gaps.reduce((a, b) => a + Math.max(0, b - 16.7), 0) / gaps.length : 0);
    const ahead = Math.min(look, Math.max(20, gap * 1.25));
    // a loaded page (a coarse pointer, or the last 10 frames over 33 ms on average) sends a peak-aligned cue one LOOK
    // window earlier, up to 2 x LOOK ahead: its start is scheduled on the audio clock, so early is exact and late is
    // lost (fixes-2 I7: late card signatures on a loaded phone)
    if (lastR) { gaps.push(nowR - lastR); if (gaps.length > 10) gaps.shift(); }
    lastR = nowR;
    const loaded = coarseNow || (gaps.length >= 10 && gaps.reduce((a, b) => a + b, 0) / gaps.length > 33);
    // the pace carried to the next scene: the stage's progress against the page clock over this whole scene so far
    const vNow = pace?.now?.() ?? nowR;
    from ??= { t, v: vNow };
    if (vNow - from.v > 300) stageKeeps = Math.max(0.25, Math.min(1, (t - from.t) / (vNow - from.v)));
    const rate = Math.max(0.25, Math.min(pace?.rate ?? 1, seen ?? (pace?.rate ?? 1) * stageKeeps));
    // a cue that ends on its beat (a build into the contact) must start well before it: it goes at once, from the clock
    for (let k = pending.length - 1; k >= 0; k--) if (pending[k].align === 'end' && pending[k].atMs > t) { const q = pending.splice(k, 1)[0]; send(q, (q.atMs - t) / rate); }
    // every other cue goes on the last frame before its file must start (its time less its peak's lead: a
    // peak-aligned sound starts that much early), so a stalled frame moves it by little more than that lead
    for (let k = 0; k < pending.length; k++) {
      const q = pending[k], lead = leadOf(q), start = q.atMs - startLead(q) * rate;
      const contact = q.atMs >= I && (q.role === 'impact' || q.atMs === I);
      if (start > t + (loaded && lead > 0 ? Math.min(2 * look, ahead + look) : ahead) * rate) continue;
      // a contact sound with a take that peaks within 40 ms of its start (the generic hits) waits for the frame that
      // shows the contact: late by its peak at most, never early by a stalled frame
      if (contact && !q.theme && Math.min(...peaksOf(q)) <= 40 && t < I - 1) continue;
      pending.splice(k--, 1);
      // a cue the clock has already passed by more than a frame or two is missed, never played late (but the impact,
      // and on the scene's first frame, whose stage may have started a frame before this hook saw it)
      if (q.atMs < t - 60 && q.role !== 'impact' && !first) continue;
      send(q, (q.atMs - t) / rate);
    }
    first = false;
    // a build into the contact that is still sounding when the contact shows (a stalled scene ran late) fades there,
    // so it never rings over the blow
    if (!contactSeen && t >= I - 1) {
      contactSeen = true;
      const now = S.context.currentTime;
      for (const e of handles) if (e.q.align === 'end') for (const v of e.h.voices) if (v.when <= now && (v.endsAt ?? 0) > now + 0.02) v.stop(40);
    }
    const builds = !contactSeen && handles.some((e) => e.q.align === 'end');
    if (pending.length || builds) (pace?.realRaf ?? requestAnimationFrame)(frame); else live = false;
  };
  // (?debug: each scene's record, and its sends and its end by the record's index)
  const me = DEBUG ? (window.__sceneSounds ??= []).push({ t0: S.context.currentTime, card: s.card, kind: s.kind, variant: shot.variant, I, cues: pending.map((q) => [q.id ?? q.duckOnly, Math.round(q.atMs), q.role ?? '']) }) - 1 : -1;
  frame();
  // only what has not started stops (with its duck): a hit already ringing rings out
  const cancelAhead = (fadeMs) => { const now = S.context.currentTime; for (const { h } of handles.splice(0)) if (h.voices.every((v) => v.when > now + 0.003)) h.cancel(fadeMs); };
  return {
    /** The pop-up was skipped to its end: nothing of it sounds after the press. What has not started never starts,
     *  what sounds fades out over 60 ms (its ducks with it), and a stinger that was to take the theme out, not sent
     *  yet, takes it out now, so the battle's music stands where the played-out pop-up would leave it. */
    end() {
      const theme = pending.some((q) => q.id && q.theme === 'fade'), voices = handles.flatMap((e) => e.h.voices);
      live = false; pending.length = 0;
      for (const { h } of handles.splice(0)) h.cancel(60);
      if (theme) S.music(null, { fadeMs: 260 });
      if (DEBUG) (window.__sceneEnds ??= []).push({ n: me, t0: S.context.currentTime, at: Math.round(stage.time), theme, voices: voices.map((v) => ({ id: v.id, when: v.when, endsAt: v.endsAt, done: v.done })) });
    },
    stop() { live = false; pending.length = 0; cancelAhead(30); },
  };
}

// ============================================================ instrumentation the tests read, only with ?debug
// (window.__battle and its names __mat and __arena, window.__battleApi, and the capture hook window.__hold)
const DEBUG = q.has('debug');
const M = { lands: [], shots: [], impacts: [], errors: [], phase: 'boot', firstCommandAt: 0, resultAt: 0, batches: 0, switches: [], engine: { v: BOOT.v, frozen: Boolean(BOOT.frozen), refused: BOOT.refused ?? null } };
if (DEBUG) {
  window.__battle = window.__mat = window.__arena = M;
  addEventListener('error', (e) => M.errors.push(String(e.message)));
  addEventListener('unhandledrejection', (e) => M.errors.push(String(e.reason)));
}
/** The HP each side's board shows now, read from the board's own figures (each layout marks them). */
// (the board's own numeral where it has one, the Mat's card; else the HUD plate's, the Arena's since its flags went in round 6)
M.hpShown = () => Object.fromEntries(['player', 'rival'].map((s) => [s, ($(`#board [data-hp-shown="${s}"]`) ?? $(`.plate[data-side="${s}"] .pl-hpnum b`))?.textContent ?? '']));

// ============================================================ the stage layout, behind the seam
/** The boot's request for the leads' pop-up pictures, made when the board starts printing the hands (ctx.beforePrints),
 *  so they are asked for after everything the board's reveal waits on and ahead of the six cards' prints. */
let leadKick = null;
/** The Arena boot's cropping of the forms at the deal, started once its floor shows (ctx.showFloor), so Princeton TD's
 *  worker does not compete with the painting (battle-026 release check D2); else at once, as before. */
let formsKick = null;
/** The boot's floor (battle-026 release check D2): the Arena's painting, once decoded and placed (ArenaBoard.prepare),
 *  shows where the board will lay it while the rest of the board is still behind the boot's curtain (html[data-boot]),
 *  in one 240 ms rise from the night (one gradual step under the 5 a second flash limit; at once in reduced motion).
 *  The board's own painting lands on the same pixels at the reveal, and this one goes once that one is drawn. The same
 *  picture, already decoded: no canvas, no context. Only while the page is still unseen. */
let bootFloor = null;
function showFloor(src, box) {
  if (document.documentElement.dataset.boot === undefined) return;
  const im = bootFloor ??= app.insertBefore(Object.assign(document.createElement('img'), { className: 'boot-floor', alt: '', decoding: 'async' }), app.firstChild);
  if (im.getAttribute('src') !== src) im.src = src;
  im.dataset.letterbox = box.letterbox ? 'true' : 'false';
  Object.assign(im.style, { width: `${box.w}px`, height: `${box.h}px`, transform: `translate3d(${box.x}px,${box.y}px,0)` });
  if (reduced()) im.style.transition = 'none';
  // (a frame at 0 first, so the rise is drawn)
  requestAnimationFrame(() => { if (bootFloor === im) im.dataset.on = ''; });
  const k = formsKick; formsKick = null; k?.();
}
/** It stays under the board (#app's first child, below the board's layer) until the board's own painting is drawn. */
function dropFloor() {
  const im = bootFloor;
  bootFloor = null;
  if (!im) return;
  const map = $('#board .arena-map');
  Promise.resolve(map?.decode?.()).catch(() => {}).then(() => requestAnimationFrame(() => im.remove()));
}
function ctxFor(dealing) {
  return {
    view, dealing, leaders: leadersNow, map: mapNow, rail: $('#team'), said,
    events: () => match?.events ?? [], cardOf: (uid) => match?.cardOf(uid) ?? uid, title, reduced, frozen, auto: () => auto,
    // a turn is under way (a batch plays, or Auto runs on): a phone's mat takes the room the console leaves
    turn: () => Boolean(match) && match.state.phase !== 'over' && (auto || (busy && !instant())),
    // the gallery's ground once the page has started it (null until the board first waits for a command)
    ground: () => groundG,
    onQuote,
    // the board is about to print the hands for a deal: the leads' pop-up pictures go first (start, leadKick)
    beforePrints: () => { const k = leadKick; leadKick = null; k?.(); },
    // the Arena's painting is decoded and placed: it may show before the rest of the board (boot only)
    showFloor,
    onBench: (slot) => { if (match?.mustReplace) { if (!busy) present(match.replace(slot)); return; } if (!busy && match?.state.phase === 'command') openPanel('switch', slot); },
    onKit: () => { if (!busy && match?.state.phase === 'command') openPanel('kit'); },
  };
}
/** Load what the next layout draws, then hand back the swap: unmount, mount and set(view), one frame. */
async function nextLayout(name, dealing) {
  const next = new (await layoutOf(name))();
  // the actor tag (shared/beats.js) says a cut's move: the board stamps no second copy of its name (decision 17)
  next.moveStamp = false;
  const c = ctxFor(dealing);
  await next.prepare(c);
  const swapIn = () => {
    for (const l of document.querySelectorAll('link[data-mode]')) l.media = l.dataset.mode === name ? 'all' : 'not all';
    layout?.unmount();
    layout = next; mode = name;
    document.title = override(`title.${name}`) ?? TITLES[name];
    for (const m of Object.keys(MODES)) $(`#mode-${m}`).setAttribute('aria-pressed', String(m === name));
    next.mount($('#board'), c);
    hud.setLayout(next);
  };
  const done = () => { next.set(view); M.mode = name; hud.place(); hud.draw(view, false); };
  // the boot's swap, while the page is still unseen: the mount in one task and the board's layout in the next, so
  // neither is a long task (a mode switch swaps in one frame under its dissolve)
  const swap = () => { swapIn(); done(); };
  swap.steps = async () => { c.split = true; swapIn(); await yieldTask(); done(); };
  return swap;
}
/** A new task at once (a message, never a clamped timer). */
const yieldTask = () => new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
/** The other mode, under the 280 ms 4x4 Bayer dissolve (none under reduced motion). The match, the Director, Auto,
 *  the console and the Stage go on untouched: a scene playing keeps playing over the new board. */
async function setMode(name) {
  if (name === mode || switching || !match) return;
  try { beats.clear(); } catch { /* none */ }
  const t0 = performance.now();
  switching = (async () => {
    const swap = await nextLayout(name, false);
    const at = performance.now();
    const vt = !reduced() && document.startViewTransition ? document.startViewTransition(swap) : null;
    if (!vt) swap();
    else {
      await vt.ready.catch(() => {});
      const frames = Array.from({ length: 17 }, (_, i) => { const m = i >= 16 ? 'none' : K.MASKS[i]; return { offset: i / 16, maskImage: m, WebkitMaskImage: m }; });
      document.documentElement.animate(frames, { duration: 280, easing: 'linear', fill: 'both', pseudoElement: '::view-transition-new(root)' });
    }
    M.switches.push({ to: name, prepareMs: Math.round(at - t0), at: performance.now() });
    // the new mode's theme on the next bar, from its loop (a Final Turns battle stays in Final Turns; a battle that is
    // over keeps its result's silence)
    Sound?.play('bt.ui.mode'); Sound?.load(name);
    if (match.state.phase !== 'over') Sound?.music(`mus.${name}`, { at: 'bar', from: 'loop', fade: 600 });
    $(`#mode-${name}`).focus({ preventScroll: true });
    history.replaceState(null, '', withMode(location.hash, name));
    await vt?.finished.catch(() => {});
  })();
  await switching;
  switching = null;
}
const withMode = (h, name) => (/[#&]mode=/.test(h) ? h.replace(/([#&])mode=\w+/, `$1mode=${name}`) : `${h || '#'}&mode=${name}`);
const otherMode = () => (mode === 'mat' ? 'arena' : 'mat');
/** Once the battle is under way: every card's room (a send-in shows its world) and the other mode's code, sheet and
 *  pictures, so a switch is a swap, not a fetch. */
let warmed = false;
function warmOther() {
  if (warmed || !match) return;
  warmed = true;
  for (const id of [...match.team, ...match.rival]) { const im = new Image(); im.decoding = 'async'; im.src = K.groundOf(id); }
  layoutOf(otherMode()).then((L) => new L().prepare(ctxFor(false))).catch(() => {});
}

/** The media of every move the two cards in play may use next (the plan's variant for a first use), loaded behind the
 *  turn that just ended so the next turn's first scene never waits for its footage. Only once the battle is under way:
 *  the boot loads nothing the first command does not need. */
function warmAhead() {
  if (!view || !match || match.state.phase === 'over') return;
  const active = (side) => view.sides[side].team[view.sides[side].active];
  const list = [];
  for (const side of ['player', 'rival']) {
    const f = active(side), foe = active(side === 'player' ? 'rival' : 'player');
    if (!f || f.hp <= 0) continue;
    engine.fighterDef(f.id, f).moves.forEach((mv, index) => list.push({ kind: 'attack', side, card: f.id, target: foe?.id, move: { index }, variant: reduced() ? 'reduced' : 'short' }));
  }
  stage.ahead(list);
}

// ============================================================ the Director, with the seam
// a knockout's, a switch's or an item's still holds STILL_BEAT; under Instant on real time, so the 8x clock never turns
// the board's changes into more than about three a second (the flash rule, WCAG 2.3.1)
const STILL_BEATS = new Set(['ko', 'switch', 'item']), STILL_BEAT = 360;
const director = new Director(stage, {
  cardOf: (uid) => match.cardOf(uid), titleOf: title, reduced, sceneMode: () => (instant() ? 'off' : 'auto'), scenes: (ev, o) => R.scenesOf(ev, o), session: store.session, seen: () => store.seen, plan: (shot, a) => { try { warmForms(shot); } catch (err) { if (DEBUG) M.errors.push(String(err)); } plan(shot, a); },
  // a skipped pop-up's end frame holds for its rest before the batch goes on (skip(), SKIP_REST)
  rest: () => { const w = skipRest - performance.now(); return w > 0 ? new Promise((r) => setTimeout(r, w)) : null; },
  shaderGrounds: shaderOn, hold: DEBUG ? (shot) => window.__hold?.(shot) : null, // a test hook: a capture can stop between pre-roll and scene
  // a lead whose pop-up pictures are not in enters on the board (leadLoaded)
  boardEntrance: (shot) => { const e = shot.post[0]; if (e?.reason !== 'lead') return false; const id = e.card ?? shot.scene?.card; if (leadLoaded(id)) return false; (M.boardEntrances ??= []).push(id); return true; },
  hooks: {
    event: onEvent,
    // the layout may stage a scene in a band over its board (the Mat: first uses and minor beats on the mat)
    box: (shot) => layout.stageBox?.(shot) ?? null,
    before: (shot) => cue(shot.verbs.pre, shot, 'pre'),
    // the source is read once, before the scene plays; the target only if an effect asks for it
    anchors: (shot) => {
      const l = layout, foe = shot.scene.side === 'player' ? 'rival' : 'player';
      let target;
      return { source: l.anchor('source', shot.scene.side), get target() { return (target ??= l.anchor('target', foe)); } };
    },
    shot: onShot,
    // a short attack's settle under Auto overlaps the next shot; anything else is awaited within its budget
    // the scene has ended: what a leader says now (the result's lines) belongs on the board
    // a cut holds its contact 120 ms before the next shot may move the camera
    // under reduced motion a beat the board carries alone (a cut, a knockout, a send-in, an item) holds still as long
    // as it would move, so the battle keeps its pace and each state can be read
    after: (shot) => {
      staging = null;
      const p = cue(shot.verbs.land, shot, 'post');
      if (reduced() && shot.variant === 'off' && (shot.cut || STILL_BEATS.has(shot.scene.kind))) return Promise.all([p, new Promise((r) => (instant() ? realTimeout : setTimeout)(r, STILL_BEAT))]);
      // by hand a blow's ridden trait plate is read before the shot ends (shared/fx.js untilPlated; plan 026 fix 3)
      const read = auto || reduced() || !shot.plates?.length ? null : layout.untilPlated?.();
      // an item the board carries alone keeps its post window, so its number is seen in its own shot (plan.js)
      if (shot.postMs) return Promise.all([p, new Promise((r) => setTimeout(r, shot.postMs)), read]);
      return shot.board && auto && !shot.cut ? undefined : read ? Promise.all([p, read]) : p;
    },
    flush: (shot) => layout.flush(shot),
    // by hand a ridden trait plate stands its read before the next shot (shared/fx.js settlePlates); Auto never waits
    settle: () => (auto || reduced() ? undefined : layout.settlePlates?.()),
    // the deciding blow's hit-stop: the board's reaction holds on its first frame (the contact) as the scene does
    stop: (shot, ms) => { if (reduced()) return; const l = layout; l.hold(true); setTimeout(() => l.hold(false), ms); },
  },
});

// ============================================================ events land: the board, the matte HUD, the Log
function onEvent(e) {
  if (e.state) view = e.state;
  M.lands.push(e.id);
  beats.onEvent(e);
  layout.land(e, view);
  drawMhud(view);
  hud.draw(view);
  hud.event(e, view);
  // a transform's impact re-keys the console in the frame its tower changes on the board (render reads `view` while busy)
  if (e.kind === 'transform' && e.side === 'player') render();
  const who = (uid) => title(match?.cardOf(uid) ?? uid);
  if (e.kind === 'hit') live(txt('live.hit', { move: e.move.name, damage: e.damage, target: who(e.target) }));
  else if (e.kind === 'miss') live(txt('live.miss', { move: e.move.name }));
  else if (e.kind === 'switch' && e.reason !== 'lead') live(txt(e.side === 'player' ? 'live.switch.you' : 'live.switch.rival', { card: title(e.card) }));
  else if (e.kind === 'ko') live(txt('live.out', { card: title(e.card) }));
  // Final Turns: the first knockout fetches its theme, and a side down to its last card changes into it
  if (e.kind === 'ko' && Sound) {
    Sound.intensity(0);
    const left = (x) => e.state.sides[x].team.filter((f) => f.hp > 0).length;
    if (Math.min(left('player'), left('rival')) <= 1) Sound.intensity(1);
  }
  if (e.kind === 'turn' && !auto) Sound?.play('bt.turn');
}
function onShot(shot, phase) {
  try { beats.onShot(shot, phase); } catch (err) { if (DEBUG) M.errors.push(String(err)); }
  const s = shot.scene;
  const v = shot.verbs;
  switch (phase) {
    case 'plan':
      // a shot handed the scene (fixes-2 I4) that plays on the board alone after all (formCut) gives the HUD back
      if (handoff === shot) handoff = null;
      // a board-only shot always plays with the HUD up, whatever the shot before it handed on
      if (shot.variant === 'off') { delete app.dataset.scene; delete app.dataset.band; }
      if (s.receipt) s.receipt = hud.receiptWords(s.receipt);
      // the kit's own scene words (Miss, KO, Guard, a condition, the result), in the page's strings
      sceneWords(s);
      shot.rec = { kind: s.kind, side: s.side, card: s.card, move: s.move?.id, variant: shot.variant, board: shot.board, framing: shot.framing ?? '', cut: Boolean(shot.cut), formCut: Boolean(shot.formCut), finish: Boolean(shot.finish), stops: shot.stops, t: performance.now(), duration: shot.compiled.duration, impact: shot.compiled.impact };
      M.shots.push(shot.rec);
      // every full attack brings its leader on; a scene in a band leaves the leaders' lines on the board
      staging = shot.variant === 'full' || shot.variant === 'short' ? { side: s.side, started: false, line: '', box: Boolean(shot.box), rect: shot.box, face: s.kind === 'attack' && shot.variant === 'full' } : null;
      return;
    case 'prepared':
      // while the pre-roll runs: the scene's look and its cut-in, set unseen (the first frame only shows them)
      dress(s, shot.compiled);
      shot.dressed = true;
      if (staging?.face && cutins[staging.side]?.style.opacity !== '1') cutinSet(staging.side, staging.line, true);
      return;
    case 'start':
      if (shot.rec) { shot.rec.preMs = shot.preMs; shot.rec.prepMs = shot.prepMs; shot.rec.start = performance.now(); if (shot.variant !== 'off') shot.rec.subjectFile = stage.subjectFile ?? ''; }
      if (shot.variant !== 'off') app.dataset.scene = s.kind;
      if (shot.box) app.dataset.band = ''; else delete app.dataset.band;
      delete app.dataset.landed;
      if (!shot.dressed) dress(s, shot.compiled);
      if (s.kind === 'attack') lastShot = shot;
      cue(v.land, shot, 'start');
      shotSound?.stop(); shotSound = sceneSound(s, shot);
      // a first use's build plays quicker than its contact (shared/pace.js TIMELINE.windupRush)
      if (pace && !reduced() && s.kind === 'attack' && shot.variant === 'full') {
        pace.rush(pace.TIMELINE.windupRush);
        clearTimeout(rushT);
        rushT = setTimeout(() => pace.unrush(), Math.max(0, (shot.compiled.impact ?? 900) - pace.TIMELINE.windupEase));
      }
      if (staging) {
        staging.started = true;
        // the leader holds the frame until the contact (at least 600 ms), then the card has it
        if (staging.face) cutin(staging.side, staging.line, (shot.compiled.impact ?? 900) - 60);
        else if (staging.line && !staging.box) cutin(staging.side, staging.line, 2200, false);
      }
      return;
    case 'board': cue(v.land, shot, 'board'); return;
    case 'impact':
      M.impacts.push({ t: performance.now(), kind: s.kind, card: s.card, board: shot.board, ids: shot.post.map((e) => e.id) });
      clearTimeout(rushT); pace?.unrush(); // the contact plays at the setting's pace
      cue(v.land, shot, 'impact');
      app.dataset.landed = '';
      // the scene's tail: once its number has been read, the rest plays faster (shared/pace.js TIMELINE)
      if (pace && !reduced() && s.kind === 'attack' && (shot.compiled.duration - (shot.compiled.impact ?? 0)) > 600 && !shot.finish) {
        clearTimeout(rushT);
        rushT = setTimeout(() => { if (!reduced()) pace.rush(pace.TIMELINE.tailRush); }, pace.TIMELINE.tail);
      }
      { // the ring's multiplier and a critical, called large beside the struck card
        const hit = shot.post.find((e) => e.kind === 'hit');
        if (hit) { const foe = hit.side === 'player' ? 'rival' : 'player'; let r = null; try { r = layout.anchor('target', foe); } catch { /* none */ } hud.callMultiplier(hit, r); }
      }
      if (staging?.face) cutout(s.side);
      // the batch's last contact: the next turn's transform starts its still in this scene's tail
      if (auto && !director.upcoming) { try { warmTurnForms(); } catch (err) { if (DEBUG) M.errors.push(String(err)); } }
      return;
    case 'end':
      clearTimeout(rushT); pace?.unrush();
      hud.endScene?.(); // (a call-out on this scene's number leaves with the scene, text390 T2-d)
      if (shot.rec) { shot.rec.end = performance.now(); shot.rec.playMs = shot.playMs; shot.rec.afterMs = shot.afterMs; shot.rec.preMs ??= shot.preMs; }
      delete app.dataset.landed;
      // the batch's next shot, when it is a full or letterboxed scene, takes the scene over at once (and its band, where
      // it plays in one), so the plates, log, turn tab, rail and console never fade in for its pre-roll and out again
      // between two full shots (fixes-2 I4); otherwise the HUD comes back
      handoff = null;
      {
        // the very next shot of the batch, not the next scened one: a board-only (off) or scene-less shot between two
        // scenes plays with the HUD up (critic, fix pass 2)
        const nx = director.adjacent;
        if (nx && nx !== shot && nx.scene && (nx.scene.variant === 'full' || nx.scene.variant === 'short')) {
          handoff = nx;
          app.dataset.scene = nx.scene.kind;
          let box = null;
          try { box = layout.stageBox?.(nx) ?? null; } catch { /* none */ }
          if (box) app.dataset.band = ''; else delete app.dataset.band;
        } else { delete app.dataset.scene; delete app.dataset.band; stage.release?.(); }
      }
      endLook();
      staging = null;
      for (const side of Object.keys(cutins)) cutout(side, true);
      return;
    default:
  }
}
// a card's own call-out look (looks.ts), as the Broadcast's dress() sets it for the scene
let lookDone = null, rushT = 0;
/** The shot a finished shot handed `data-scene` to (fixes-2 I4), until that shot plans. */
let handoff = null;
function endLook() { lookDone?.(); lookDone = null; }
function dress(s, compiled) {
  endLook();
  const r = stage.root;
  const m = s.move ? K.card(s.card)?.moves[s.move.index] : null;
  const kind = m?.media?.kind ?? (m?.still ? 'image' : 'none');
  r.dataset.feature = kind === 'video' ? 'video' : m ? 'still' : 'none';
  r.style.setProperty('--c', K.accent(s.card));
  if (s.move) { r.dataset.mi = String(s.move.index); r.dataset.move = s.move.id; } else { delete r.dataset.mi; delete r.dataset.move; }
  const label = [...s.label].length;
  r.dataset.label = /^\d+$/.test(s.label) ? 'number' : label ? 'word' : 'none';
  r.style.setProperty('--len', String(Math.max(1, label)));
  r.style.setProperty('--clen', String(Math.max(6, [...s.title].length)));
  const co = r.querySelector('.sd-callout');
  const style = compiled.calloutStyle;
  co.style.removeProperty('--spec-w');
  if (style === 'specimen') {
    const t = co.querySelector('.sd-callout-text');
    const probe = t.cloneNode(true);
    probe.style.cssText = `position:absolute;visibility:hidden;width:max-content;clip-path:none;font-variation-settings:"wght" ${s.move?.wght ?? 800}`;
    co.append(probe);
    co.style.setProperty('--spec-w', `${Math.ceil(probe.getBoundingClientRect().width) + 2}px`);
    probe.remove();
  }
  if (s.kind === 'attack' && !style) {
    const look = K.calloutLookOf(s.card);
    if (look) {
      const text = co.querySelector('.sd-callout-text');
      const set = [];
      if (look.face) set.push([text, 'font-family', look.face]);
      if (look.weight) set.push([co, '--sd-wght', String(look.weight)]);
      if (look.fill) set.push([text, 'color', look.fill]);
      if (look.stroke) set.push([co, '--sd-stroke', look.stroke]);
      if (look.extrude) set.push([co, '--ex', look.extrude === 'none' ? 'transparent' : look.extrude]);
      for (const [e, k, v] of set) e.style.setProperty(k, v);
      const undo = look.render?.(text, s);
      lookDone = () => { for (const [e, k] of set) e.style.removeProperty(k); if (typeof undo === 'function') undo(); };
    }
  }
  const cr = r.querySelector('.sd-credit');
  const credited = 'cotfly';
  const text = s.card === credited || (s.target === credited && s.kind === 'attack' && !s.outcome.has('support')) ? K.card(credited)?.credit ?? '' : '';
  if (cr.textContent !== text) cr.textContent = text;
}

// ============================================================ the console: one component in both modes
const KEYS = ['1', '2', '3', '4'];
// one move text for the console, its label and its tooltip (shared/hud.js), with the accuracy the card really has
const DESC = (mv, card) => hud.moveDesc(mv, card ? engine.moveNumbers(card, mv, mv.axis ? 600 : undefined).accuracy : mv.accuracy);
let turnShown = false;
function render() {
  if (!match) return;
  const st = match.state;
  // the turn's start and end lay the board out again (a phone's mat grows into the console's room and back)
  // (by hand under Instant a turn lasts one frame, so the board keeps its command layout through it: no re-layout and no
  // jump of the mat on a phone, twice a turn)
  const turn = st.phase !== 'over' && (auto || (busy && !instant()));
  app.dataset.turn = String(turn);
  // a layout error never stops the console's own state from being written (render goes on past it)
  if (turn !== turnShown) { turnShown = turn; try { layout?.layout(); hud.place(); } catch (err) { if (DEBUG) M.errors.push(String(err)); reportError?.(err); } }
  if (!turn && st.phase === 'command') groundAtRest();
  // while a batch plays, the console shows what the board shows (the director's shown view), as the plates do: a new
  // tower's keys arrive with its transform's impact, never on the command frame (fixes-1 I3)
  const shown = busy && view?.sides ? view : st;
  const me = engine.activeOf(shown, 'player'), foe = engine.activeOf(shown, 'rival');
  const d = engine.fighterDef(me.id, me);
  const can = !busy && st.phase === 'command';
  app.dataset.busy = busy ? 'true' : 'false';
  hud.turn(st, busy || auto);
  if (!busy && st.phase === 'command') layout?.turnTo?.(st.turn);
  const legal = match.legal();
  const moves = $('#moves');
  const mkey = `${me.uid}:${me.form ?? ''}:${me.level ?? ''}`;
  if (moves.dataset.card !== mkey) {
    moves.dataset.card = mkey;
    lastMove = 0;
    moves.textContent = '';
    d.moves.forEach((m, i) => {
      const b = el('button', 'key cmove', moves);
      b.type = 'button';
      b.dataset.i = String(i);
      b.setAttribute('aria-keyshortcuts', KEYS[i]);
      b.style.setProperty('--d', K.DISCIPLINE_COLOR[m.discipline] ?? '#999');
      b.innerHTML = hud.moveInner(m, i, me.id);
      b.onclick = () => command(m.axis ? { kind: 'move', index: i, wght: 600 } : { kind: 'move', index: i });
      const show = (e) => { b.toggleAttribute('data-keyed', e?.type === 'focus' && hud.keyedRecently()); sayRest = txt('say.move', { name: m.name, about: hud.cardMoveText(me.id, m), rule: DESC(m, me) }); if (narrow()) say(sayRest); if (!busy && (e?.type !== 'focus' || hud.keyedRecently())) hud.aim(i); };
      b.addEventListener('pointerleave', () => hud.aim(null)); b.addEventListener('blur', () => hud.aim(null));
      if (i === 0) sayRest = txt('say.move', { name: m.name, about: hud.cardMoveText(me.id, m), rule: DESC(m, me) });
      b.addEventListener('focus', show); b.addEventListener('pointerenter', show);
    });
    if (narrow()) say(sayRest);
  }
  [...moves.children].forEach((b, i) => {
    const m = d.moves[i];
    const nums = engine.moveNumbers(me, m, m.axis ? 600 : undefined);
    const ok = legal.some((a) => a.kind === 'move' && a.index === i);
    b.setAttribute('aria-disabled', String(!can || !ok));
    const parts = [nums.power > 0 ? txt('move.aria.power', { n: nums.power }) : '', txt('move.aria.accuracy', { n: Math.round(nums.accuracy * 100) }), txt('move.aria.pp', { n: me.pp[i], max: m.pp })].filter(Boolean);
    const filled = hud.moveFill(b, me, foe, m, i);
    const rg = filled.ring;
    const share = filled.rng ? (filled.rng.pctLo === filled.rng.pctHi ? String(filled.rng.pctLo) : txt('range', { lo: filled.rng.pctLo, hi: filled.rng.pctHi })) : '';
    b.setAttribute('aria-label', txt('move.aria', { name: m.name, discipline: word('discipline', m.discipline), stats: listOf(parts), ring: nums.power > 0 && hudTone(rg) !== 'even' ? txt('move.aria.ring', { m: Math.round(rg * 100) / 100, foe: title(foe.id) }) : '', share: share ? txt('move.aria.share', { n: share }) : '', about: hud.cardMoveText(me.id, m) }));
  });
  moreBelow();
  tower.render(me, foe, can ? 'command' : busy ? 'busy' : st.phase);
  $('#guard').setAttribute('aria-disabled', String(!can));
  $('#switch').setAttribute('aria-disabled', String(!can || !legal.some((a) => a.kind === 'switch')));
  $('#kit').setAttribute('aria-disabled', String(!can || !legal.some((a) => a.kind === 'item')));
  $('#switch').setAttribute('aria-expanded', String(panel === 'switch'));
  $('#kit').setAttribute('aria-expanded', String(panel === 'kit'));
  $('#auto').setAttribute('aria-pressed', String(auto));
  $('#replay').setAttribute('aria-disabled', String(busy || !lastShot));
  if (narrow() && !$('#say').textContent && sayRest) $('#say').textContent = sayRest;
  if (!busy && match.mustReplace) { if (auto) queueMicrotask(() => { if (!busy && auto && match.mustReplace) present(match.step()); }); else if (panel !== 'replace') openPanel('replace'); }
  else if (panel === 'replace' && !match.mustReplace) closePanel();
}
let sayT = 0, sayRest = '', focusAtCommand = null;
function say(text, ms = 0) {
  const s = $('#say');
  if (s.textContent !== text) s.textContent = text;
  clearTimeout(sayT);
  if (ms) sayT = setTimeout(() => { s.textContent = narrow() ? sayRest : ''; }, ms);
}
/** Lines gathered for one message while a turn commits at once (commitNow), null otherwise. */
let liveLines = null, liveBurst = [];
// kevinliu.studio: a burst written in one loop is announced together, not only its last line (scripts/sync.mjs)
function live(text) { if (liveLines) { liveLines.push(text); return; } if (!liveBurst.length) queueMicrotask(() => { $('#live').textContent = liveBurst.join(' '); liveBurst = []; }); liveBurst.push(text); }

function command(action) {
  if (busy || !match || match.state.phase !== 'command') return;
  hud.aim(null); hud.hideTip();
  if (action.kind === 'move') lastMove = action.index;
  lastWasMove = action.kind === 'move';
  focusAtCommand = document.activeElement;
  if (match.validate(action).length) { Sound?.play('bt.ui.refuse'); return; }
  Sound?.play('bt.ui.key');
  if (!M.firstCommandAt) M.firstCommandAt = performance.now();
  // the pressed state paints first: the console's busy dim and the panel closing, written in the key's own task; the
  // console's render (which lays the board out again for the turn), the engine's turn and the batch plan each take a
  // task of their own after that frame (fixes-3 I8: on the 4x phone the turn and the plan ran in one 54-177 ms task
  // from the keydown; after that, the render's relayout alone kept the key's task at 10-94 ms)
  runTurn(() => match.act(action));
}
/** One turn off the input's task (I8; the engineer's fourth sitting LM-1: a bench or Kit click ran the turn in its own
 *  handler, 280-328 ms to paint on the 4x phone): the busy dim and the panel closing paint first, then the console's
 *  render, the engine's turn and the batch plan each take a task of their own. Moves, Guard, the Tower, a switch, an
 *  item and a replacement all come through here. */
function runTurn(play) {
  // a second press while a turn is under way (a doubled Enter on a bench, engineer sitting 5 L-1) plays nothing
  if (busy) return;
  const my = gen;
  busy = true;
  app.dataset.busy = 'true';
  closePanel(false, true);
  const failed = (err) => {
    // a turn that throws frees the console again and says so (it ran in the key handler before I8)
    M.errors.push(`command: ${String(err?.message ?? err)}`);
    console.error(err);
    if (my !== gen) return;
    busy = false;
    render();
  };
  // Instant: the engine's turn and the board's commit run in the press's own task, so the turn paints in the next frame
  // and the busy state is never painted between them (nothing toggles on and off each turn)
  if (instant()) { try { const events = play(); warmOther(); present(events); } catch (err) { failed(err); } return; }
  afterPaint().then(() => {
    if (my !== gen || !match) return;
    render();
    return yieldTask();
  }).then(() => {
    if (my !== gen || !match) return;
    const events = play();
    return yieldTask().then(() => { if (my === gen) { warmOther(); present(events); } });
  }).catch(failed);
}
/** The boot's stage, for the stall line and the debug record (a debug page marks each on the page's own clock). */
function stageAt(s) { M.stage = s; if (DEBUG) try { performance.mark(`battle:${s}`); } catch { /* an old engine */ } }
/** The next task after the next frame has painted (the real clock: a frozen recorder still paints). */
function afterPaint() { return new Promise((r) => (pace?.realRaf ?? requestAnimationFrame)(() => yieldTask().then(r))); }
/** The address keeps the record, so a reload resumes this battle where it stands, in the mode it is in. */
function address() {
  const rec = match.record();
  const parts = [hashOf(match)];
  if (rec.log) parts.push(`log=${rec.log}`, 'resume=1');
  parts.push(`mode=${mode}`, `leaders=${leadersNow.join(',')}`);
  if (mapNow) parts.push(`map=${mapNow}`);
  return parts.join('&');
}
// Instant draws a turn in one frame: its events reach the HUD, the Log and the live region in order, then the board draws
// the snapshot once (layout.set, as a mode switch does), with no shots. A knockout or a switch-in changes a whole card, so
// two such turns stand at least SWAP_GAP of real time apart: at most four whole-card changes a second, so at most two
// flashes, under WCAG 2.3.1's three (M.swaps records each change's real time for the gate). A replay keeps its shots.
const SWAP_GAP = 250;
let swapAt = -Infinity;
async function commitNow(events, my) {
  // a whole card changes: a knockout, a card sent in, a card back from its KO stack (Rollback), a tower built or raised
  const before = new Map();
  for (const x of ['player', 'rival']) for (const f of view.sides[x].team) before.set(f.uid, f.hp);
  const last = events.at(-1)?.state;
  const back = Boolean(last) && ['player', 'rival'].some((x) => last.sides[x].team.some((f) => f.hp > 0 && (before.get(f.uid) ?? 1) <= 0));
  if (back || events.some((e) => e.kind === 'ko' || e.kind === 'transform' || (e.kind === 'switch' && e.reason !== 'lead'))) {
    // (a timer may fire a fraction early: wait until the whole gap has passed)
    for (let w = SWAP_GAP - (realNow() - swapAt); w > 0; w = SWAP_GAP - (realNow() - swapAt)) await new Promise((r) => realTimeout(r, Math.ceil(w)));
    if (my !== gen) return;
    swapAt = realNow();
    (M.swaps ??= []).push(swapAt);
  }
  // the turn's lines reach the live region as one message (each would replace the last within the frame, and a
  // screen reader would hear only the final one)
  liveLines = [];
  for (const e of events) { try { onEvent(e); } catch (err) { M.errors.push(`instant: ${String(err?.message ?? err)}`); } }
  const lines = liveLines;
  liveLines = null;
  if (lines.length) live(lines.join(' '));
  layout.skip();
  layout.set(view, { reveal: true });
  hud.draw(view, false);
  instantSounds(events, my);
  // the result is staged on the board as the Director stages it: the winner's cards rise and the leaders pose and speak
  const st = match?.state;
  if (st?.phase === 'over' && layout.finale && !layout.finaled) {
    const w = st.winner;
    try { Promise.resolve(layout.finale(w ?? 'player', !w ? 'draw' : w === 'player' ? 'victory' : 'defeat')).catch(() => {}); } catch (err) { M.errors.push(`instant: ${String(err?.message ?? err)}`); }
  }
  (M.instant ??= []).push(events.length);
}
// Instant plays no shots, so no shot cues the board's sounds: each event a shot would land on the board plays the sound
// its shot would (runtime.js verbsOf; the Director's own scene sides), INSTANT_CUE_GAP of real time apart in the turn's
// order (in one frame the player's cooldown would drop a repeated cue). A condition or a trait inside a blow's act rides
// the blow, as the blow's shot carries it; a new hand drops what has not sounded yet.
const INSTANT_CUE_GAP = 90;
function instantSounds(events, my) {
  if (!Sound) return;
  let card = null, moveAct = null, k = 0;
  for (const e of events) {
    let verb = null, moment = null;
    if (e.kind === 'move') { card = e.card; moveAct = `${e.turn}:${e.act}`; verb = 'command'; moment = 'pre'; }
    else if (e.kind === 'hit') { verb = e.crit ? 'crit' : 'hit'; moment = 'impact'; }
    else if (e.kind === 'miss') { verb = 'miss'; moment = 'impact'; }
    else if (e.kind === 'status' && moveAct !== `${e.turn}:${e.act}`) { verb = 'status'; moment = 'impact'; }
    else if (e.kind === 'guard') { verb = 'guard'; moment = 'impact'; }
    else if (e.kind === 'item') { verb = 'item'; moment = 'pre'; }
    else if (e.kind === 'switch') { verb = e.reason === 'lead' ? 'entrance' : 'switch'; moment = 'pre'; }
    else if (e.kind === 'ko') { verb = 'ko'; moment = 'post'; }
    if (!verb) continue;
    const shot = { scene: { side: e.side, card: e.kind === 'hit' || e.kind === 'miss' ? card : e.card, move: e.move, hits: e.hits, variant: 'off' } };
    const go = () => { if (my === gen && !skipping) Sound?.board(mode, verb, shot, moment); };
    const at = k++ * INSTANT_CUE_GAP;
    if (at) realTimeout(go, at); else go();
  }
}
async function present(events, o = {}) {
  const my = gen;
  busy = true;
  M.batches++;
  render();
  const t0 = performance.now(), n0 = M.shots.length;
  if (instant() && !o.replay) await commitNow(events, my); else await director.play(events, { auto, ...o });
  // a scene handed to a shot that never started (a skip, a new battle) is given back
  if (handoff) { handoff = null; delete app.dataset.scene; delete app.dataset.band; }
  (M.batchMs ??= []).push({ ms: Math.round(performance.now() - t0), shots: M.shots.slice(n0).map((x) => `${x.kind}:${x.variant}`) });
  if (my !== gen) return;
  busy = false;
  store.keep();
  // the last forms card has fallen on both sides: Princeton TD's worker and its sprite heap go once nothing is drawn
  // (fixes-3 I10; after the batch, so its knockout card has drawn its still)
  if (formsDone()) { try { stage.releaseForms(true); } catch (err) { if (DEBUG) M.errors.push(String(err)); } }
  warmAhead();
  if (!o.replay) history.replaceState(null, '', `#${address()}`);
  if (match.state.phase === 'over') { showResult(); return; }
  render();
  if (!auto) {
    const a = document.activeElement;
    // the cursor stays on the move used last (also after the number keys), as a handheld's move menu keeps it
    // (and when it still stands where the command left it: Switch or Kit or Tower, Escape, then a number key; I6)
    if (!panel && (a?.closest?.('#moves') || (lastWasMove && (!a || a === document.body || !a.isConnected || a === focusAtCommand)))) ($(`#moves [data-i="${lastMove}"]:not([aria-disabled="true"])`) ?? $('#moves button:not([aria-disabled="true"])') ?? a)?.focus({ preventScroll: true });
    else if (!a || a === document.body || !a.isConnected || a.getAttribute('aria-disabled') === 'true') {
      if (panel) ($('#panel .panel-list button:not([aria-disabled="true"])') ?? $('#panel button'))?.focus({ preventScroll: true });
      // the cursor comes back to the move used last, as a handheld's move menu keeps it
      else ($(`#moves [data-i="${lastMove}"]:not([aria-disabled="true"])`) ?? $('#moves button'))?.focus({ preventScroll: true });
    }
  }
  // under Auto the next turn follows after one breath (two frames), so the console shows the turn that ended
  if (auto) setTimeout(() => { if (my === gen && !busy && auto && match.state.phase !== 'over') present(match.step()); }, 40);
}

const tower = createTowerUi({ R, hud, openPanel: (k, html) => (k ? openPanel(k, html) : closePanel(true)), closePanel: (refocus) => closePanel(refocus), act: (a) => command(a) });
tower.mount($('#console .acts'));
// ---------- panels: the bench (switch, send in) and the Kit; focus goes to the first real choice
function openPanel(kind, chosen = null) {
  if (kind === 'tower') {
    if (busy || match.state.phase !== 'command') return;
    const p = $('#panel'), was = panel === 'tower' && !p.hidden;
    if (!was) Sound?.play('bt.ui.open');
    panel = 'tower'; p.hidden = false; p.dataset.kind = 'tower';
    const keep = document.activeElement && p.contains(document.activeElement) ? [...p.querySelectorAll('button')].indexOf(document.activeElement) : -1;
    p.innerHTML = chosen ?? '';
    render();
    const btns = [...p.querySelectorAll('button')];
    queueMicrotask(() => (keep >= 0 ? btns[keep] : was ? null : p.querySelector('.tw-tile:not([aria-disabled="true"]), .tw-do:not([aria-disabled="true"]), button'))?.focus({ preventScroll: true }));
    return;
  }
  if (kind !== 'replace' && (busy || match.state.phase !== 'command')) return;
  panel = kind;
  Sound?.play('bt.ui.open');
  const p = $('#panel');
  p.hidden = false;
  p.dataset.kind = kind;
  p.textContent = '';
  const head = el('div', 'panel-head', p);
  el('b', '', head, kind === 'kit' ? (kitItem ? txt('panel.kitOn', { item: engine.itemById(kitItem).name }) : txt('panel.kit')) : kind === 'replace' ? txt('panel.sendIn') : txt('panel.switch'));
  if (kind === 'kit') { const used = match.state.stats.player.items; const u = el('span', 'panel-uses', head); const kit = match.state.sides.player.kit, left = Object.values(kit).reduce((a, b) => a + Math.max(0, b), 0); u.textContent = txt('kit.aria.you', { n: left, all: Object.keys(kit).length }, left); void used; }
  if (kind !== 'replace') { const c = el('button', 'key', head, txt('panel.close')); c.type = 'button'; c.onclick = () => closePanel(true); }
  const list = el('div', 'panel-list', p);
  const team = match.state.sides.player.team;
  const bench = (f, i, ok, act) => {
    const b = el('button', 'key bench', list);
    b.type = 'button';
    b.innerHTML = hud.benchInner(f, 'player');
    b.setAttribute('aria-disabled', String(!ok));
    b.onclick = () => { if (ok) act(); };
    return b;
  };
  if (kind === 'switch' || kind === 'replace') {
    const legal = kind === 'replace' ? match.reserves('player') : match.legal().filter((a) => a.kind === 'switch').map((a) => a.to);
    team.forEach((f, i) => {
      if ((i === match.state.sides.player.active && kind === 'switch') || f.hp <= 0) return;
      const b = bench(f, i, legal.includes(i), () => runTurn(() => (kind === 'replace' ? match.replace(i) : match.act({ kind: 'switch', to: i }))));
      if (chosen === i) queueMicrotask(() => b.focus({ preventScroll: true }));
    });
  } else {
    const kit = match.kit('player');
    if (!kitItem) {
      // what can be used now as tiles; the rest folded into one row of icons (each keeps its tooltip)
      const usable = kit.filter((it) => it.left > 0 && it.targets.length > 0), rest = kit.filter((it) => !usable.includes(it));
      for (const it of usable) {
        const b = el('button', 'key item', list);
        b.type = 'button';
        b.innerHTML = hud.itemInner(it, true, '');
        b.dataset.tip = `item:${it.id}`;
        b.onclick = () => { kitItem = it.id; openPanel('kit'); };
      }
      if (!usable.length) el('p', 'kit-none', list, txt('kit.none'));
      if (rest.length) {
        const row = el('div', 'kit-rest', p);
        row.innerHTML = `<span>${esc(txt('kit.rest', { n: rest.length }, rest.length))}</span>` + rest.map((it) => hud.itemChip(it)).join('');
      }
    } else {
      const it = kit.find((x) => x.id === kitItem);
      team.forEach((f, i) => bench(f, i, it.targets.includes(i), () => { const item = kitItem; kitItem = null; runTurn(() => match.act({ kind: 'item', item, target: i })); }));
    }
  }
  render();
  if (chosen === null) queueMicrotask(() => ($('#panel .panel-list button:not([aria-disabled="true"])') ?? $('#panel button'))?.focus({ preventScroll: true }));
}
function closePanel(refocus = false, quiet = false) {
  if (!panel) return;
  const was = panel;
  Sound?.play('bt.ui.close');
  panel = null; kitItem = null;
  $('#panel').hidden = true;
  // a command closes the panel without rendering: its own render follows the pressed frame (I8)
  if (!quiet) render();
  if (refocus) $(`#${was === 'kit' ? 'kit' : was === 'tower' ? 'tower' : 'switch'}`)?.focus({ preventScroll: true });
}

// ---------- the result
function showResult() {
  M.resultAt = performance.now();
  M.phase = 'result';
  app.dataset.phase = 'result';
  if (groundG) groundG.paused = true; // the cards' live prints stop behind the result and the Log (REQUESTS :57)
  const st = match.state;
  const win = st.winner;
  const r = $('#result');
  r.hidden = false;
  r.textContent = '';
  const out = (s) => st.sides[s].team.filter((f) => f.hp <= 0).length;
  el('h2', '', r, txt(win === 'draw' ? 'result.draw' : win === 'player' ? 'result.victory' : 'result.defeat')); // kevinliu.studio: the page keeps one h1 (scripts/sync.mjs)
  el('p', '', r, txt('result.summary', { turns: st.turn, rivalOut: out('rival'), yoursOut: out('player') }, st.turn));
  // on a phone the leaders' lines have no plate on the board: the winner's rides the result instead
  if (narrow() && win !== 'draw') {
    const t = leaderData(leadersNow[win === 'player' ? 0 : 1]);
    if (t?.quotes.victory) { const qe = el('p', 'result-say', r); el('b', '', qe, t.name); qe.append(' '); el('span', '', qe, t.quotes.victory); qe.style.setProperty('--accent', t.accent); }
  }
  const keys = el('div', 'result-keys', r);
  const k = (label, f, plate = false) => { const b = el('button', plate ? 'key plate' : 'key', keys, label); b.type = 'button'; b.onclick = () => { Sound?.play('bt.ui.confirm'); f(); }; return b; };
  const first = k(txt('result.rematch'), () => start({ team: match.team, rival: match.rival, seed: (match.seed + 1) >>> 0 }), true);
  k(txt('result.newRival'), () => { const seed = (match.seed * 7 + 13) >>> 0; start({ team: match.team, rival: engine.rivalFor(match.team, seed), seed }); });
  const log = match.record().log;
  k(txt('result.watchReplay'), () => start({ team: match.team, rival: match.rival, seed: match.seed, log, leaders: leadersNow.join(','), map: mapNow }, true));
  el('a', 'key', keys, txt('result.leave')).href = leaveHref();
  if (!reduced()) r.animate([{ opacity: 0, transform: 'translate3d(0,24px,0)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.9,.1,1)' });
  first.focus({ preventScroll: true });
  render();
}
function leaveHref() {
  const p = match ? `#you=${match.team.join(',')}&rival=${match.rival.join(',')}&seed=${match.seed}` : '';
  return `/${p}`;
}
function openLog() {
  const d = $('#log');
  const list = d.querySelector('ol');
  hud.writeLog(list);
  d.showModal();
  stage.hold(true); layout.hold(true);
  if (groundG) groundG.paused = true;
  list.lastElementChild?.scrollIntoView({ block: 'end' });
}
$('#log').addEventListener('close', () => { stage.hold(false); layout.hold(false); if (groundG && match?.state.phase !== 'over') groundG.paused = instant(); });
$('#log-close').onclick = () => $('#log').close();
$('#logb').onclick = openLog;

// the last attack again, as a replay: presentation only, no event lands twice
async function replayLast() {
  if (busy || !lastShot?.scene) return;
  const my = gen; // kevinliu.studio: a replay that a new battle overtakes leaves that battle's state alone (scripts/sync.mjs)
  busy = true; render();
  try {
  const s = { ...lastShot.scene, variant: reduced() ? 'reduced' : 'full' };
  const c = runtime.compileScene(s);
  await stage.prepare(s, c);
  dress(s, c);
  app.dataset.scene = 'replay';
  stage.anchors = { source: layout.anchor('source', s.side), target: null };
  await stage.play(s, c, {});
  } finally {
    if (app.dataset.scene === 'replay') delete app.dataset.scene;
    if (my === gen) { busy = false; render(); }
  }
}
$('#replay').onclick = () => replayLast();

// ============================================================ keys: 1 to 4, G, S, K, A, M, R, L, Escape; a press skips
// Every pop-up is skippable (Kevin, 2026-12-08: "make pop ups skippable"): a scene that holds the stage (a lead's
// entrance, a move, a minor beat, a take-over, the result). A tap on the stage, Space, Enter or Escape, or the Skip key
// jumps the running pop-up to its end frame at once. One press ends one pop-up, never the next one, a turn or the battle
// (a held key's repeats and a second press within SKIP_GAP are spent on the pop-up already ended); with no pop-up
// running a press keeps its own meaning. What the pop-up carries still lands as its cues pass, in order, so the battle's
// state, seed and log are the same skipped or not; its sound ends (sceneSound end) and the board moments it passes land
// in silence; its leader's cut-in steps out and a line said after the press goes to the plate (onQuote).
// The jump keeps the flash rule: the end frame holds for the rest of the skipped pop-up's length, at most SKIP_REST (the
// rule's one second), before the batch goes on, so what follows a skip never comes sooner after it than it would have
// after the pop-up's own end, and never within the second of the jump. Under reduced motion nothing waits.
let swallowUntil = 0, skippedAt = -Infinity;
const SKIP_GAP = 250, SKIP_REST = 1000;
function skip() {
  const c = stage.current;
  if (!c || c.variant === 'off' || skipping || realNow() - skippedAt < SKIP_GAP) return false;
  skippedAt = realNow();
  M.skips = (M.skips ?? 0) + 1;
  if (!reduced()) skipRest = performance.now() + Math.min(SKIP_REST, Math.max(0, c.duration - stage.time));
  skipping = true;
  try {
    staging = null;
    for (const side of Object.keys(cutins)) cutout(side, true);
    shotSound?.end(); shotSound = null;
    stage.seek(c.duration);
    clearTimeout(rushT); pace?.unrush();
    layout.skip();
  } finally { skipping = false; }
  return true;
}
// the Skip key stands only while a pop-up runs (stage.onPlaying); a press on it is a skip like any other, and a key that
// held the focus as it went lets the focus go back to the page (the battle puts it back on the console after the batch)
const skipKey = $('#skip');
skipKey.querySelector('.sk-label').textContent = txt('skip.label');
skipKey.querySelector('kbd').textContent = txt('skip.key');
skipKey.onclick = () => skip();
skipKey.addEventListener('transitionend', (e) => { if (e.propertyName === 'visibility' && !('pop' in app.dataset) && document.activeElement === skipKey) skipKey.blur(); });
// a switch to Instant mid-battle: a playing pop-up jumps to its end frame, a speed-up still to come is cancelled, and the
// living layers (the idles, the auras, the tower, the cards' prints) go to rest; back at a paced speed they come back.
// Shots of the batch still to play go to the board in Director.present (sceneMode).
let wasInstant = instant();
pace?.onSpeed(() => {
  const on = instant();
  if (on === wasInstant) return;
  wasInstant = on;
  if (on) { clearTimeout(rushT); pace.unrush(); if (stage.playing) skip(); }
  layout?.living?.('reduced', reduced());
  if (groundG && match?.state.phase !== 'over' && !$('#log').open) groundG.paused = on;
  if (on) K.setLive(false); else if (groundG && !reduced()) K.setLive(true); else groundAtRest();
});
stage.onPlaying = (c) => { if (c && c.variant !== 'off') app.dataset.pop = ''; else delete app.dataset.pop; };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if ($('#log').open) return;
  // (Enter or Space on a focused speed, mode or sound key presses that key, as a pointer press on them does)
  if (stage.playing && (e.key === ' ' || e.key === 'Enter' || (e.key === 'Escape' && !panel)) && !e.target?.closest?.('dialog, .seg, .speed, .tip, #sound')) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) skip(); return; }
  if (!busy && match?.state.phase === 'command' && (panel === 'tower' || e.key.toLowerCase() === 't') && tower.keydown(e)) { e.stopPropagation(); return; }
  const k = e.key.toLowerCase();
  if (k === 'escape') { if (panel && panel !== 'replace') { closePanel(true); e.preventDefault(); } return; }
  const refuse = () => { if (!busy && match?.state.phase === 'command') Sound?.play('bt.ui.refuse'); };
  if (KEYS.includes(e.key)) { const b = $(`#moves [data-i="${Number(e.key) - 1}"]`); if (b && b.getAttribute('aria-disabled') !== 'true') { e.preventDefault(); b.click(); } else if (b) refuse(); return; }
  if (k === 'x' && pace) { const i = pace.SPEEDS.indexOf(pace.speed); pace.setSpeed(pace.SPEEDS[(i + 1) % pace.SPEEDS.length]); e.preventDefault(); return; }
  const map = { g: '#guard', s: '#switch', k: '#kit', a: '#auto', r: '#replay', l: '#logb', n: '#sound', m: `#mode-${otherMode()}` };
  if (map[k]) { const b = $(map[k]); if (b && b.getAttribute('aria-disabled') !== 'true') { e.preventDefault(); b.click(); } else if (b) refuse(); }
}, true);
const realNow = () => (pace?.realNow ?? performance.now.bind(performance))();
// a loading wait's cap, on real time (pace.js): left to run out on its own once the wait it caps is settled
const realTimeout = (f, ms) => (pace?.realTimeout ?? setTimeout)(f, ms);
addEventListener('pointerdown', (e) => { if (stage.playing && !e.target.closest?.('dialog, .seg, .speed, .tip, #sound')) { swallowUntil = realNow() + 800; skip(); } }, true);
addEventListener('click', (e) => { if (realNow() < swallowUntil) { swallowUntil = 0; e.preventDefault(); e.stopPropagation(); } }, true);
// the speed setting: 1x, 1.5x and 2x of every scene, timer and animation (shared/pace.js); X steps through them
if (pace) {
  const sp = $('#speed');
  sp.innerHTML = '<svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-spd"/></svg>';
  for (const s of pace.SPEEDS) {
    const fast = s === pace.INSTANT;
    const b = el('button', 'key', sp, fast ? txt('speed.instant') : txt('speed.key', { n: s }));
    b.type = 'button'; b.dataset.speed = String(s);
    b.setAttribute('aria-label', fast ? txt('speed.instantAria') : txt('speed.aria', { n: s }));
    // where only the speed in force shows (a phone, a narrow Arena rail), a press steps to the next
    b.onclick = () => { if ([...sp.querySelectorAll('button')].some((x) => !x.offsetParent)) { const i = pace.SPEEDS.indexOf(pace.speed); pace.setSpeed(pace.SPEEDS[(i + 1) % pace.SPEEDS.length]); if (document.activeElement === b) sp.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); } else pace.setSpeed(s); };
  }
  const mark = () => sp.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === pace.speed)));
  pace.onSpeed(mark); mark();
}
// the plate's Kit opens the Kit panel
hud.root.addEventListener('click', (e) => { if (e.target.closest?.('.plate[data-side="player"] .pl-kit') && !busy && match?.state.phase === 'command') openPanel('kit'); });
$('#guard').onclick = () => { if ($('#guard').getAttribute('aria-disabled') !== 'true') command({ kind: 'guard' }); };
$('#switch').onclick = () => { if ($('#switch').getAttribute('aria-disabled') === 'true') return; panel === 'switch' ? closePanel(true) : openPanel('switch'); };
$('#kit').onclick = () => { if ($('#kit').getAttribute('aria-disabled') === 'true') return; panel === 'kit' ? closePanel(true) : openPanel('kit'); };
// a disabled key (Guard, Switch, Kit, Replay) refuses aloud when the battle waits on you (a move refuses in command())
document.addEventListener('click', (e) => { const k = e.target.closest?.('#app .key[aria-disabled="true"]'); if (k && !k.closest('#moves') && !busy && match?.state.phase === 'command') Sound?.play('bt.ui.refuse'); }, true);
$('#auto').onclick = () => {
  auto = !auto;
  Sound?.play('bt.ui.toggle');
  render();
  if (auto && !busy && match && match.state.phase !== 'over') { if (!M.firstCommandAt) M.firstCommandAt = performance.now(); warmOther(); present(match.step()); }
};
for (const m of Object.keys(MODES)) {
  const b = $(`#mode-${m}`);
  b.onclick = () => setMode(m);
  b.addEventListener('pointerenter', warmOther);
  b.addEventListener('focus', warmOther);
}
let resizeT = 0;
addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { layout?.layout(); hud.place(); }, 60); });

// ============================================================ starting a battle: the deal, then the leads' entrances
// the default hand, within this engine's roster and budget: an old link's frozen engine (v=1, v=2) prices and fields the
// cards as they were, so it keeps the hand it shipped with
const fits = (h) => [h.team, h.rival].every((t) => { const c = t.map((id) => engine.FIGHTERS.find((f) => f.id === id)?.cost); return c.every((x) => x !== undefined) && c.reduce((a, b) => a + b, 0) <= (engine.RULES?.team?.budget ?? 7); });
const HANDS = [{ team: ['claude-of-tanks', 'katagami', 'elo'], rival: ['jarhead', 'mailroom', 'podium'], seed: 30 }, { team: ['claude-of-tanks', 'katagami', 'bday-land'], rival: ['jarhead', 'mailroom', 'cotfly'], seed: 30 },
  // since the 2026-12-18 stars Katagami costs 3, so the first two run over 7 on this engine: Local Search takes its place
  { team: ['claude-of-tanks', 'local-search', 'elo'], rival: ['jarhead', 'mailroom', 'podium'], seed: 30 }];
const DEFAULT = HANDS.find(fits) ?? HANDS[0];
// why an address could not start, kept on screen after the hand that plays instead begins; and a boot that rejects (a
// layout, map or figure file that will not load) un-hides the page with the reason (REQUESTS :54, the site's plan 008)
let keptError = '';
/** Why an address could not play, as the log's first entry (fixes-2 I5): the log's own markup, never loose text over the
 *  plates or the top bar. `#error` is for a boot that fails outright. */
function logNote(text) {
  const list = document.querySelector('.hud .blog-list');
  if (!list || !text) { if (text) $('#error').textContent = text; return; }
  const li = document.createElement('li');
  // a note, not a combat event: the log's neutral ink (the miss class drew it in the down colour; critic of fixes-2 I5)
  li.className = 'lg lg-note';
  li.dataset.side = 'none';
  li.innerHTML = `<span class="lg-i">${ico('info')}</span><span class="lg-t"></span>`;
  li.lastChild.textContent = text;
  list.prepend(li);
}
function bootFailed(err) {
  // a failure before the battle goes live is never silent (fixes-3 I2: two boots hung after "Failed to fetch" once the
  // boot curtain had lifted); once it is live, the page's own error paths report it
  if (document.documentElement.dataset.boot === undefined && (M.phase === 'live' || M.phase === 'result')) return;
  delete document.documentElement.dataset.boot;
  dropFloor();
  M.errors.push(`boot: ${String(err?.message ?? err)} (at ${M.stage ?? M.phase})`);
  $('#error').textContent = txt('boot.failed', { reason: String(err?.message ?? err) });
}
/** The deal's watchdog (fixes-3 I2): a deal whose stage has not moved for 60 s (a slow but moving boot is left alone)
 *  logs the stage it stands at and deals once more; a second stall of the same deal says so on screen. Each new battle
 *  gets its own retry (the critic of fix pass 3: a module-wide flag failed a later battle on its first stall). */
const STALL_MS = 60000;
/** The stall line `#error` shows, so a battle that goes live after all can take it down (a thrown boot's stays). */
let stallError = '';
function watchDeal(my, again, retried = false) {
  // only visible time counts (the engineer's fourth sitting M-1): a hidden tab draws no frames, so the entrance stands
  // still there however well the boot went; the count starts again when the tab shows
  // on real time: the battle's clock runs 8x under Instant, and a phone's slow boot is no faster for it (pace.js)
  let at = M.stage, since = realNow();
  const shown = () => { if (!document.hidden) since = realNow(); };
  document.addEventListener('visibilitychange', shown);
  const stop = () => { clearInterval(tick); document.removeEventListener('visibilitychange', shown); };
  const tick = setInterval(() => {
    if (my !== gen || M.phase === 'live' || M.phase === 'result') { stop(); return; }
    if (document.hidden) return;
    if (M.stage !== at) { at = M.stage; since = realNow(); return; }
    if (realNow() - since < STALL_MS) return;
    stop();
    M.errors.push(`boot stalled: the deal stood at ${M.stage ?? M.phase} for 60 s${retried ? '' : '; dealing again'}`);
    if (retried) { bootFailed(new Error(`stalled at ${M.stage ?? M.phase}`)); stallError = $('#error').textContent; return; }
    again(true).catch((err) => bootFailed(err)); // not the site's landed text (M5 counts its three)
  }, 1000);
}
/** Both figures stand and both hands are dealt (the layout's promise, fixes-3 H7), at most 10 s of real time;
 *  past the cap the battle goes live and the stage is logged (fixes-3 I2). */
async function untilStanding() {
  if (typeof layout?.dealt !== 'function') return true;
  const stood = await Promise.race([Promise.resolve().then(() => layout.dealt(9500)).then((v) => v !== false, () => false), new Promise((r) => { realTimeout(() => r(false), 10000); })]);
  if (!stood) { (M.stalls ??= []).push({ at: M.stage ?? M.phase, cap: 10000, layout: layout?.dealStall ?? null }); console.warn('battle: went live before both figures stood (10 s cap)'); }
  return stood;
}
/** The leads' entrance pop-ups print each lead's full card with its inside (fx.ts popup: its world, its subject's large
 *  cut and the printed face's full cut). The board prints smaller cuts (MINI_SIZES), so without this the pop-up asked
 *  for all three on its first frame, and on a throttled phone the whole held opening played with no subject (game UI
 *  judge, plan 026 sitting 1). Asked for at high priority as the battle starts, before the board asks for its own
 *  cuts, and one lead at a time in the order they enter (plan 026 fix 2: both at once split a slow phone's link, and the
 *  first entrance waited on the second lead's pictures too); each is decoded; never throws. Resolves when the first
 *  entrance's pictures are in; the second lead's follow. */
const popupSrcs = new Map();
/** The decoded pictures are held until the leads have entered (asked for at the hands' print, a second or more before
 *  the entrance, a decoded picture nobody held was dropped and the pop-up's first frame decoded it again). */
let leadHeld = new Map();
function leadPictures(ids) {
  const [first, ...rest] = ids.filter(Boolean);
  leadHeld = new Map();
  const one = (id) => { const ims = srcsOf([id]).map((p) => { const im = new Image(); im.fetchPriority = 'high'; im.decoding = 'async'; if (p.srcset) { im.sizes = p.sizes; im.srcset = p.srcset; } im.src = p.src; return im; }); leadHeld.set(id, ims); return Promise.all(ims.map((im) => im.decode().catch(() => {}))); };
  const head = first ? one(first) : Promise.resolve();
  head.then(() => rest.reduce((p, id) => p.then(() => one(id)), Promise.resolve())).catch(() => {});
  return head;
}
function srcsOf(ids) {
  const srcs = new Map();
  for (const id of ids) {
    if (!id) continue;
    if (!popupSrcs.has(id)) {
      // printed once per card per page, never live (no WebGL print), never attached
      try {
        const parts = K.cardParts(id, { inside: true, live: false });
        // each picture as the pop-up asks for it: a srcset's choice, not its src (the full file, which the pop-up's
        // srcset then took from the cache)
        popupSrcs.set(id, [...parts.root.querySelectorAll('img')].filter((im) => im.getAttribute('src')).map((im) => ({ src: im.src, srcset: im.getAttribute('srcset') ?? '', sizes: im.getAttribute('sizes') ?? '' })));
      } catch (err) { popupSrcs.set(id, []); if (DEBUG) M.errors.push(`lead pictures: ${String(err?.message ?? err)}`); }
    }
    for (const p of popupSrcs.get(id)) srcs.set(`${p.src} ${p.srcset}`, p);
  }
  return [...srcs.values()];
}
/** Whether a lead's pop-up pictures are all in at its entrance: each one asked for, loaded and sized. Else that
 *  entrance plays on the board, as a mid-battle switch does, and adds no time (Kevin, 2026-12-01: "Board entrance if not
 *  loaded"; on a slow phone the pop-up played its whole entrance with no subject). A card with no pictures to wait on
 *  keeps its pop-up. */
function leadLoaded(id) {
  if (!id || !srcsOf([id]).length) return true;
  const ims = leadHeld.get(id);
  return Boolean(ims?.length) && ims.every((im) => im.complete && im.naturalWidth > 0);
}
/** How long the first entrance waits for the leads' pictures at most (the formCut rule's 1.5 s); past it the entrance
 *  plays with what has landed. */
const LEAD_PICTURES_MS = 1500;
async function start(p, replay = false, resume = false, retried = false) {
  let next;
  try { next = R.start({ team: p.team, rival: p.rival, seed: p.seed, log: replay || resume ? p.log : undefined, forms: p.forms }); }
  catch (err) {
    const retry = (replay || resume) && p.log;
    keptError = `${String(err.message ?? err)} ${retry ? txt('boot.retryHand') : txt('boot.retryDefault')}`;
    // the same teams from their start take forms as a fresh battle would (a log without forms=1 had turned them off)
    if (!match && p !== DEFAULT) start(retry ? { ...p, log: undefined, forms: null } : DEFAULT).catch(bootFailed);
    else { keptError = ''; logNote(String(err.message ?? err)); }
    return;
  }
  const my = ++gen;
  director.stop();
  clearTimeout(rushT); pace?.unrush();
  match = next;
  // the hand's own scene files, asked for with the deal (awaited before the entrance, and before live)
  const sceneLoad = cardScenes([...match.team, ...match.rival]);
  if (groundG) groundG.paused = instant();
  if (handoff) { handoff = null; delete app.dataset.scene; delete app.dataset.band; }
  // a new hand stops the last one's sound and loads this one's six cards (a hand replaced before the import lands does nothing)
  // kevinliu.studio: the last hand's card kits that this hand does not hold give their decoded audio back (scripts/sync.mjs)
  soundReady.then((S) => { if (!S || my !== gen) return; S.stop(undefined, 120); const hand = new Set([...match.team, ...match.rival]); for (const id of soundCards) if (!hand.has(id)) S.unload?.(`card:${id}`); soundCards = hand; for (const id of hand) S.load(`card:${id}`); });
  for (const id of [...match.team, ...match.rival]) groundCards.add(id);
  auto = false;
  busy = true;
  panel = null; kitItem = null;
  $('#panel').hidden = true;
  $('#result').hidden = true;
  $('#error').textContent = '';
  hud.bind(match);
  logNote(keptError); keptError = '';
  lastShot = null;
  try { beats.clear(); beats.idle(); } catch { /* first boot */ }
  store.begin(`${match.team.join(',')}|${match.rival.join(',')}|${match.seed}`, resume);
  formsGone = false;
  said = new Set();
  warmed = false;
  M.lands.length = 0; M.shots.length = 0; M.impacts.length = 0; M.firstCommandAt = 0; M.resultAt = 0; M.batches = 0;
  leadersNow = leadersFor(match.seed, p.leaders);
  mapNow = p.map || undefined;
  M.leaders = leadersNow;
  const hp = hashOf(match);
  history.replaceState(null, '', `#${hp}${(replay || resume) && p.log ? `&log=${p.log}${resume ? '&resume=1' : ''}` : ''}&mode=${mode}${p.leaders ? `&leaders=${leadersNow.join(',')}` : ''}${mapNow ? `&map=${mapNow}` : ''}`);
  $('#leave').href = leaveHref();
  const opening = match.opening;
  view = resume ? engine.snapshot(match.state) : opening.at(-1)?.state ?? engine.snapshot(match.state);
  // the forms standing at the deal start cropping now, so the first tower scene has its picture (I1); the Arena's boot
  // starts them as its floor shows (showFloor), or after its layout if it showed none
  const warmDeal = () => { try { if (!warmForms({ post: [{ state: view }] })) stage.releaseForms(); else stage.keepForms?.(); } catch (err) { if (DEBUG) M.errors.push(String(err)); } };
  formsKick = mode === 'arena' && document.documentElement.dataset.boot !== undefined ? warmDeal : (warmDeal(), null);
  app.dataset.phase = 'deal';
  M.phase = 'deal';
  stageAt('layout');
  watchDeal(my, (again) => start(p, replay, resume, again), retried);
  // the leads' pop-up pictures, in the order the leads enter, asked for as the board starts printing the hands (asked
  // for after the hands, they queued behind the six cards' prints on a slow phone; asked for before the layout, they
  // held back the board's own reveal)
  let leadAt = 0, leadsReady = null;
  const entering = opening.filter((e) => e.kind === 'switch' && e.reason === 'lead').map((e) => e.card);
  // (under Instant no pop-up plays, so the leads' pop-up pictures are not asked for)
  leadKick = resume || instant() ? null : () => { leadAt = realNow(); leadsReady = leadPictures(entering.length ? entering : ['player', 'rival'].map((x) => view.sides[x].team[view.sides[x].active]?.id)); };
  const swap = await nextLayout(mode, !resume);
  // (a board that printed nothing ahead asks for them here)
  if (leadKick) { const k = leadKick; leadKick = null; if (my === gen) k(); }
  if (formsKick) { const k = formsKick; formsKick = null; if (my === gen) k(); }
  if (my !== gen) return;
  stageAt('swap');
  if (document.documentElement.dataset.boot !== undefined) await swap.steps(); else swap();
  if (my !== gen) return;
  delete document.documentElement.dataset.boot;
  wentLive?.(); wentLive = null;
  dropFloor();
  drawMhud(view);
  hud.draw(view, false);
  $('#moves').dataset.card = '';
  render();
  if (resume) {
    // the board from the snapshot, nothing presented again: the battle goes on where it stood
    for (const e of match.events) M.lands.push(e.id);
    hud.history(match.events);
    // a reload mid-battle comes in from the theme's loop, straight into Final Turns when a side is down to its last card
    soundReady.then((S) => {
      if (!S || my !== gen || match.state.phase === 'over') return;
      const left = (x) => match.state.sides[x].team.filter((f) => f.hp > 0).length;
      if (Math.min(left('player'), left('rival')) <= 1) S.intensity(1);
      S.music(`mus.${mode}`, { fade: 0, from: 'loop' });
    });
  } else {
    soundReady.then((S) => { if (S && my === gen) S.music(`mus.${mode}`, { fade: 0, from: S.context && S.context.state === 'running' ? 'start' : 'loop' }); });
    stageAt('deal cue');
    // (Instant waits for nothing a pop-up needs: the sound manifest, the leads' pictures; the opening draws in one frame)
    if (!Sound?.manifest && !instant()) { await Promise.race([soundReady.then((S) => S?.init()), new Promise((r) => { realTimeout(r, Math.max(0, LEAD_PICTURES_MS - (realNow() - leadAt))); })]); if (my !== gen) return; }
    await cue('deal', null, 'pre');
    if (my !== gen) return;
    if (leadsReady) {
      stageAt('lead pictures');
      await Promise.race([leadsReady, new Promise((r) => { realTimeout(r, Math.max(0, LEAD_PICTURES_MS - (realNow() - leadAt))); })]);
      if (my !== gen) return;
    }
    // the hand's own scene files (asked for when the hand was dealt): the entrance plays the leads' own
    stageAt('card scenes');
    await sceneLoad;
    if (my !== gen) return;
    app.dataset.phase = 'entrance';
    M.phase = 'entrance';
    stageAt('entrance');
    if (instant() && !replay) await commitNow(opening, my); else await director.play(opening, { replay });
    if (my !== gen) return;
  }
  // live only with both figures standing and both hands dealt (fixes-3 I2), and the hand's scene files defined
  await sceneLoad;
  if (my !== gen) return;
  stageAt('standing');
  await untilStanding();
  if (my !== gen) return;
  stageAt('live');
  leadHeld = new Map();
  app.dataset.phase = 'live';
  M.phase = 'live';
  // (the moment the board takes commands, on the page's own clock: a prerendered page reaches it before its activation)
  try { performance.mark('battle-live'); } catch { /* an old engine */ }
  wentLive?.(); wentLive = null;
  // the board's bench cards take their full art once the page is idle (mat/board.js upgradeArt)
  (window.requestIdleCallback ?? ((f) => setTimeout(f, 200)))(() => { if (my === gen) layout?.upgradeArt?.(); }, { timeout: 2000 });
  // a stall this deal reported, and the deal went live after all: the line comes down, the record keeps a note
  if (stallError && $('#error').textContent === stallError) { $('#error').textContent = ''; M.errors.push('boot recovered: the deal went live after its stall'); }
  stallError = '';
  if (replay) {
    await director.play(match.events.filter((e) => !opening.includes(e)), { replay: true });
    if (my !== gen) return;
  }
  busy = false;
  if (match.state.phase === 'over') { showResult(); return; }
  render();
  $('#moves button')?.focus({ preventScroll: true });
  if (q.get('auto') === '1') $('#auto').click();
}

// ============================================================ fixtures: a recorded match's batches through the Director
async function runFixture(n) {
  const fixture = fixtureData ?? await (await fetch(`../fixtures/replay-${n}.json`)).json();
  await start({ team: fixture.team, rival: fixture.rival, seed: fixture.seed, leaders: hashParams.get('leaders') ?? undefined });
  const my = gen;
  auto = true; busy = true; render();
  M.fixture = { n, hash: fixture.hash, result: fixture.result };
  // start() presented the opening (batch 0) from this page's match; the fixture's later batches follow it
  for (const b of fixture.batches.slice(1)) { if (my !== gen) return; await director.play(b.events, { auto: true }); }
  busy = false;
  const check = R.start({ team: fixture.team, rival: fixture.rival, seed: fixture.seed, log: fixture.hash.match(/log=([^&]+)/)?.[1] });
  M.fixture.replayHash = check.hash();
  M.fixture.replayResult = { winner: check.state.winner, turns: check.state.turn };
  match = check;
  view = engine.snapshot(check.state);
  if (match.state.phase === 'over') showResult();
}

// ============================================================ boot
const first = R.parseHash(location.hash);
// a log this page's engines cannot replay plays its hand from the start, and the log says why (shared/engines.js)
if (BOOT.refused !== undefined && first.log) { keptError = `${txt('boot.version')} ${txt('boot.retryHand')}`; first.log = undefined; first.forms = null; }
const resuming = Boolean(first.log) && hashParams.get('resume') === '1';
if (q.get('fixture')) runFixture(q.get('fixture')).catch(bootFailed);
else start({ ...DEFAULT, ...first, leaders: hashParams.get('leaders') ?? undefined, map: hashParams.get('map') ?? undefined }, Boolean(first.log) && !resuming, resuming).catch(bootFailed);
/** The preview recorder's hook (?debug only): one move's scene, as replayLast plays one, from its card in play. */
async function previewScene(s, o = {}) {
  const c = runtime.compileScene(s);
  await stage.prepare(s, c);
  dress(s, c);
  if (o.freeze) pace?.freeze();
  app.dataset.scene = 'replay';
  stage.anchors = { source: layout.anchor('source', s.side), target: layout.anchor('target', s.side === 'player' ? 'rival' : 'player') };
  const done = stage.play(s, c, {});
  return { duration: c.duration, impact: c.impact ?? 0, done: done.then(() => { delete app.dataset.scene; endLook(); }) };
}
// ============================================================ leaving
/** A page that leaves for good gives back what the battle holds: any leave but a desktop's into the back-forward cache
 *  (a touch screen's cached page reloads on its return: the site's Release.astro, and `pageshow` below). The old page's
 *  heap stayed 130-260 MB 16 s after leaving the Arena for the wall (battle-026 release check, 2026-12-01), and in the
 *  regate (2026-12-02) WebKit kept a page it had not cached, its document and every module with it, after one leave
 *  in four, on production too: about 53 MB after a forced GC, 29 MB of it decoded sound. So the teardown no longer
 *  waits for the cache: the scene stops, the sound stops, lets every group's decoded audio go and closes its context,
 *  every live ground (the stage's and the cards' gallery Ground) loses its context, every canvas on the page gives its
 *  backing back, a playing clip lets its file go, the lead pictures go and the board empties, so a kept page holds
 *  little. The Princeton TD worker ends itself (arena/ptd-figure.js). A desktop's back keeps the battle as it was. */
let leftForCache = false;
addEventListener('pagehide', (e) => {
  if (e.persisted && !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) return;
  leftForCache = e.persisted;
  gen++;
  if (Sound) {
    try { Sound.stop(undefined, 0); } catch { /* stopped */ }
    for (const g of Object.keys(Sound.manifest?.groups ?? {})) { try { Sound.unload(g); } catch { /* not loaded */ } }
    try { Sound.context?.close?.()?.catch?.(() => {}); } catch { /* closed */ }
  }
  for (const v of [...document.querySelectorAll('video'), stage.spare].filter(Boolean)) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch { /* gone */ } }
  try { director.stop(); } catch { /* already stopped */ }
  try { stage.dropGrounds(); } catch { /* no ground */ }
  if (groundG) groundG.paused = true;
  // (the cards' live prints draw on the gallery Ground's own WebGL2 canvas, 1024 x 1024 and never on the page, so the
  // sweep below never reaches it: its context is lost and its backing zeroed here; the page reloads on its return)
  const gc = groundG?.canvas;
  if (gc) { try { gc.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* lost */ } gc.width = gc.height = 0; }
  for (const ims of leadHeld.values()) for (const im of ims) im.src = '';
  leadHeld = new Map();
  popupSrcs.clear();
  // (a canvas handed to a worker, the Princeton TD figure's, cannot be resized from here: its worker has ended)
  for (const c of document.querySelectorAll('canvas')) if (c.dataset.transferred !== 'true') { c.width = 0; c.height = 0; }
  app.textContent = '';
});
addEventListener('pageshow', (e) => { if (e.persisted && leftForCache) location.reload(); });

const api = { R, beats, tower, previewScene, stage, director, start, skip, setMode, boardShort, get sound() { return Sound; }, get layout() { return layout; }, get board() { return layout; }, get mode() { return mode; }, get match() { return match; }, get view() { return view; } };
if (DEBUG) window.__battleApi = window.__matApi = window.__arenaApi = api;
