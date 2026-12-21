// The seam's three runtime additions (MODES.md section 2), built on the battle's runtime (vendor/broadcast/kit.js) by
// extension rather than inside it, since r3/battle belongs to the merge run: this file is what that run ports into
// runtime/src/director.ts, runtime/src/stage.ts and broadcast/src/fx.ts. Pages hand the Director hooks and the Stage
// anchors through these classes; they never patch the runtime.
//   1. Director: awaited before(shot) and after(shot) hooks around each scene, the `board` moment, flush(shot) for a
//      shot with no scene.
//   2. Stage: `anchors` (the deal and the pop-up start from the card's place on the board, a FLIP into their slot in
//      front of the bars), and each card's linked ground kept once built instead of disposed at the next card.
//   3. The `board` ending every short attack takes: the bars open, the scene's world, its dealt card and its
//      contact clear at the impact, and the board carries the reaction and owns the number.
//   4. A scene staged in a band over the board (`Stage.box`): the layout names the band, the Stage plays the scene in a
//      host around it, its bars close on the band's edges and let the board through, dimmed.
import { ruleLabel } from './strings.js';
import { fullTail, contactReticle, transformDefs, transformDefOf } from './beats.js';
const { runtime } = window.showdown;
// the fx layer's Bayer rests at all cells (16), as the picture layers' does: with no resting value a board ending's
// dissolve of it began from 0, so the whole layer left in the dissolve's first frame (Elo's ops panel off its white
// page, 0.08 to 0.93, flash scan 2026-12-19)
if (runtime.DEFAULTS?.fx && runtime.DEFAULTS.fx.bayer === undefined) runtime.DEFAULTS.fx.bayer = 16;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; };
/** Run `f` in the first frame that begins after `t0` (as shared/fx.js afterFrame). */
const afterFrame = (t0, f) => requestAnimationFrame((ts) => (ts > t0 ? f() : afterFrame(t0, f)));

// ============================================================ 3. the board ending
const has = (b, o) => (Array.isArray(b.when) ? b.when.includes(o) : b.when === o);
/** The readouts an effect draws straight on the scene (a timecode, a caption, a ledger, an axis, a wave): they keep
 *  their own opacity, so a fade of the fx layer cannot clear them; the board moment ends them. */
const READOUTS = new Set(['timecode', 'caption', 'ledger', 'axis', 'wave']);
export function boardShort(beats) {
  const imp = beats.find((b) => b.do === 'impact');
  if (!imp) return beats;
  const I = imp.at, END = I + 300;
  const out = beats.filter((b) => {
    if (b.do === 'damage') return false;
    if (b.do === 'fx' && b.name === 'contact') return false;
    if ((b.do === 'set' || b.do === 'show') && b.layer === 'target') return false;
    if (b.do === 'target' || b.do === 'whip' || b.do === 'dutch') return false;
    if (b.do === 'flash' && b.area === 'target') return false;
    if (b.do === 'flash' && (!b.area || b.area === 'frame') && has(b, 'hit') && !has(b, 'crit')) return false;
    if (b.do === 'bars' && b.at >= I - 200) return false;
    if (b.do === 'fade' && b.at >= I - 120) return false;
    // the contact is the board's: no burst, gauge, readout or tracer of the scene's lands on the cards
    if (b.do === 'particles' && b.at + (b.dur ?? 0) >= I - 130) return false;
    return true;
  }).map((b) => (b.dur !== undefined && b.at + b.dur > END ? { ...b, dur: Math.max(0, END - b.at) } : b))
    .map((b) => (b.do === 'fx' && READOUTS.has(b.name) && b.dur !== undefined && b.at + b.dur > I - 130 ? { ...b, dur: Math.max(0, I - 130 - b.at) } : b))
    .filter((b) => b.at <= END && !(b.do === 'fx' && READOUTS.has(b.name) && b.at >= I - 130))
    // (each effect stops where the world starts to dissolve, I - 110, and dissolves as it stood there: played on, its own
    // contact came through the last cells, Live Pointers' white glow over the board, 0.39, 0.53, 0.45, 0.39, flash scan
    // 2026-12-19; the contact is the board's)
    .map((b) => (b.do === 'fx' ? { ...b, params: { ...(b.params ?? {}), boardAt: Math.max(0, I - 110 - b.at) } } : b));
  // the dealt card fades with the world as its own card or figure takes the contact: one of each on screen
  out.push(
    { at: Math.max(0, I - 130), do: 'cue', name: 'board' },
    // (the bars open once, from where the scene left them to 1, ending where they did, I + 300: set to 0.86 for the
    // dissolve and held there, they closed a step on a phone, whose scene stands in wider bars, over the board coming
    // in, then opened at I + 100, a dip and a rise in the top row, Loop's Refresh Run 0.33, 0.23, 0.54, flash scan
    // 2026-12-20)
    { at: Math.max(0, I - 120), dur: I + 20 - Math.max(0, I - 120), do: 'bars', to: 1, ease: 'matte' },
    // (through the 4x4 Bayer, every layer on the same cells, not an opacity fade: two unrelated pictures crossfaded in
    // sRGB pass through a frame darker than both, a dip of up to 0.2 that the block measure counts as two transitions
    // even where the scene and the board stand at one luminance, Symphony Hall 0.29, 0.10, 0.36, flash scan 2026-12-19;
    // the dither mixes them cell by cell, as light adds). (It ends 10 ms past the contact, so the hit-stop holds one cell
    // in 16 of the scene over the board: ended on the contact, the clean board's light under the next actor read as one
    // transition more, 6 a second in 3 of 20 scans, Jarhead's Threads 0.50 to 0.36, flash scan 2026-12-20)
    ...['ground', 'plate', 'feature', 'cutout'].map((layer) => ({ at: Math.max(0, I - 110), dur: 120, do: 'dissolve', dir: 'out', layer })),
    // the scene's fx (gauges, readouts, tracers) and its call-out clear at the board moment, with the world and on its
    // cells: a step ahead of it (I - 130 for 110 ms) a dark readout over a light world (Elo's MCP Server, its tool
    // panel on the ops page) left the bare ground for the frames between, and faded by opacity over the dissolving
    // world it let that light world through it as a veil on the board, 0.08, 0.33, 0.15 (flash scan 2026-12-19)
    ...['fx', 'callout'].map((layer) => ({ at: Math.max(0, I - 110), dur: 120, do: 'dissolve', dir: 'out', layer })),
    { at: I + 100, dur: 160, do: 'fade' },
  );
  return out;
}

/** The stage's 4x4 ordered-Bayer masks (r3 stage.ts MASKS, the same cells): mask[k] keeps the cells ranked below k. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const BAYER_MASKS = Array.from({ length: 17 }, (_, k) => {
  const cells = BAYER.map((v, i) => (v < k ? `<rect x="${i % 4}" y="${Math.floor(i / 4)}" width="1" height="1"/>` : '')).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4" shape-rendering="crispEdges">${cells}</svg>`)}")`;
});

// ============================================================ 4. a scene staged in a band over the board
/** The matte every scene's bars rest on (Broadcast's 2.39:1, `AP` in the grammar). */
const AP = 0.744;
/** A band's bars: a scene's matte (AP) lands on the band's edges, a wider opening opens toward the host's edges and a
 *  tighter one (a slam) closes in proportion. `open` is the band's share of the host's height. */
export function bandAperture(open) {
  const aB = clamp(1 - (1 - open) / 1.01, 0.05, 0.99);
  return (a) => (a <= AP ? (a * aB) / AP : aB + ((a - AP) * (1 - aB)) / (1 - AP));
}
/** The beats of a scene played in a band: every aperture it sets (its bars, a set, a matte effect) through the band's. */
export function banded(beats, open) {
  if (!beats || !open) return beats;
  const f = bandAperture(open);
  return beats.map((b) => {
    if (b.do === 'bars' && typeof b.to === 'number') return { ...b, to: f(b.to) };
    if (b.do === 'set' && b.layer === 'bars' && typeof b.to?.aperture === 'number') return { ...b, to: { ...b.to, aperture: f(b.to.aperture) } };
    if (b.do === 'fx' && typeof b.params?.a === 'number') return { ...b, params: { ...b.params, a: f(b.params.a) } };
    return b;
  });
}

// ============================================================ time edits on a scene's beats
/** Insert `ms` of stillness at time `t`: beats from `t` on start later, beats running across it last longer. */
export function insertAt(beats, t, ms, stretch = true) {
  if (!ms) return beats;
  return beats.map((b) => (b.at >= t ? { ...b, at: b.at + ms } : stretch && b.dur !== undefined && b.at + b.dur > t ? { ...b, dur: b.dur + ms } : b));
}
/** A full scene's own number: the damage that landed from its first frame (no count-up), held at least `NUMBER_HOLD`
 *  ms before the scene's closing fade takes it; the scene's ending waits for it. */
export const NUMBER_HOLD = 640;
export function holdNumber(beats) {
  const dmg = beats.filter((b) => b.do === 'damage');
  if (!dmg.length) return beats;
  const on = Math.min(...dmg.map((b) => b.at));
  const fades = beats.filter((b) => b.do === 'fade' && b.at > on && (!b.layers || b.layers.includes('damage')));
  const fadeAt = fades.length ? Math.min(...fades.map((b) => b.at)) : Infinity;
  // never past a full scene's 2400 ms limit (four scenes give back up to 60 ms of the hold)
  const end = Math.max(...beats.map((b) => b.at + (b.dur ?? 0)));
  const need = Number.isFinite(fadeAt) ? Math.max(0, Math.min(on + NUMBER_HOLD - fadeAt, runtime.LIMITS.full - end)) : 0;
  // the closing (its bars and fade start within 40 ms of the fade) moves as one block
  return insertAt(beats.map((b) => (b.do === 'damage' ? { ...b, roll: false } : b)), fadeAt - 40, need);
}
/** The match-deciding blow: a hit-stop of `ms` on the lethal contact. The scene's own stop at its impact is lengthened
 *  (or one is added) and everything after the impact moves later by the difference, so nothing is skipped; what runs
 *  across the impact (the bars opening, the camera) holds where it stands during the stop, as the stop freezes it. */
export const FINISH_STOP = 280;
export function finishStop(beats, ms = FINISH_STOP) {
  const imp = beats.find((b) => b.do === 'impact');
  if (!imp) return beats;
  const I = imp.at;
  const stop = beats.find((b) => b.do === 'hitstop' && Math.abs(b.at - I) <= 30);
  const extra = Math.max(0, ms - (stop?.dur ?? 0));
  const out = insertAt(beats, I + 1, extra, false).map((b) => (b === stop || (stop && b.do === 'hitstop' && b.at === stop.at) ? { ...b, dur: Math.max(b.dur ?? 0, ms) } : b));
  if (!stop) out.push({ at: I, dur: ms, do: 'hitstop' });
  return out;
}
/** A knockout blow's flash keeps the struck card in sight (fixes-1 I5; every blow whose outcome has 'ko', not only the
 *  deciding one): a flash over the whole frame (any mode: a white,
 *  an invert, a Bayer) becomes a plain wash of at most 0.12, and a full scene adds the struck figure's own silhouette
 *  flash at 0.5 in its time, so the contact frame shows the target lit instead of erasing it. */
// (0.12: with the struck card's 0.5 silhouette a phone's frame, where that card fills a third of it, steps 0.151 at 0.15)
export const FINISH_WASH = 0.12;
/** The most device px a form still's px is drawn at in a scene (Stage.fitForm). */
export const FORM_UPSCALE = 2;
/** Princeton TD's figure module: its one worker draws every scene's form still (fixes-2 I1). */
const PTD_URL = new URL('../arena/ptd-figure.js', import.meta.url).href;
/** Princeton TD's ink boxes (tools/ptd/ink.mjs): per form and view, the extent of the still's pixels over alpha 24. A
 *  scene crop is that box grown by a margin, never forms.json's tighter opaque box, so no crop cuts its glow on a
 *  straight line (critic of fixes-2 I1). */
const INK_URL = new URL('../arena/ptd-ink.json', import.meta.url).href;
/** The margin a crop keeps outside the ink box: 2 px of the 2x still; for a drawn still, one still px at its scale k
 *  plus 2 device px (the drawing at k antialiases a little past the still's own edge). */
const INK_PAD = 2;
export function finishFlash(beats, full = true) {
  if (!beats) return beats;
  const out = [];
  for (const b of beats) {
    if (b.do !== 'flash' || (b.area && b.area !== 'frame')) { out.push(b); continue; }
    const { mode, ...rest } = b;
    out.push({ ...rest, peak: Math.min(b.peak ?? 1, FINISH_WASH) });
    // (unless the scene already lights its target at that moment for the same outcomes)
    const same = (x) => x.do === 'flash' && x.area === 'target' && Math.abs(x.at - b.at) <= 40 && String(x.when ?? '') === String(b.when ?? '') && String(x.unless ?? '') === String(b.unless ?? '');
    if (full && !beats.some(same)) out.push({ ...rest, area: 'target', peak: 0.5 });
    void mode;
  }
  return out;
}
/** A move's second use in a battle: its short scene framed again. The footage comes in tighter and off centre, drifting
 *  the other way, so the repeat reads as a new angle; the camera, the bars and the call-out keep the first use's frame. */
export function altFraming(beats, side) {
  const k = side === 'rival' ? -1 : 1;
  return beats.map((b) => (b.do === 'feature' ? { ...b, from: { ...(b.from ?? {}), scale: 1.34, x: 5 * k, y: -3 }, to: { ...(b.to ?? {}), scale: 1.2, x: 2 * k, y: -1 } } : b));
}
/** The result staged from the board: no world and no dealt card, so the winner's cards or figure and both leaders in
 *  their victory and defeat poses stay in frame between bars at 0.8 while the title is called large and held. The
 *  `board` cue at its start starts the board's finale. */
export function boardResult() {
  return [
    { at: 0, do: 'cue', name: 'board' },
    { at: 0, dur: 240, do: 'bars', to: 0.8, ease: 'matte' },
    { at: 120, dur: 240, do: 'callout', from: { reveal: 0 }, to: { reveal: 1 }, ease: 'snap', style: 'result' },
    { at: 360, do: 'impact' },
    { at: 360, dur: 480, do: 'particles', preset: 'discipline', count: 60, origin: [50, 50], when: 'player' },
    { at: 1260, dur: 160, do: 'fade', layers: ['callout', 'particles'] },
    { at: 1260, dur: 180, do: 'bars', to: 1, ease: 'matte' },
  ];
}

// ============================================================ 2. the deal and the pop-up start from the anchor
/** The deal (or pop-up) starts from `ctx.anchors.source`, the card's place on the board, and FLIPs into its slot over
 *  its first `key` ms; with no anchor it keeps its own entry. The anchor was read once before the scene began; the
 *  slot's own box and origin are read once per slot, side, variant, stage size and band, then reused, so a scene's
 *  first frame reads nothing it has read before. */
const SLOTS = new Map();
function slotBox(root, c) {
  const key = [c.params.slot ?? '', c.scene.kind, c.scene.side, c.scene.variant, ...(c.size?.() ?? []), c.band?.top ?? '', c.band?.height ?? ''].join('|');
  let g = SLOTS.get(key);
  if (!g) {
    const r = root.getBoundingClientRect();
    if (!(r.width > 2)) return null;
    const o = getComputedStyle(root).transformOrigin.split(' ').map(parseFloat);
    g = { r: { left: r.left, top: r.top, width: r.width, height: r.height }, o };
    SLOTS.set(key, g);
  }
  return g;
}
function anchored(def, key) {
  return {
    mount(c) {
      const s = def.mount ? def.mount(c) : undefined;
      const root = s?.p?.root, a = c.anchors?.source;
      if (root && a && a.width > 2 && c.scene.variant !== 'reduced') {
        const g = slotBox(root, c), r = g?.r;
        if (r) {
          const k = a.height / r.height;
          const o = g.o;
          const O = [r.left + (o[0] || r.width / 2), r.top + (o[1] || r.height / 2)];
          const Ca = [a.left + a.width / 2, a.top + a.height / 2], Cs = [r.left + r.width / 2, r.top + r.height / 2];
          s.flip = { k, dx: Ca[0] - O[0] - k * (Cs[0] - O[0]), dy: Ca[1] - O[1] - k * (Cs[1] - O[1]), until: Number(c.params[key] ?? 300) };
        }
      }
      return s;
    },
    frame(s, t, p, c) {
      def.frame(s, t, p, c);
      const f = s?.flip;
      if (!f || t >= f.until) return;
      const e = easeInOut(t / f.until), k = c.scene.side === 'rival' ? -1 : 1;
      s.p.root.style.transform = `translate3d(${(f.dx * (1 - e)).toFixed(1)}px,${(f.dy * (1 - e)).toFixed(1)}px,0) rotate(${(-2 * e * k).toFixed(2)}deg) scale(${(f.k + (1 - f.k) * e).toFixed(4)})`;
      s.p.root.style.opacity = '1';
    },
    unmount: def.unmount,
  };
}
/** A repeat's Revision Check proposes the stale revision as an outline wiping in at the clip's edge, without the
 *  select-blue rule at that edge: over the white chart the rule and the outlines together were one frame a quarter darker
 *  than the outlines alone (0.875, 0.750, 0.787, 0.867), a pair of block transitions where the outlines are 0.088 (a
 *  phone, Jarhead's Reflex cut into Turboslide's repeat, flash scan 2026-12-20). The full scene's rule stays. */
function ruleless(def) {
  // (the canvas is read at the frame, not at registration: the auto-turn test installs the runtime in Node, which has none)
  const frame = (s, t, p, c) => {
    const proto = globalThis.CanvasRenderingContext2D?.prototype;
    if (!c?.params?.ghost || !proto) return def.frame(s, t, p, c);
    const fill = proto.fillRect;
    proto.fillRect = function (x, y, w, h) { if (h > 8 * Math.abs(w) && String(this.fillStyle).toLowerCase() === '#2f5ce0') return undefined; return fill.call(this, x, y, w, h); };
    try { return def.frame(s, t, p, c); } finally { proto.fillRect = fill; }
  };
  return { ...def, frame };
}
/** An effect that expects a part of the scene the board ending took away never stops the scene. */
const FX_FAIL = new Set();
function guarded(name, def) {
  if (name === 'turboslide-revisions' && def.frame) def = ruleless(def);
  const safe = (f) => (f ? (...a) => { try { return f(...a); } catch (err) { if (!FX_FAIL.has(name)) { FX_FAIL.add(name); console.warn(`effect ${name}:`, err); } return undefined; } } : undefined);
  // a board ending's effect holds its frame from the world's dissolve on (`boardAt`, boardShort): it clears as it stood
  const held = def.frame && ((s, t, p, c) => { const h = c?.params?.boardAt; if (h !== undefined && t > h) { p = t > 0 ? (p * h) / t : p; t = h; } return def.frame(s, t, p, c); });
  return { mount: safe(def.mount), frame: safe(held) ?? (() => {}), unmount: safe(def.unmount) };
}
/** Register the Broadcast's effects and scenes as the Broadcast does, with the deal anchored and the board ending. */
export function install(K, engine, scenes = K.SCENES) {
  K.registerAll((name, def) => runtime.registerFx(name, guarded(name, name === 'deal' ? anchored(def, 'land') : name === 'popup' ? anchored(def, 'fly') : name === 'contact' ? contactReticle(def) : def)));
  defineScenes([...K.grammar(), ...K.defaults(engine.FIGHTERS), ...scenes]);
  for (const d of transformDefs) runtime.defineCutscene(d);
}
/** Scene files as the board plays them (install's transforms); a card's own files, loaded with its hand (kit.js
 *  loadScenes), are defined after the grammar's defaults and so replace its moves' defaults. */
export function defineScenes(scenes) {
  for (const d of scenes) {
    const kind = d.kind ?? 'attack';
    if (kind === 'attack') runtime.defineCutscene({ ...d, full: d.full ? fullTail(holdNumber(d.full)) : d.full, ...(d.short ? { short: boardShort(d.short) } : {}) });
    // the result's reduced still holds 1.3 s, so both leaders' poses stand under the title before the panel
    else if (kind === 'result') runtime.defineCutscene({ ...d, full: boardResult(), still: { at: 900 }, hold: 1300 });
    else runtime.defineCutscene(d);
  }
}
/** A scene's per-hit pulses fit the window five hits take: a move with more hits (Chain Lightning's 7) pulses closer
 *  together rather than run past the budgets (full <= 2400, short <= 900; S1). The count the board shows is the event's. */
const PULSES = 5;
const packHits = (beats, hits) => beats?.map((b) => (b.repeat === 'hits' ? { ...b, every: Math.floor(((b.every ?? 90) * (PULSES - 1)) / (hits - 1)) } : b));
/** The shortest still with a number: it shows the frame after its contact, is read 640 ms and goes 80 ms before the end. */
const STILL_MIN = 760;
/** S2, carried (fixes-3 I12): a vendored scene's hard cuts (a picture layer's opacity stepping 0 to 1 in one frame) and
 *  its compiled flashes can come more than 3 a second, which the page-wide flash count reads as flashing. Such a scene
 *  takes a 120 ms opacity crossfade on the picture layer at each cut it compiles; the scene files are not edited, and
 *  its impact, cues and duration stay as they are (S1). */
const CUT_LAYERS = new Set(['ground', 'feature', 'cutout', 'target', 'plate']);
const CROSSFADE = 120;
export function softenCuts(c) {
  if (!c || c.variant === 'reduced' || !Array.isArray(c.tracks)) return c;
  const cuts = [];
  for (const tr of c.tracks) if (tr?.prop === 'opacity' && CUT_LAYERS.has(tr.layer)) for (const g of tr.segs ?? []) if (g.t1 - g.t0 < 1 && g.to - g.from >= 0.5) cuts.push(g.t0);
  const marks = [...cuts, ...(c.flashes ?? []).map((f) => f.t0)].sort((a, b) => a - b);
  let most = 0;
  for (let i = 0, j = 0; i < marks.length; i++) { while (marks[i] - marks[j] >= 1000) j++; most = Math.max(most, i - j + 1); }
  if (most <= 3 || !cuts.length) return c;
  // both sides of a cut fade over the same 120 ms from its frame: the layer coming in rises while the one going out
  // falls (the critic of fix pass 3: softening only the rising step left a one-frame drop into what lay beneath)
  const tracks = c.tracks.map((tr) => {
    if (tr?.prop !== 'opacity' || !CUT_LAYERS.has(tr.layer)) return tr;
    const segs = (tr.segs ?? []).map((g, k, all) => {
      if (!(g.t1 - g.t0 < 1 && Math.abs(g.to - g.from) >= 0.5)) return g;
      const next = all[k + 1]?.t0 ?? c.duration ?? Infinity;
      return { ...g, t1: Math.min(g.t0 + CROSSFADE, next, c.duration ?? Infinity), ease: 'linear' };
    });
    return { ...tr, segs };
  });
  return { ...c, tracks, softened: cuts.length };
}
/** The scene a shot plays: the registry's, with the finish's hit-stop or the second use's framing when the plan says. */
export function sceneOf(shot) { return softenCuts(shot?.ownPace ? ownPace(sceneOf0(shot)) : sceneOf0(shot)); }
/** Under Auto a form card's tower short (Princeton TD's; the Director marks the shot `ownPace`) plays at its own pace,
 *  never slower (Kevin, 2026-11-13: Auto keeps 1.85 s a turn; the tower short is the page's to shorten). The kit plays
 *  a repeat's short at a length drawn from 760-960 ms (r3 cutscene.ts framedShort, so a battle never keeps one
 *  metronome), which slows a short written shorter than that (the tower's board ending runs its impact + 300: about
 *  680 ms) by up to a third; round 6's kit played it as written. Here its rate goes back to 1, its framing kept, and
 *  its opening hold is laid again for that rate (r3 withOpening), so the held frame still lasts the full 250 ms of real
 *  time; a short the window quickens, and a cut (`start`), keep the kit's rate. Every other card's short keeps the
 *  kit's rate. */
export function ownPace(c) {
  if (!c || c.variant !== 'short' || !(c.rate < 1) || c.hold === undefined || c.start !== undefined || typeof runtime.withOpening !== 'function') return c;
  const want = Math.round(runtime.OPENING ?? 250), d = want - c.hold;
  if (d <= 0) return { ...c, rate: 1 };
  // every time the hold moved on (all but a cue at 0) moves on by the difference, at rate 1
  const out = runtime.withOpening({ ...c, hold: undefined, rate: 1 }, d);
  return { ...out, hold: want, paced: c.rate };
}
function sceneOf0(shot) {
  const s = shot.scene, open = shot.box?.open;
  if (s.kind === 'transform' && s.variant !== 'off' && transformDefOf) return runtime.compileScene(s, transformDefOf(s, { auto: Boolean(shot.auto) }));
  // a brief still (a repeat, or an attack under Auto, in reduced motion) holds no longer than its short scene runs,
  // and never less than its number needs (read 640 ms, gone 80 ms before the still ends, Stage.play)
  if (s.variant === 'reduced' && shot.brief) {
    const def = runtime.findCutscene(s), short = runtime.compileScene({ ...s, variant: 'short' }).duration;
    return runtime.compileScene(s, { ...def, hold: Math.max(STILL_MIN, Math.min(def.hold ?? 1100, short)) });
  }
  const many = s.kind === 'attack' && (s.hits ?? 1) > PULSES;
  // a blow that knocks a card out, mid-battle or deciding, keeps its target in sight through the flash (fixes-1 I5)
  const out = s.kind === 'attack' && Boolean(s.outcome?.has?.('ko'));
  if (s.variant === 'off' || s.variant === 'reduced' || (!many && (s.kind !== 'attack' || (!shot.finish && !shot.framing && !out)) && !open)) return runtime.compileScene(s);
  const def = runtime.findCutscene(s);
  const shortOf = def.short ?? runtime.findCutscene({ kind: s.kind })?.short ?? def.full;
  const timed = s.kind === 'attack' && (shot.finish || shot.framing || out);
  const lit = (b, full) => (out || shot.finish ? finishFlash(b, full) : b);
  const edit = (b, full) => { b = many ? packHits(b, s.hits) : b; return banded(timed ? (shot.finish ? finishStop(lit(b, full)) : shot.framing ? altFraming(lit(b, full), s.side) : lit(b, full)) : b, open); };
  return runtime.compileScene(s, { ...def, full: edit(def.full, true), short: edit(shortOf, false) });
}

// a touch screen or a small-memory device keeps one live card's world at most, the last one shown: each live ground is
// a WebGL2 context of its own, and two stayed live at rest on a phone (battle-026 release check, 2026-12-01: 2 contexts
// in 6/6 runs). The last world stays between scenes, so a card whose full scenes follow each other links its ground
// once (about 350 ms on the main thread, in the scene's prepare); the next card's world disposes it. The page leaving
// gives it back (dropGrounds).
const LEAN_GROUNDS = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || (typeof navigator !== 'undefined' && navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
export class Stage extends runtime.Stage {
  /** Where the scene opens from and lands on, viewport px (the Director sets them from the layout before each play). */
  anchors = { source: null, target: null };
  grounds = new Map();
  /** The band the scene plays in (`box`), or null for the whole window. */
  band = null;
  constructor(host, o) {
    super(host, o);
    this.shaderOn = Boolean(o?.shaderGrounds);
    // the picture layers (the world, the plate, the footage, the target, the flash) in one box under the bars, so a
    // band can clip them to its opening while the bars let the board through
    const pics = document.createElement('div');
    pics.className = 'sd-pics';
    this.root.insertBefore(pics, this.els.ground);
    pics.append(this.els.ground, this.slots.ground, this.els.plate, this.els.feature, this.els.target, this.slots.below, this.els.flash);
    this.pics = pics;
    // and the layers over the bars (the dealt card, the upper effects, the call-out, the particles, the screen's effects)
    // in a second, so a board ending's dissolve masks both boxes on one grid of screen cells, below
    const upper = document.createElement('div');
    upper.className = 'sd-upper';
    this.root.insertBefore(upper, this.els.cutout);
    upper.append(this.els.cutout, this.slots.above, this.els.callout, this.els.particles, this.els.fx);
    this.upper = upper;
    this.host = host;
  }
  /** Play the next scenes in a band of the window ({ top, height, open }, viewport px; `open` is the band's share of the
   *  host's height), or (null) over the whole window. */
  box(b) {
    const h = this.host, was = this.band;
    if (!b && !was) return;
    if (b && was && b.top === was.top && b.height === was.height && b.open === was.open) return;
    this.band = b ?? null;
    if (b) {
      // placed by a transform and sized by its height: its start never moves, so the page never shifts
      Object.assign(h.style, { transform: `translate3d(0,${b.top}px,0)`, height: `${b.height}px`, bottom: 'auto' });
      h.style.setProperty('--ap', `${(((1 - bandAperture(b.open)(AP)) * 50.5)).toFixed(3)}%`);
      h.dataset.band = '';
    } else {
      for (const k of ['transform', 'height', 'bottom', '--ap']) h.style.removeProperty(k);
      delete h.dataset.band;
      this.pics.style.clipPath = ''; this.pics.style.backgroundColor = ''; this.floor = '';
    }
    this.sizeCanvas();
  }
  /** A board ending's footage holds the frame it stands at when the world begins to dissolve, as its effects do (the
   *  contact is the board's): played on, its own action came through the last cells, Live Pointers' chart re-sorting
   *  its bars mid-dissolve, 0.48, 0.66, 0.62, 0.47, and Killcam's strike (flash scan 2026-12-19). */
  syncVideo(f, sought) {
    // (paused where it stands, not sought to the scene's clip time for that moment: the kit lets a playing clip run up
    // to 0.25 s off its time and seeks a held one to within 0.02, so a hold by seeking could step the footage back)
    if (f && 'board' in this.root.dataset && (f.layers.ground.bayer ?? 16) < 16) {
      const v = this.video;
      if (v && !v.paused) v.pause();
      return undefined;
    }
    // The footage keeps the scene's clock: through a scene's opening hold (r3 withOpening, ownPace) the clock stands at
    // `hold` and the kit, mapping the clip there, played it on; the clip holds its frame until the clock moves.
    // Played through the 250 ms hold at Run Cycle's half speed, the clip reached the impact 0.13 s ahead of its own
    // time and the kit sought it back there, the cat stepping back and the filmstrip relit a frame behind, 0.33, 0.23,
    // 0.34 (flash scan 2026-12-20).
    const hold = this.compiled?.hold, opening = f && !sought && hold !== undefined && f.motion <= hold;
    return super.syncVideo(opening ? { ...f, frozen: true } : f, sought);
  }
  render(f, sought) {
    super.render(f, sought);
    // A board ending's dissolve, on one grid of screen cells: the kit masks each layer in its own box, which its own
    // transform moves and scales (the footage's zoom, the camera on the effect slots), so the layers' cells fell apart
    // and wherever an upper layer had left a cell a lower one still filled it, a veil of the scene's light world over
    // the board mid-dissolve (Live Pointers' chart over its white page, 0.39, 0.53, 0.45, flash scan 2026-12-19). The
    // world's Bayer masks the two boxes instead, both the stage's own size and unmoved, and the layers' own masks stand
    // down; the effect slots, which the kit masks never, take the fx layer's anywhere else.
    if (f) {
      const board = 'board' in this.root.dataset;
      // (the board's dissolve run out, no cell left, hides its box instead: the empty mask paints the same nothing, but WebKit keeps
      // a stage-size mask layer for it through the rest of the scene, a fifth of a battle; memory check 2026-12-20. The effect slots keep
      // theirs: an fx layer at 0 shows them, and hidden through Live Pointers' opening hold they lit back, 0.92 to 0.68,
      // flash scan 2026-12-20)
      const gb = board ? Math.max(0, Math.min(16, Math.round(f.layers.ground.bayer ?? 16))) : 16, gm = gb >= 16 || gb <= 0 ? 'none' : BAYER_MASKS[gb];
      for (const box of [this.pics, this.upper]) { this.write(box, 'mask', gm); this.write(box, 'visibility', gb <= 0 ? 'hidden' : ''); }
      const b = board ? 16 : Math.max(0, Math.min(16, Math.round(f.layers.fx.bayer ?? 16))), m = b >= 16 || b <= 0 ? 'none' : BAYER_MASKS[b];
      for (const k of ['ground', 'below', 'above', 'screen']) if (this.slots[k]) { this.write(this.slots[k], 'mask', m); }
      if (board) for (const k of ['ground', 'plate', 'feature', 'cutout', 'callout']) {
        const el = this.els[k];
        if (el.style.maskImage && el.style.maskImage !== 'none') { el.style.setProperty('-webkit-mask-image', 'none'); el.style.setProperty('mask-image', 'none'); }
        delete this.cache?.get(el)?.mask; // (so the kit writes its own again in the next scene)
      }
    }
    // in a band the pictures end at the bars' edges: what lies past them is the board, dimmed
    if (this.band && f) {
      const v = (1 - (f.layers.bars.aperture ?? 1)) * 50.5;
      const c = v > 0.05 ? `inset(${v.toFixed(2)}% 0)` : '';
      if (this.pics.style.clipPath !== c) this.pics.style.clipPath = c;
      // the band's own floor, as dark as its world is present: a camera whip never shows the board through the band
      const fl = c ? `rgba(11,11,13,${Math.round((f.layers.ground.opacity ?? 0) * 100) / 100})` : '';
      if (this.floor !== fl) { this.floor = fl; this.pics.style.backgroundColor = fl; }
    }
    if (f) {
      if ((f.layers.callout.opacity ?? 0) > 0.01) this.keep(this.els.callout, [this.calloutText], this.calloutText);
      if ((f.layers.damage.opacity ?? 0) > 0.01 && !('board' in this.root.dataset)) this.keep(this.els.damage, [this.number, this.receipt]);
    }
  }
  /** Keep a layer's words inside the window: the call-out and the number with its receipt. A scene's camera whip, its
   *  1.25 entry punch about a far origin, or a long receipt on a phone can carry them past an edge; the layer then
   *  takes the smallest extra move (CSS `translate`, and a `scale` only when its words are wider than the window) that
   *  brings their box back inside, measured from where the scene alone would put them, so it lets go as soon as the
   *  scene brings them back. `glyphs` adds the text's own line boxes to the elements'. */
  keep(layer, parts, glyphs = null) {
    const k = (layer.keep ??= { tx: 0, ty: 0, s: 1, C: null });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (r) => { if (r.width < 1 || r.height < 1) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); };
    for (const e of parts) if (e?.textContent.trim()) add(e.getBoundingClientRect());
    if (glyphs?.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(glyphs); for (const r of rg.getClientRects()) add(r); }
    if (!(x1 > x0)) return;
    // the layer's transform origin on screen, before its own transforms (read once a scene)
    if (!k.C) {
      const p = (layer.offsetParent ?? this.root).getBoundingClientRect(), o = getComputedStyle(layer).transformOrigin.split(' ').map(parseFloat);
      k.C = [p.left + layer.offsetLeft + (o[0] || 0), p.top + layer.offsetTop + (o[1] || 0)];
    }
    const [cx, cy] = k.C, W = innerWidth, H = innerHeight, m = 1;
    // where the scene alone puts the words: undo this layer's last correction
    const ux0 = cx + (x0 - cx - k.tx) / k.s, ux1 = cx + (x1 - cx - k.tx) / k.s, uy0 = cy + (y0 - cy - k.ty) / k.s, uy1 = cy + (y1 - cy - k.ty) / k.s;
    let s = Math.min(1, (W - 2 * m) / (ux1 - ux0), (H - 2 * m) / (uy1 - uy0));
    if (s > 0.995) s = 1;
    const shift = (a0, a1, c, L) => { const b0 = c + s * (a0 - c), b1 = c + s * (a1 - c); return b1 - b0 > L - 2 * m ? L / 2 - (b0 + b1) / 2 : b0 < m ? m - b0 : b1 > L - m ? L - m - b1 : 0; };
    const tx = shift(ux0, ux1, cx, W), ty = shift(uy0, uy1, cy, H);
    if (Math.abs(tx - k.tx) < 0.05 && Math.abs(ty - k.ty) < 0.05 && s === k.s) return;
    k.tx = tx; k.ty = ty; k.s = s;
    layer.style.translate = tx || ty ? `${tx.toFixed(1)}px ${ty.toFixed(1)}px` : '';
    layer.style.scale = s < 1 ? s.toFixed(4) : '';
  }
  /** A new scene starts with its layers where it puts them. */
  unkeep() { for (const l of [this.els.callout, this.els.damage]) { l.keep = null; l.style.translate = ''; l.style.scale = ''; } }
  fxContext(...a) { return { ...super.fxContext(...a), anchors: this.anchors, band: this.band }; }
  /** Each picture's load, once: a scene's media is fetched and decoded the first time any shot asks (or `warm` asks
   *  ahead of it) and never waited for again, so a repeat or a prepared shot starts without a wait. */
  loadOnce(refs, timeout = 600) {
    this.loads ??= new Map();
    const list = refs.filter(Boolean).map((r) => {
      let p = this.loads.get(r.src);
      // the kit's own cap would run on the scene clock: give it none and cap the wait in real time here
      if (!p) { p = Promise.race([runtime.preload([r], 1e9), new Promise((done) => (window.battlePace?.realTimeout ?? setTimeout)(done, 8000))]).then(() => { p.done = true; }); this.loads.set(r.src, p); }
      return p;
    });
    if (list.every((p) => p.done)) return null;
    // a wait for loading is real time, whatever the battle's speed (shared/pace.js)
    const wait = window.battlePace?.realTimeout ?? setTimeout;
    return Promise.race([Promise.all(list), new Promise((r) => wait(r, timeout))]);
  }
  /** A card with forms (Princeton TD) is pictured as the form it stands in, never its card's cut-out: the page's
   *  `formRef(scene, role)` names that form's still ({ kind, src, file, key, form: true }), undefined for a card
   *  without forms. The still is cropped to its opaque box (`cropOnce`) so it fills the cut-out slot as an object
   *  cut-out does; a still that will not load leaves the slot empty. */
  formRef = null;
  /** The form still cropped to its opaque box, once per file: { kind, src (a blob URL), w, h, file, key, drawn }, or
   *  null when it cannot be read. Drawn at scene size in Princeton TD's worker where it may be (`drawForm`), else the
   *  board-size still cropped by forms.json's `box` with one drawImage; never a pixel scan on the main thread, and the
   *  picture is decoded (`img.decode()`) before the scene asks for it (fixes-2 I1). */
  cropOnce(ref) {
    this.crops ??= new Map();
    let p = this.crops.get(ref.src);
    if (!p) {
      const decoded = (blob, w, h, drawn) => {
        if (!blob) return null;
        const r = { kind: 'image', src: URL.createObjectURL(blob), w, h, file: ref.file, key: ref.key, form: true, drawn };
        const d = new Image();
        d.src = r.src;
        return (d.decode ? d.decode() : Promise.resolve()).catch(() => {}).then(() => r);
      };
      // the board-size still, cropped to its box (a 2x picture of about 300 x 550: a few ms)
      const fromStill = () => this.formView(ref).then((v) => new Promise((done) => {
        const im = new Image();
        im.decoding = 'async';
        im.onerror = () => done(null);
        im.onload = () => {
          try {
            const w = im.naturalWidth, h = im.naturalHeight, sx = v?.w ? w / v.w : 1, sy = v?.h ? h / v.h : 1;
            const b = v?.ink ?? [0, 0, w / sx, h / sy];
            const x0 = Math.max(0, Math.floor(b[0] * sx) - INK_PAD), y0 = Math.max(0, Math.floor(b[1] * sy) - INK_PAD);
            const cw = Math.min(w, Math.ceil(b[2] * sx) + INK_PAD) - x0, ch = Math.min(h, Math.ceil(b[3] * sy) + INK_PAD) - y0;
            if (!(cw > 0 && ch > 0)) { done(null); return; }
            const out = document.createElement('canvas');
            out.width = cw; out.height = ch;
            out.getContext('2d').drawImage(im, x0, y0, cw, ch, 0, 0, cw, ch);
            out.toBlob((blob) => { out.width = out.height = 0; Promise.resolve(decoded(blob, cw, ch, false)).then(done, () => done(null)); }, 'image/png');
          } catch { done(null); }
        };
        im.src = ref.src;
      }));
      p = this.drawForm(ref).then((r) => (r ? decoded(r.blob, r.w, r.h, true) : null)).catch(() => null).then((r) => r ?? fromStill()).catch(() => null);
      p.then((r) => { p.done = true; p.value = r; });
      this.crops.set(ref.src, p);
    }
    return p;
  }
  /** A form's view in forms.json (its film box w x h, tile point, opaque box and feather), with the file's zoom and aims:
   *  the view or null. Fetched once per forms.json. */
  formView(ref) {
    this.formsData ??= new Map();
    const dataUrl = new URL('forms.json', ref.src).href;
    if (!this.formsData.has(dataUrl)) this.formsData.set(dataUrl, fetch(dataUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null));
    Stage.ink ??= fetch(INK_URL).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    return Promise.all([this.formsData.get(dataUrl), Stage.ink]).then(([data, inks]) => {
      const f = data?.forms?.[ref.key], view = /-rear@/.test(ref.file) ? 'rear' : 'front', v = f?.[view];
      // the crop box: the ink box where it is known (it always holds the opaque box), else the whole film
      return v?.box ? { ...v, ink: inks?.ink?.[ref.key]?.[view] ?? [0, 0, v.w, v.h], view, form: f, data } : null;
    });
  }
  /** A form drawn by the game's own sprite (arena/ptd-sprite.js `drawForm`, as the board's live figure draws it) at
   *  the size a full scene shows it, rather than its board-size still enlarged (about 5x at 1440, soft; critic of
   *  fixes-1 I1): the still's own view from forms.json at a scale k that makes its opaque height about 1.3 times 80% of
   *  the window in device px, the drawing at most 2048 px a side (1536 on a coarse pointer). Idle, at rest, the side's
   *  own aim. Drawn and cropped in Princeton TD's one worker (arena/ptd-figure.js `ptdStill`), so the main thread never
   *  fetches or parses the sprite (fixes-2 I1): resolves { blob, w, h }, or null where the sprite is not drawn (reduced
   *  motion, Save-Data, deviceMemory 4 or less, `?ptd=still`, `?formdraw=0`, no worker) or cannot be; the still is used
   *  then (ruling 10's boxed 2x still). */
  drawForm(ref) {
    const qs = new URLSearchParams(location.search);
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || navigator.connection?.saveData || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4) || qs.get('ptd') === 'still' || qs.get('formdraw') === '0' || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) return Promise.resolve(null); // kevinliu.studio phone memory: a touch screen takes the still (scripts/phone-memory.mjs)
    return this.formView(ref).then((v) => {
      if (!v) return null;
      const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
      const want = innerHeight * 0.8 * (window.devicePixelRatio || 1) * 1.3, boxH = v.box[3] - v.box[1];
      const side = coarse ? 1536 : 2048, k = Math.max(1, Math.min(want / boxH, side / v.w, side / v.h));
      if (k < 1.2) return null;
      const f = v.form, data = v.data, level = /^\d$/.test(f.level) ? Number(f.level) : f.level;
      const rotation = data.aims && (f.type === 'cannon' || f.type === 'mortar') ? data.aims[v.view] : null;
      Stage.ptd ??= import(PTD_URL).catch(() => null);
      return Stage.ptd.then((m) => m?.ptdStill?.({ type: f.type, level, zoom: data.zoom, rotation, k, view: { w: v.w, h: v.h, tile: v.tile, box: v.box, ink: v.ink, feather: v.feather ?? null } }) ?? null);
    });
  }
  /** A form still drawn no larger than FORM_UPSCALE device px per still px. A form is drawn by the sprite at scene size
   *  where it can be (`drawForm`) and then never enlarged past the cap; where only the board-size still is there (about
   *  350-590 px, 5x in a full slot at 1440, soft; critic of fixes-1 I1) the picture and its silhouette are boxed to the
   *  cap, centred across the slot and standing on its floor, so a form reads sharp at the size a 1x picture has on a 2x
   *  screen. A card's cut-out, or a still the slot does not enlarge past the cap, keeps the kit's slot. */
  fitForm(k, r) {
    const img = this.img[k], sil = this.sil[k], layer = this.els[k];
    const set = (box) => { for (const e of [img, sil]) { if (!e) continue; e.style.left = box?.left ?? ''; e.style.top = box?.top ?? ''; e.style.width = box?.width ?? ''; e.style.height = box?.height ?? ''; e.style.right = box ? 'auto' : ''; e.style.bottom = box ? 'auto' : ''; } if (img) img.dataset.cap = box ? 'true' : ''; };
    const W = layer?.clientWidth > 2 ? layer.clientWidth : this.W, H = layer?.clientHeight > 2 ? layer.clientHeight : this.H;
    if (!r?.form || !(r.w > 0) || !(r.h > 0) || !(W > 2) || !(H > 2)) return set(null);
    const sw = W * 0.72, sh = H * 0.8, max = FORM_UPSCALE / (window.devicePixelRatio || 1);
    if (Math.min(sw / r.w, sh / r.h) <= max) return set(null);
    const w = r.w * max, h = r.h * max, pc = (v, L) => `${((v / L) * 100).toFixed(3)}%`;
    set({ left: pc(W * 0.14 + (sw - w) / 2, W), top: pc(H * 0.1 + sh - h, H), width: pc(w, W), height: pc(h, H) });
  }
  /** Whether a form still is known not to load (the page's plan then plays that shot on the board alone). */
  cropFailed(ref) { const p = ref && this.crops?.get(ref.src); return Boolean(p?.done && !p.value); }
  /** Whether a scene's form stills (its subject's and its target's) are cropped and ready: true at once when the scene
   *  pictures no form or every one is ready, false when one cannot be read, else a promise that settles within
   *  `ms` of real time, false if a still is still not cropped by then. A shot whose answer is false plays on the board
   *  alone (fixes-1 I1, ruling 10), never with an empty slot: a slow phone's first scene of a new form included. */
  formReady(scene, ms = 1500) {
    if (!this.formRef || scene.kind === 'ko') return true;
    const refs = [];
    for (const role of ['subject', 'target']) {
      const card = role === 'subject' ? scene.card : scene.target;
      if (!card) continue;
      const r = this.formRef(scene, role);
      if (r === null) return false;
      if (r) refs.push(r);
    }
    if (!refs.length) return true;
    const ps = refs.map((r) => this.cropOnce(r));
    if (ps.every((p) => p.done)) return ps.every((p) => Boolean(p.value));
    const wait = window.battlePace?.realTimeout ?? setTimeout;
    return Promise.race([Promise.all(ps).then((v) => v.every(Boolean)), new Promise((r) => wait(() => r(false), ms))]);
  }
  /** Start cropping the forms a coming state shows (every form card's current form on both sides), so the first scene
   *  of a new form finds its still ready: the page calls it as each batch is planned, before any shot plays. */
  warmForms(refs) { for (const r of refs) if (r?.form) this.cropOnce(r); }
  /** A battle with no forms on either side lets Princeton TD's worker go, where this page started one (critic of
   *  fixes-2 I1); the module is never loaded for it. `wanted`: no forms card can play again in this battle (its last
   *  one fell), so the worker goes as soon as no figure stands and no still is being drawn (fixes-3 I10). */
  releaseForms(wanted = false) { Stage.ptd?.then((m) => m?.ptdRetire?.(wanted)); }
  /** A battle that holds a forms card: a retire the last battle deferred is called off (fixes-3 I10). */
  keepForms() { Stage.ptd?.then((m) => m?.ptdKeep?.()); }
  /** What a scene shows: its plate, its subject's cutout, its target, its footage (or still) and its world. */
  mediaOf(scene, still, stillFeature, shaderGrounds) {
    const m = this.media;
    const subject = scene.kind === 'ko' ? null : scene.card;
    const targetCard = scene.kind === 'ko' ? scene.card : scene.target;
    const formS = subject ? this.formRef?.(scene, 'subject') : undefined, formT = targetCard ? this.formRef?.(scene, 'target') : undefined;
    const ground = m.ground(scene.card, shaderGrounds && !still);
    let feature = null;
    if (scene.move) {
      if (!still || stillFeature === 'clip') feature = m.feature(scene.card, scene.move.index);
      else if (stillFeature !== 'none') feature = m.still(scene.card, scene.move.index);
    }
    return {
      subject, targetCard, ground, feature, plate: m.plate(scene.card), cutout: subject ? (formS !== undefined ? formS : m.cutout(subject)) : null,
      target: targetCard ? (formT !== undefined ? formT : m.cutout(targetCard) ?? m.portrait(targetCard)) : null,
      groundImage: ground && ground.kind !== 'shader' ? ground : ground?.kind === 'shader' ? ground.fallback : null,
    };
  }
  /** Fetch a coming shot's media into the cache now, while the current one plays (the Director asks for the next shot
   *  of its batch): the bytes only, never a decode, so the scene on screen keeps its frames; `prepare` decodes them
   *  when the shot is next. */
  warm(scene) {
    if (!scene || scene.variant === 'off') return;
    for (const r of this.refsOf(scene)) this.fetchOnce(r.src);
  }
  /** Load a coming scene's pictures and footage as `prepare` will ask for them (loadOnce), so its prepare does not
   *  wait: the Director asks as the shot before it starts (its held frame), under Auto. A form's still is cropped
   *  already (the batch's plan starts it, `warmForms`). */
  ready(scene) {
    if (!scene || scene.variant === 'off' || scene.variant === 'reduced') return;
    this.loadOnce(this.refsOf(scene).filter((r) => !r.form));
  }
  refsOf(scene) {
    const still = scene.variant === 'reduced', x = this.mediaOf(scene, still, undefined, this.shaderOn && scene.variant === 'full');
    return [x.plate, x.cutout, x.target, x.feature, x.groundImage].filter(Boolean);
  }
  fetchOnce(src) {
    this.fetched ??= new Map();
    let p = this.fetched.get(src);
    if (!p) { p = fetch(src, { priority: 'low' }).then((r) => r.blob()).then(() => true).catch(() => null); this.fetched.set(src, p); }
    return p;
  }
  /** Fetch the media of shots that may come in a later batch (the moves the cards in play may use next), one file at a
   *  time behind whatever is loading, so the next turn's first scene finds its footage in the cache. */
  ahead(scenes) {
    this.fetched ??= new Map();
    const srcs = [...new Set(scenes.flatMap((sc) => this.refsOf(sc).map((r) => r.src)))].filter((src) => !this.fetched.has(src) && !this.loads?.has(src));
    this.aheadQ = (this.aheadQ ?? Promise.resolve()).then(async () => { for (const src of srcs) await this.fetchOnce(src); });
  }
  /** The runtime's prepare (stage.ts), with each picture loaded once (loadOnce): what a shot shows, set before it plays. */
  async prepare(scene, compiled) {
    const m = this.media;
    const x = this.mediaOf(scene, compiled.still, compiled.stillFeature, this.shaderGrounds);
    const { subject, targetCard, ground, feature, plate, groundImage } = x;
    let { cutout, target } = x;
    this.palette = m.palette(scene.card);
    // a form's still is cropped as it loads (real time, capped as a load is): never the card's own cut-out instead
    const crop = (r) => (r?.form ? this.cropOnce(r) : r);
    const cap = (p) => (p instanceof Promise ? (p.done ? p.value : Promise.race([p, new Promise((r) => (window.battlePace?.realTimeout ?? setTimeout)(() => r(null), 1500))])) : p);
    const wait = this.loadOnce([plate, cutout?.form ? null : cutout, target?.form ? null : target, feature, groundImage]);
    [cutout, target] = await Promise.all([cap(crop(cutout)), cap(crop(target)), wait]);
    this.subjectFile = cutout?.file ?? (cutout ? String(cutout.src).split('/').pop() : '');
    this.refs = { ground: groundImage, plate, feature, cutout, target };
    const fit = feature ? (typeof this.fitOption === 'function' ? this.fitOption(feature, [this.W, this.H]) : this.fitOption ?? 'cover') : 'cover';
    this.rest = { feature: { ...(feature?.view ?? {}), cover: fit === 'contain' ? 0 : 1 } };
    this.setImage('plate', plate);
    this.setImage('cutout', cutout, subject ? m.title(subject) : '');
    if (this.img.cutout) { this.img.cutout.dataset.file = this.subjectFile; this.img.cutout.dataset.drawn = cutout?.drawn ? 'true' : ''; }
    this.setImage('target', target, targetCard ? m.title(targetCard) : '');
    if (this.img.target) this.img.target.dataset.file = target?.file ?? (target ? String(target.src).split('/').pop() : '');
    this.setGround(ground);
    for (const k of ['target', 'cutout']) {
      const r = k === 'target' ? target : cutout;
      this.sil[k].style.setProperty('--sd-sil-src', r?.kind === 'image' ? `url("${r.src}")` : 'none');
      this.sil[k].hidden = !(r?.kind === 'image');
      try { this.fitForm(k, r); } catch { /* the kit's own slot */ }
    }
    if (feature?.kind === 'video') {
      this.img.feature.hidden = true;
      this.video.hidden = false;
      if (this.video.getAttribute('src') !== feature.src) this.video.src = feature.src;
      this.video.poster = feature.poster ?? '';
    } else {
      this.video.hidden = true;
      this.video.pause();
      this.setImage('feature', feature);
    }
    this.lastSeek = -1;
    this.masks.textContent = '';
    this.maskRects = (feature?.mask ?? []).map((r) => {
      const e = document.createElement('div');
      e.className = 'sd-mask';
      e.style.cssText = `left:${r.x * 100}%;top:${r.y * 100}%;width:${r.w * 100}%;height:${r.h * 100}%;--sd-mask:${r.fill ?? this.palette.ink}`;
      if (r.style) e.dataset.style = r.style;
      this.masks.append(e);
      return { el: e, r };
    });
    this.root.style.setProperty('--sd-accent', runtime.legibleAccent(this.palette.accent));
    this.calloutText.textContent = scene.title;
    this.receiptText = runtime.receiptOf(scene);
    this.receipt.textContent = this.receiptText.full;
    // (a transform's label is the rules' English, 'New' or 'Level 3', read elsewhere: shown here in the page's strings)
    this.number.textContent = scene.kind === 'transform' ? ruleLabel(scene.label) : scene.label;
    this.number.style.minWidth = /^\d+$/.test(scene.label) ? `${scene.label.length}ch` : '';
    this.els.credit.textContent = m.credit(scene.card) ?? '';
    this.fxMedia = { feature, plate, cutout, target, ground: groundImage, palette: this.palette, plateFile: (name) => m.plateFile(scene.card, name) };
    // the stage's own pictures decoded before the scene's first frame: their files are loaded (loadOnce), but each of
    // the stage's elements given a new file still loads and decodes it, and a first frame drawn before that painted
    // empty layers over the stage's black (a one-frame dip to black at most scene changes, flash scan 2026-12-19); the
    // footage keeps its poster until its first frame comes
    const decoded = window.battlePace?.decoded ?? ((x) => x.decode());
    const pics = Object.values(this.img).filter((i) => !i.hidden && i.getAttribute('src')).map((i) => decoded(i).catch(() => {}));
    if (pics.length) await cap(Promise.all(pics));
  }
  /** A card's live ground links its program synchronously (about 350 ms): keep each one once linked, hidden while
   *  another card's world shows, instead of disposing it whenever the next scene's card differs. */
  /** A scene with a picture for its world puts the live ground away too: the runtime draws its current shader ground
   *  every frame, hidden or not, and each draw reads the canvas's size, which lays the page out again every frame of
   *  a short scene. The ground's canvas fills the stage, so its size is the stage's own (read once a resize). */
  setGround(ground) {
    const shader = ground?.kind === 'shader';
    if ((shader && this.shaderSource !== ground.source) || (!shader && this.shader)) {
      if (this.shader) { this.shader.canvas.hidden = true; this.grounds.set(this.shaderSource, this.shader); }
      if (LEAN_GROUNDS) for (const [src, sh] of [...this.grounds]) if (!(shader && src === ground.source)) { sh.dispose(); this.grounds.delete(src); }
      const kept = shader ? this.grounds.get(ground.source) ?? null : null;
      this.shader = kept;
      this.shaderSource = kept ? ground.source : '';
    }
    const r = super.setGround(ground);
    const cv = this.shader?.canvas;
    if (cv && !cv.sized) {
      cv.sized = true;
      Object.defineProperty(cv, 'clientWidth', { configurable: true, get: () => this.W });
      Object.defineProperty(cv, 'clientHeight', { configurable: true, get: () => this.H });
    }
    // and it draws only in a frame whose world can be seen: the runtime draws it every frame of its scene, and where a
    // scene holds its world at opacity 0 (an entrance's first part), a software WebGL (SwiftShader: headless, a machine
    // without a GPU) queued each of those draws until the first frame that shows the world, whose readback then ran
    // them all in one task (the rival's Powerlifting ground: 28 draws, one 5-20 s task, past the boot watchdog). The
    // render writes the layer's opacity before it draws, so only frames nobody sees are skipped.
    const sh = this.shader;
    if (sh && !sh.seenOnly) {
      sh.seenOnly = true;
      const draw = sh.draw, layer = this.els.ground;
      sh.draw = (t) => { if (layer.style.opacity !== '0') draw.call(sh, t); };
    }
    return r;
  }
  /** At the board moment the scene marks itself, so what the board now carries (the HP, the number) stands down. */
  play(scene, compiled, hooks = {}) {
    this.unkeep();
    // a still's number (reduced motion) shows the frame after its contact lands, never before it (or at 150 ms if the
    // still has no contact), as a board's still number does (shared/fx.js numeral)
    const still = (compiled?.variant ?? scene.variant) === 'reduced', num = this.number;
    let shown = !still;
    if (num) num.style.visibility = still ? 'hidden' : '';
    // and it goes 80 ms before the still does (once read 640 ms), so the next still's contact never finds it standing
    const t0 = performance.now(), dur = compiled?.duration ?? 0, token = (this.plays = (this.plays ?? 0) + 1);
    let at = 0;
    const reveal = () => { if (shown) return; shown = true; afterFrame(performance.now(), () => { if (num && this.plays === token) { num.style.visibility = ''; at = performance.now(); } }); };
    if (still) {
      setTimeout(reveal, 150);
      if (dur > 0) setTimeout(() => { if (num && at && performance.now() - at >= 640 && this.plays === token) num.style.visibility = 'hidden'; }, Math.max(0, t0 + dur - 80 - performance.now()));
    }
    const played = super.play(scene, compiled, { ...hooks, onCue: (name, t) => { if (name === 'board') this.root.dataset.board = ''; hooks.onCue?.(name, t); if (name === 'impact') reveal(); } });
    // the time the turn waited on the scene's media (`waited`, set by the Director) comes out of the scene's opening
    // hold: every frame of the hold is the one the scene cut to (r3 timeline.ts evaluate), so the scene shows the same
    // frames and only fewer of the held one, and Auto keeps its 1.85 s turn (Kevin, 2026-11-13; the decode's wait read
    // 50-150 ms a scene, test 47 at 1900-2100, engineer judge sitting 5)
    const w = this.waited ?? 0;
    this.waited = 0;
    if (w > 0 && compiled?.hold !== undefined && this.t < compiled.hold) this.t = Math.min(compiled.hold, this.t + w * (compiled.rate ?? 1));
    // the result's reduced still is staged from the board too: it has no cues, so its board moment is its first frame
    if (scene.kind === 'result' && (compiled?.variant ?? scene.variant) === 'reduced') { this.root.dataset.board = ''; hooks.onCue?.('board', 0); }
    if (this.playing) this.onPlaying?.(compiled);
    return played;
  }
  finish() {
    super.finish(); delete this.root.dataset.board; this.unkeep(); this.onPlaying?.(null);
    // the Bayer masks go with the scene: a board ending left its last cells (the world dissolved to none) on the two
    // stage-size boxes until the next scene, two masked full-stage layers through the whole board turn, 42% of a
    // battle; WebKit's GPU process carried them at about 280 MB over the unmasked build on an iPhone 15 Pro (memory
    // check 2026-12-20). Every layer is at opacity 0 here (the kit's finish), so nothing on screen changes.
    for (const el of [this.pics, this.upper, ...Object.values(this.slots ?? {}), ...Object.values(this.els ?? {})]) {
      if (el?.style?.visibility === 'hidden' && (el === this.pics || el === this.upper)) { el.style.removeProperty('visibility'); delete this.cache?.get(el)?.visibility; }
      if (!el?.style || !el.style.maskImage || el.style.maskImage === 'none') continue;
      el.style.setProperty('-webkit-mask-image', 'none'); el.style.setProperty('mask-image', 'none');
      delete this.cache?.get(el)?.mask;
    }
  }
  /** The page's ear on the stage (its Skip key): `onPlaying(compiled)` once a scene holds the stage, `onPlaying(null)`
   *  once it lets go, however it ends (played out, skipped or stopped). */
  onPlaying = null;
  /** Every live ground's WebGL context back: the one on screen and the kept ones (the page leaving). The picture under
   *  it stays. */
  dropGrounds() {
    if (this.shader) { this.shader.dispose(); this.grounds.delete(this.shaderSource); }
    for (const sh of this.grounds.values()) sh.dispose();
    this.grounds.clear();
    this.shader = null;
    this.shaderSource = '';
  }
}

// ============================================================ 1. the Director with the seam's hooks
/** The seam's verbs for a shot: what the board does before the scene and at its impact. */
export function verbsOf(shot) {
  const s = shot.scene;
  if (s.kind === 'attack') { const o = s.outcome; return { pre: 'command', land: o.has('miss') ? 'miss' : o.has('support') ? 'support' : o.has('crit') ? 'crit' : 'hit' }; }
  if (s.kind === 'switch') { const v = shot.post[0]?.reason === 'lead' ? 'entrance' : 'switch'; return { pre: v, land: v }; }
  if (s.kind === 'result') { const v = s.title === 'Draw' ? 'draw' : s.side === 'player' ? 'victory' : 'defeat'; return { pre: v, land: v }; }
  return { pre: s.kind, land: s.kind };
}
const ANCHORED = new Set(['attack', 'switch', 'trait', 'status', 'item', 'guard', 'transform']);
/** Under Auto, the most real ms after a contact before the next shot compiles (a short scene runs 250-300 ms past it). */
const AHEAD_AUTO = 150;

/** A trait the board carries alone (every trait shot is `off`, plan.js) rides the blow beside it (plan 026 fix 2): its
 *  plate is stamped inside that attack's own board beat, so it reads on the board, never under the next scene, and the
 *  turn keeps its length (Auto 1.85 s). The attacker's own traits (before its blow: Two-Page Spread, Fused Rank, Upset;
 *  or its graze's Half) at the board ending; the defender's (Exactly Once, a cap) just after the contact; a turn-end
 *  clear (Fresh Sandbox) with the condition it clears, on the blow that gave it, when nothing with a scene stands
 *  between. A trait with no blow to ride (a turn-end gain) keeps its own shot. The trait shot still delivers its event
 *  (the log and chips) where it always did; only its plate moves (`rode`). */
function rideTraits(shots) {
  const attack = (x) => x?.scene?.kind === 'attack';
  shots.forEach((t, i) => {
    const s = t.scene, e = s?.kind === 'trait' && s.variant === 'off' ? s.post?.[0] : null;
    if (!e) return;
    let host = null, at = 'impact';
    if (/ Cleared$/.test(e.detail ?? '')) {
      for (let k = i - 1; k >= 0 && !host; k--) {
        const x = shots[k];
        if (attack(x) && x.post.some((p) => p.kind === 'status' && p.change === 'applied' && p.fighter === e.fighter)) { host = x; at = 'status'; }
        // (never past a scene, nor past the card acting under the condition: then the clear is news of its own)
        else if ((x.scene && x.scene.kind !== 'trait' && x.scene.variant !== 'off') || [...x.pre, ...x.post].some((p) => (p.kind === 'status' && p.fighter === e.fighter) || (p.kind === 'move' && p.actor === e.fighter))) break;
      }
    } else if (t.post.length) {
      // before the blow: the next shot that is not another of its traits is the attack
      let k = i + 1;
      while (shots[k]?.scene?.kind === 'trait') k++;
      if (attack(shots[k]) && shots[k].scene.side === e.side) { host = shots[k]; at = 'board'; }
    } else {
      // after the blow: its event is already in the attack's post
      let k = i - 1;
      while (shots[k]?.scene?.kind === 'trait') k--;
      if (attack(shots[k]) && shots[k].post.includes(e)) { host = shots[k]; at = shots[k].scene.side === e.side ? 'board' : 'impact'; }
    }
    // (a turn-end gain with no blow to ride, Driving Gain's "Pace +1", Top Teams Advance's "Reach +1", a bench heal:
    // the log alone tells it, in both modes; on the board it was a zero-length beat under the next scene. Kevin,
    // 2026-12-01: "Log only". A clear with nothing to ride is still news of its own and keeps its plate.)
    if (!host) { if (e.act === 3 && !/ Cleared$/.test(e.detail ?? '')) t.logOnly = true; return; }
    t.rode = host;
    (host.plates ??= []).push({ fighter: e.fighter, side: e.side, title: s.title, label: s.label, detail: e.detail ?? '', at });
    if (e.detail === 'Half' && host.post.some((p) => p.kind === 'hit' && p.graze)) host.graze = true;
  });
}
export class Director {
  /** o: { cardOf, titleOf, reduced(), session (a Set kept across battles), seen (this battle's minor beats), plan(shot,
   *  auto), shaderGrounds, hold(shot), hooks: { event(e, shot), box(shot), before(shot), anchors(shot), shot(shot,
   *  phase), after(shot), flush(shot) } }. A phase is plan, start, board, impact or end. */
  constructor(stage, o) { this.stage = stage; this.o = o; this.gen = 0; }
  /** Abandon what is playing: no further shots, no further events delivered. */
  stop() { this.gen++; this.stage.stop(); this.stage.box(null); }
  async play(events, o = {}) {
    const my = this.gen, h = this.o.hooks;
    const shots = (this.o.scenes ?? runtime.scenesFrom)(events, { mode: this.o.sceneMode?.() ?? 'auto', auto: Boolean(o.auto), reduced: this.o.reduced(), cardOf: this.o.cardOf, titleOf: this.o.titleOf, seen: this.o.seen(), session: o.replay ? undefined : this.o.session });
    // the whole batch is planned first, in order, so a blow knows whether a knockout scene follows it
    // (under Auto a form card's attack, the tower's short, plays at its own pace: `ownPace`)
    for (const shot of shots) {
      shot.auto = Boolean(o.auto);
      shot.ownPace = shot.auto && shot.scene?.kind === 'attack' && this.stage.formRef?.(shot.scene, 'subject') !== undefined;
      this.o.plan?.(shot, shot.auto);
    }
    rideTraits(shots);
    shots.forEach((shot, i) => {
      shot.kos = new Map();
      for (const k of shots.slice(i + 1)) if (k.scene?.kind === 'ko') { const f = k.post[0]?.fighter; if (f && !shot.kos.has(f)) shot.kos.set(f, k); }
      /** Whether a knockout scene will tell that this card is out (else the board's number says Out). */
      shot.told = (uid) => { const k = shot.kos.get(uid); return Boolean(k && k.scene.variant !== 'off'); };
    });
    for (const [i, shot] of shots.entries()) {
      if (my !== this.gen) return;
      // (by hand, a trait plate the last blow carried is read before anything of this shot starts: plan 026 fix 3)
      if (shot.scene && h.settle) { await h.settle(shot); if (my !== this.gen) return; }
      for (const e of shot.pre) h.event(e, shot);
      if (!shot.scene) { h.flush(shot); continue; }
      // the next shot with a scene loads its media while this one plays, and is compiled once this one has landed
      const next = shots.slice(i + 1).find((x) => x.scene && x.scene.variant !== 'off');
      this.stage.warm?.(next?.scene);
      this.upcoming = next ?? null;
      // the shot right after this one in the batch, whatever it plays (a board-only or scene-less shot included): only a
      // scene that follows at once may be handed the HUD's scene state (fixes-2 I4)
      this.adjacent = shot.adjacent = shots[i + 1] ?? null;
      await this.present(shot, my);
    }
  }
  /** Compile a coming shot ahead (`sceneOf`, for the band its layout would give it now), in an idle moment. Under Auto
   *  the moment comes within AHEAD_AUTO of the contact, so it falls in this scene's tail and never at the next shot's
   *  start, which the 1.85 s turn would pay for (battle-026 release check D1: a scene's busy frames can leave no idle
   *  time before the next shot begins, which then compiles itself first). A shot that has started compiles itself and
   *  is never compiled again behind it (that late compile ran during its own scene). */
  compileAhead(next) {
    if (!next?.scene || next.ahead !== undefined && next.ahead !== null) return;
    const run = () => {
      if (next.ahead || next.compiled) return;
      const s = next.scene, box = s.variant === 'full' || s.variant === 'short' ? this.o.hooks.box?.(next) ?? null : null;
      next.ahead = { open: box?.open ?? null, compiled: sceneOf({ ...next, box }) };
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: next.auto ? AHEAD_AUTO : 800 }); else setTimeout(run, 0);
  }
  /** One shot: the board's pre-roll and the scene's media together, the scene from the anchors, its impact (the post
   *  events land there and never earlier), the board moment, and the board's settle. */
  async present(shot, my = this.gen) {
    const s = shot.scene, h = this.o.hooks;
    // the Instant speed chosen after the batch was planned: every shot still to play goes to the board (battle.js)
    if (s.variant !== 'off' && this.o.sceneMode?.() === 'off') { s.variant = 'off'; shot.ahead = null; shot.framing = undefined; }
    // a scene that pictures a form plays only with that form's still ready; else the board carries it alone, decided
    // before anything of the shot has started (its pre-roll, its record) so every part tells the same shot (I1)
    if (s.kind === 'attack' && s.variant !== 'off' && this.stage.formReady) {
      let ok = this.stage.formReady(s);
      // while the worker draws the form, the scene compiles in idle time, so the shot's own start does only its own work
      // (a 4x phone spent one 56-67 ms task compiling it as the still arrived; fixes-2 I1)
      if (ok instanceof Promise) { this.compileAhead(shot); ok = await ok; }
      if (my !== this.gen) return;
      if (!ok) { s.variant = 'off'; shot.cut = true; shot.framing = undefined; shot.ahead = null; shot.formCut = true; }
    }
    // a lead's entrance whose pop-up pictures have not loaded plays on the board, as a mid-battle switch does (Kevin,
    // 2026-12-01), decided before anything of the shot has started
    if (s.kind === 'switch' && (s.variant === 'full' || s.variant === 'short') && this.o.boardEntrance?.(shot)) { s.variant = 'off'; shot.ahead = null; shot.framing = undefined; }
    // the layout may stage the scene in a band over its board (the Mat); else it plays over the whole window
    shot.box = s.variant === 'full' || s.variant === 'short' ? h.box?.(shot) ?? null : null;
    this.stage.box(shot.box);
    // compiled ahead while the shot before it settled (`ahead`), when the band it plays in is the one it was compiled for
    const compiled = shot.ahead && shot.ahead.open === (shot.box?.open ?? null) ? shot.ahead.compiled : sceneOf(shot);
    shot.ahead = null;
    shot.compiled = compiled;
    shot.variant = compiled.variant;
    // the board carries every short attack (its board ending) and every cut (a repeat played on the board alone)
    shot.board = s.kind === 'attack' && (compiled.variant === 'short' || Boolean(shot.cut));
    shot.stops = shot.finish && s.kind === 'attack' && !this.o.reduced() && compiled.variant !== 'reduced' ? FINISH_STOP : 0;
    shot.verbs = verbsOf(shot);
    this.stage.shaderGrounds = Boolean(this.o.shaderGrounds) && compiled.variant === 'full';
    h.shot?.(shot, 'plan');
    // the pre-roll and the media together; each one's time is kept on the shot (what a slow start waited for)
    const t0 = performance.now(), took = (k) => () => { shot[k] = Math.round(performance.now() - t0); };
    // (once its pictures are set, the page dresses the scene and readies its cut-in while the pre-roll runs: phase
    // 'prepared', so the scene's first frame does only the scene's own work)
    const pre = Promise.resolve(h.before?.(shot)).then(took('preMs'));
    const media = compiled.variant !== 'off' ? this.stage.prepare(s, compiled).then(took('prepMs')).then(() => { if (my === this.gen) h.shot?.(shot, 'prepared'); }) : null;
    // under Auto a short scene's opening hold (the kit's 250 ms on its first frame, r3 timeline.ts withOpening) takes
    // the pre-roll's place: the scene cuts in once its media is ready and the board's pre-roll (90 ms: the actor tag,
    // the wind-up, the camera) plays on inside the held frame, so the hold costs the turn no time the pre-roll did not
    // (Kevin, 2026-11-13: Auto keeps 1.85 s a turn; the hold stays). By hand, and for a full scene, the pre-roll leads.
    const inHold = shot.auto && compiled.variant === 'short' && (compiled.hold ?? 0) - (compiled.start ?? 0) > 0;
    await (inHold ? media : Promise.all([pre, media]));
    // what the media kept the shot waiting, loads and decode (past the pre-roll it ran beside, when the pre-roll leads):
    // the decode's part alone left a transform's slow load on the turn, test 47 at 1900 in 2 of 4 runs (2026-12-20)
    this.stage.waited = media ? Math.max(0, (shot.prepMs ?? 0) - (inHold ? 0 : (shot.preMs ?? 0))) : 0;
    await this.o.hold?.(shot);
    if (my !== this.gen) return;
    this.stage.anchors = compiled.variant !== 'off' && ANCHORED.has(s.kind) ? (h.anchors?.(shot) ?? { source: null, target: null }) : { source: null, target: null };
    h.shot?.(shot, 'start');
    let landed = false;
    const land = () => {
      if (landed || my !== this.gen) return;
      landed = true;
      for (const e of shot.post) h.event(e, shot);
      h.shot?.(shot, 'impact');
      // the deciding blow's hit-stop: the scene holds on its own stop; the board's reaction holds on its first frame
      if (shot.stops) h.stop?.(shot, shot.stops);
      // the next scene compiles in the first idle time after this contact, never in a scene's opening frames
      this.compileAhead(this.upcoming);
    };
    // under Auto the next scene's pictures and footage load from this scene's held first frame (its cut no longer
    // waits behind a pre-roll: the pre-roll plays inside its hold), so it starts the moment this one ends; the bytes
    // were fetched while the shot before played (`warm`), and nothing in the scene moves while they decode
    if (shot.auto) this.stage.ready?.(this.upcoming?.scene);
    const t1 = performance.now();
    await this.stage.play(s, compiled, { onCue: (name) => { if (name === 'impact') land(); else if (name === 'board' && my === this.gen) h.shot?.(shot, 'board'); } });
    land();
    // a skipped scene's end frame holds for its rest (o.rest), so all that follows keeps its distance from the skip
    { const rest = this.o.rest?.(); if (rest) await rest; }
    if (shot.box) this.stage.box(null);
    if (my !== this.gen) return;
    const t2 = performance.now();
    shot.playMs = Math.round(t2 - t1);
    // (a pre-roll that played inside the hold has long ended; it never outlives its shot)
    if (inHold) await pre;
    await h.after?.(shot);
    shot.afterMs = Math.round(performance.now() - t2);
    h.shot?.(shot, 'end');
  }
}
