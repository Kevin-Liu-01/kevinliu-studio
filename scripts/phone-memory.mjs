#!/usr/bin/env node
// Phone memory: patches to round code that keep a phone's tab under its memory limit (docs/performance.md, "Memory").
// sync.mjs applies them after TRANSFORMS, so every sync writes them. When the rounds are not at hand,
//   node scripts/phone-memory.mjs           applies them once to the synced files here and records the new bytes in
//                                           sync.lock.json (only to a file whose bytes are still the lock's)
//                                           The wall and its rituals also upgrade earlier versions of the patch.
//   node scripts/phone-memory.mjs --check   exits 1 when a synced file lacks them
// The same anchored-patch contract as TRANSFORMS: each anchor must occur exactly once.
import { viewportGallery, WALL_MARK } from './lib/gallery-memory.mjs';
import { lensCards, lensGallery, printMotion, lensUi, LENS_MARK, MOTION_MARK } from './lib/lens-memory.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function patch(file, text, pairs) {
  for (const [find, replace] of pairs) {
    const n = text.split(find).length - 1;
    if (n !== 1) throw new Error(`${file}: phone-memory anchor found ${n} times, expected once:\n  ${find.slice(0, 120)}`);
    text = text.replace(find, () => replace);
  }
  return text;
}
const MARK = 'kevinliu.studio phone memory';
const LAND_MARK = 'kevinliu.studio solid landing';
const DRAG_MARK = 'kevinliu.studio gallery drag';
const LANGUAGE_MARK = 'kevinliu.studio live language';
const UNDO_MARK = 'kevinliu.studio team undo';
const SWITCH_MARK = 'kevinliu.studio mode sound';

// The header owns the switch across pages. Leave the gallery's renderer
// in charge of committing the mode, without a second, late sampled click.
function modeSound(text) {
  if (!text.includes(UNDO_MARK)) text = teamUndo(text);
  return patch('gallery.js', text, [
    ["cue('ui.mode', b); setMode(b.dataset.modeSet);", `setMode(b.dataset.modeSet); /* ${SWITCH_MARK} */`],
    ["case 'ui.mode': case 'ui.toggle':", "case 'ui.toggle':"],
    ['#sound, [data-mode-set], #play', '#sound, [data-mode-set], [data-mode-go], #play'],
  ]);
}

// Undo used to build the last slot, rebuild the shifted slots, then redraw
// the team again for the rival. Publish just the final order. The cue lets
// the dock measure the old pictures before teamChanged replaces them.
function teamUndo(text) {
  if (!text.includes(LANGUAGE_MARK)) text = galleryLanguage(text);
  return patch('gallery.js', text, [
    ['    S.you.push(id);', `    // ${UNDO_MARK}
    if (at < 0) S.you.push(id);
    else {
      S.you.splice(at, 0, id);
      cue('team.undo', null, { card: id });
    }`],
    [`    teamChanged();
    if (at >= 0 && at < S.you.length - 1) { S.you.splice(S.you.indexOf(id), 1); S.you.splice(at, 0, id); teamChanged(); }`,
    `    // For a full restored team, formRival publishes the change.
    if (at < 0 || !rival || S.you.length !== SIZE) teamChanged();`],
  ]);
}

// Update the gallery's own inert copies too. Reopening a lens or drawing
// a pack must keep the current words, frame and printing on the same card.
function galleryLanguage(text) {
  if (!text.includes(DRAG_MARK)) text = galleryDrag(text);
  return patch('gallery.js', text, [
    ['  const BATTLE = ', '  let BATTLE = '],
    ['  const TITLE0 = document.title;', '  let TITLE0 = document.title;'],
    ['history.pushState({ card: id }, \'\', `/cards/${id}`)', "history.pushState({ card: id }, '', pageOf(id))"],
    ['history.replaceState({ card: id }, \'\', `/cards/${id}`)', "history.replaceState({ card: id }, '', pageOf(id))"],
    ["location.pathname.replace(/\\/cards\\/[^/]+$/, '/')", 'homePath()'],
    ["history.replaceState(null, '', '/' + location.search", "history.replaceState(null, '', homePath() + location.search"],
    ["  addEventListener('popstate', (e) => {\n    retitle();", `  const homePath = () => $('.brand').getAttribute('href');
  addEventListener('popstate', (e) => {
    // Back out of a translated lens to the same wall, including its original query.
    const path = e.state?.card ? pageOf(e.state.card) : homePath();
    if (path !== location.pathname) history.replaceState(e.state, '', path + location.search + location.hash);
    retitle();`],
    ["    return fs ? fs.map((f) => ({ ...f, name: nameOf(id, f.label) || f.name })) : ((NAMES || {})[id] || []).map(([label, name]) => ({ label, name }));",
     `    const local = (name) => globalThis.__klFrames?.[name] || name;
    return fs ? fs.map((f) => ({ ...f, name: local(nameOf(id, f.label) || f.name) })) : ((NAMES || {})[id] || []).map(([label, name]) => ({ label, name: local(name) }));`],
    ["  function writeSheet(id) {\n    sheetMoved =", "  function writeSheet(id, translate) {\n    if (!translate) sheetMoved ="],
    ["    if (recEl.dataset.id === id) return;", "    if (!translate && recEl.dataset.id === id) return;"],
    ["    $('.rhead', sheetHead).replaceWith($('.rhead', frag));", `    const head = $('.rhead', sheetHead), next = $('.rhead', frag);
    if (translate) { translate(head, next); next.remove(); } else head.replaceWith(next);`],
    ['    recEl.replaceChildren(frag);', '    if (translate) translate(recEl, frag); else recEl.replaceChildren(frag);'],
    ['    closeSwap();\n    const at = ORDER.indexOf(id)', '    if (translate) return;\n    closeSwap();\n    const at = ORDER.indexOf(id)'],
    ['  globalThis.Gallery = {', `  globalThis.Gallery = {
    // ${LANGUAGE_MARK}
    relabel(translate) {
      TITLE0 = document.title;
      retitle();
      BATTLE = new URL($('meta[name="battle"]').content, document.baseURI).href;
      for (const [id, el] of Object.entries(prints)) {
        translate(el, cards[id].el);
        delete was[id];
      }
      for (const [buttons, group, label, list] of [
        [frameBtns, frs, swatches.dataset.frameLabel, frameList],
        [artBtns, arts, swatches.dataset.artLabel, id => PR.of(id)]
      ]) {
        group.setAttribute('aria-label', label);
        for (const [id, keys] of Object.entries(buttons)) {
          const items = list(id);
          keys.forEach((key, i) => key.setAttribute('aria-label', key.title = items[i].name));
        }
      }
      sheets.clear();
      if (I.id) {
        const lifted = $('#lifted', insCard);
        if (lifted) {
          translate(lifted, cards[I.id].el);
          lifted.setAttribute('aria-label', labelOf(I.id));
        }
        writeSheet(I.id, translate);
      }
      teamChanged();
    },`],
  ]);
}

// Reuse the existing lifted print, capture and dock drop. The wall owns
// the spatial order and edge scrolling. Don't arm a drag during a pan.
function galleryDrag(text) {
  if (!text.includes(LENS_MARK)) text = lensGallery(text);
  return patch('gallery.js', text, [
    ["  function bindPress(c) {", `  // ${DRAG_MARK}
  document.addEventListener('gallery:order', () => {
    for (const c of Object.values(cards)) c.box = null;
    measuredAt = -1; measureLater();
  });
  function bindPress(c) {`],
    ["      if (e.button !== 0 || G.ritual) return;", "      if (e.button !== 0 || G.ritual || !e.isPrimary) return;"],
    ['    });\n    function startDrag() {', `      if (st.type === 'touch') {
        const press = st;
        setTimeout(() => {
          if (st === press && !st.moved && !G.ritual && !I.id) { startDrag(); write(c); }
        }, 300);
      }
    });
    function startDrag() {`],
    ["      try { c.el.setPointerCapture(st.id); }", `      st.sort = wallEl.startSwap?.(c, st, () => write(c), () => end({ pointerId: st.id }, true));
      try { c.el.setPointerCapture(st.id); }`],
    ['        c.drag.x = dx; c.drag.y = dy;', '        c.drag.x = dx; c.drag.y = dy;\n        st.sort?.move(e);'],
    ['        const into = !cancel && overDock(e.clientX, e.clientY);', `        const into = !cancel && overDock(e.clientX, e.clientY);
        was.sort?.end(e, cancel || into);`],
    ["    c.el.addEventListener('pointercancel', (e) => end(e, true));", `    c.el.addEventListener('pointercancel', (e) => end(e, true));
    c.el.addEventListener('lostpointercapture', (e) => end(e, true));`],
  ]);
}

export const PHONE = {
  // Reuse one suspended context on the wall, card and battle pages. Keep
  // offline rendering and browsers without sink selection on their own path.
  'public/sound/sound.js': (t) => patch('sound.js', t, [
    ['One AudioContext, created on the visitor\'s first gesture', 'One AudioContext, unlocked on the visitor\'s first gesture'],
    ['// nothing created, nothing fetched', '// no audio files before input'],
    ['Creates no context and fetches nothing: the manifest and the kit', 'The suspended output can prepare early. The manifest and kit'],
    ['function makeContext() {', `// ${MARK}: the first default-output constructor can synchronously wait
// hundreds of milliseconds for the audio service. Prepare the same context
// with no device and connect the default asynchronously while suspended.
// Never enumerate devices, request a permission, fetch a cue or start music here.
let connecting = false, triedOutput = false;
function prepareOutput() {
  if (connecting) return true;
  if (triedOutput || S.ctx || S.opts.resumeAtLoad || !hasWindow || !S.enabled || document.hidden) return false;
  if (S.page !== 'gallery' && S.page !== 'battle') return false;
  const C = window.AudioContext;
  if (typeof C?.prototype?.setSinkId !== 'function') return false;
  triedOutput = true;
  connecting = true;
  connectOutput(C).then(() => {
    connecting = false;
    const ids = S.pendingIds; S.pendingIds = [];
    if (!S.gestured || !S.enabled || document.hidden) return;
    unlock();
    // A press during preparation can still use the boot's inline sound.
    for (const q of ids) if (performance.now() - q.t < (q.o.waitMs ?? PENDING_MS)) play(q.id, { ...q.o, _t: q.t });
  });
  return true;
}
async function connectOutput(C) {
  let ctx;
  try {
    ctx = new C({ latencyHint: 'interactive', sampleRate: 48000, sinkId: { type: 'none' } });
    await ctx.suspend();
    if (ctx.sinkId !== '') await ctx.setSinkId('');
  } catch {
    // A blocked or unsupported output selection falls back to makeContext.
    ctx?.close().catch(() => {});
    return;
  }
  S.ctx = ctx;
  build(ctx);
}
function makeContext() {`],
    ['  if (!makeContext()) return;', '  if (prepareOutput() || !makeContext()) return;'],
    ['  if (!S.enabled) return null;\n  if (!S.m) {', `  if (!S.enabled) return null;
  if (connecting && S.gestured) {
    S.pendingIds.push({ id: id0, o, t: performance.now() });
    return null;
  }
  if (!S.m) {`],
    ['  if (!on) {\n    for (const v of S.voices)', '  if (!on) {\n    if (connecting) S.pendingIds = [];\n    for (const v of S.voices)'],
    // A storage event from a different tab cannot start a parked context.
    ["    if (S.ctx && S.ctx.state === 'suspended') S.ctx.resume()", "    if (S.unlocked && S.ctx && S.ctx.state === 'suspended') S.ctx.resume()"],
    ['    S.opts.ready = true;\n    if (S.gestured)', `    S.opts.ready = true;
    // The wall boots at idle, the card on demand and the battle at entry.
    // Gesture listeners stay live while the output connects.
    prepareOutput();
    if (S.gestured)`],
  ]),
  // The card energy (r4/ex ground.js): the rounds carry these patches themselves from cards pin 8c77bd35 (ported
  // 11-08: the 2048 shared canvas, the 1.5 density and the held prints' 0 x 0 canvases on a touch screen), so none here.
  // The wall (r4/ex gallery.js) asks the browser to prerender the whole battle the moment both teams exist
  // (speculationrules, eagerness immediate). On a touch screen or a small-memory device that boots a second heavy
  // page behind the wall before any press, so the rule is left out there; Play still navigates.
  // The wall's cards (r4/ex gallery.js bootGround) each made a live ground surface. In WebKit each such canvas is a
  // compositing layer (ground.js layered), so everything painted above it in the card was composited too: at an iPhone
  // 15 Pro's size the wall held 141 to 202 layers and 425 to 895 MB of layer backing while it scrolled, 17 layers and
  // 39 to 46 MB without them (Inspector LayerTree, 2026-11-30, docs/performance.md); on a phone those are IOSurfaces,
  // and the page was killed. On a touch screen a wall card is its poster: no surface, so no canvas is backed, layered,
  // held or shown. On touch the pack uses the same flat prints as the Mat.
  'public/ex/card.css': lensCards,
  'public/ex/ui.css': lensUi,
  // The desktop print is removed in land(), in the same paint that
  // reveals its portrait. Fading it earlier exposed the empty well.
  'public/ex/rituals.js': (t) => patch('rituals.js', t.includes(MOTION_MARK) ? t : printMotion(t), [
    ["c.el.style.opacity = t < r0 ? '0' : String(1 - win(t, Fj(j) + FLY * 0.6, Fj(j) + FLY));",
      `c.el.style.opacity = t < r0 ? '0' : '1'; // ${LAND_MARK}`],
  ]),
  'public/ex/gallery.js': (t) => modeSound(t.includes(WALL_MARK) ? t : viewportGallery(t.includes(MARK) ? t : patch('gallery.js', t, [
    ["      for (const c of Object.values(cards)) Ground.surface(c.id, c.canvas, c.id, phoneQ.matches ? 'fit' : 1, optsOf(c.id));", `      // ${MARK}: on a touch screen a wall card is its poster, with no surface (scripts/phone-memory.mjs)
      if (!matchMedia('(pointer: coarse)').matches) for (const c of Object.values(cards)) Ground.surface(c.id, c.canvas, c.id, phoneQ.matches ? 'fit' : 1, optsOf(c.id));`],
    // and a card lifted by a touch (a plainly sideways move starts its drag) prints live while it is held: one surface at a time,
    // made at the lift and taken away once the card is home after the drop, its canvases released whole (no size, no
    // layer, its effects' poster back), so a phone's wall holds at most one card's live stack
    ["  const dockEl = $('.dock');\n  function bindPress(c) {", `  const dockEl = $('.dock');
  // ${MARK}: a touch-lifted wall card's live print, a pool of one (scripts/phone-memory.mjs)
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
  function bindPress(c) {`],
    ['    function startDrag() {\n      st.drag = true;', `    function startDrag() {\n      st.drag = true;\n      liftLive(c); // ${MARK}`],
    ["        c.el.classList.remove('lift'); c.pocket.classList.remove('up');\n        rest(c);\n        return;", `        c.el.classList.remove('lift'); c.pocket.classList.remove('up');\n        rest(c);\n        dropLive(c); // ${MARK}\n        return;`],
    ["      if (url && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {", `      // ${MARK}: on a touch screen or a small-memory device the battle is not held prerendered while the wall is browsed;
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
      if (url && !lean && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {`],
  ]))),
  // The wall's face (r4/ex rituals.css) is laid out at zoom 2 and drawn at scale 0.5, so a tilt resamples 2x pictures.
  // Every layer inside it rasters in the face's own coordinates: at DPR 3 four times the screen's pixels (49 MB for one
  // card's glass layer). Only a fine pointer tilts a wall card toward the hand, so only there is the face zoomed; on a
  // touch screen it is its plain size, and the turn's nearest-neighbour sampling (meant for the 2x raster) goes with it.
  'public/ex/rituals.css': (t) => patch('rituals.css', t, [
    ['.wall .card .body > .face { zoom: 2; inset: auto; left: 0; top: 0; width: 100cqw; height: calc(100cqw * 88 / 63); transform: scale(0.5); transform-origin: 0 0; z-index: 1; }', `.wall .card .body > .face { inset: auto; left: 0; top: 0; width: 100cqw; height: calc(100cqw * 88 / 63); z-index: 1; }
/* ${MARK}: the 2x face only for a fine pointer (scripts/phone-memory.mjs) */
@media (pointer: fine) { .wall .card .body > .face { zoom: 2; transform: scale(0.5); transform-origin: 0 0; } }`],
    ['.wall .card.turned .body .pop img, .wall .card.turned .en > canvas.ground, .wall .card.turned .fx > canvas { image-rendering: pixelated; }', '@media (pointer: fine) { .wall .card.turned .body .pop img, .wall .card.turned .en > canvas.ground, .wall .card.turned .fx > canvas { image-rendering: pixelated; } }'],
  ]),
  // The battle's media preload (r4/play vendor/broadcast/kit.js, preload()) warms each move's clips with a detached
  // <video preload="auto"> it never lets go, so every cutscene left decoders and buffers behind until a collection. Once
  // its first frame has loaded (the cache is warm and its size is known) the element drops its source.
  'public/battle/vendor/broadcast/kit.js': (t) => patch('kit.js', t, [
    // (the minified names move with each kit build: the split kit of battle-026's boot cuts names the element `o` and
    // the settle callback `c`; battle pin c5c7a994's named them `i` and `a`, f28393ef's `i` and `s`)
    ['o.addEventListener("loadeddata",c,{once:!0}),o.addEventListener("error",c,{once:!0})', `o.addEventListener("loadeddata",()=>{o.removeAttribute("src"),o.load(),c()},{once:!0}),o.addEventListener("error",c,{once:!0})/* ${MARK} */`],
  ]),
  // Princeton TD's live sprite (round 6, r4/play arena/ptd-figure.js): its worker and 722 KB sprite add about 150 MB to
  // a phone Arena's renderer (624 MB against production's 448 and the 500 MB phone budget, release ship check
  // 2026-11-12). Safari reports no deviceMemory, so the round's own <= 4 GB gate never stops it on an iPhone; a touch
  // screen shows the forms' stills instead, as a small-memory device already does.
  'public/battle/arena/ptd-figure.js': (t) => patch('ptd-figure.js', t, [
    ['  if ((navigator.deviceMemory ?? 8) <= 4) return false;', `  if ((navigator.deviceMemory ?? 8) <= 4 || coarse()) return false; // ${MARK}: a touch screen shows the stills (scripts/phone-memory.mjs)`],
  ]),
  // and the scenes' form stills (r4/play shared/runtime.js drawForm) are drawn in that same worker, which fetches the
  // sprite: on a touch screen they take the boxed still, as a small-memory device already does, so no worker starts
  'public/battle/shared/runtime.js': (t) => patch('runtime.js', t, [
    ["    if (reduce || navigator.connection?.saveData || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4) || qs.get('ptd') === 'still' || qs.get('formdraw') === '0') return Promise.resolve(null);", `    if (reduce || navigator.connection?.saveData || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4) || qs.get('ptd') === 'still' || qs.get('formdraw') === '0' || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) return Promise.resolve(null); // ${MARK}: a touch screen takes the still (scripts/phone-memory.mjs)`],
  ]),
  // The battle's lean grounds (shared/runtime.js) and the paused live prints at the result and under the Log
  // (shared/battle.js) are round 6's own code from battle pin 3bc364c1, so none here (applying them again would
  // declare LEAN_GROUNDS twice).
};

// ---------- applying to the synced files without the rounds ----------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const CHECK = process.argv.includes('--check');
  const sha = (buf) => createHash('sha256').update(buf).digest('hex');
  const LOCK = path.join(REPO, 'sync.lock.json');
  const lock = JSON.parse(fs.readFileSync(LOCK, 'utf8'));
  // Read and patch everything first; write only when every file's patches applied. A patch that throws (its anchor
  // moved) leaves every file and the lock as they were.
  const todo = [];
  let missing = 0;
  for (const [dest, fn] of Object.entries(PHONE)) {
    const abs = path.join(REPO, dest);
    const text = fs.readFileSync(abs, 'utf8');
    const applied = dest === 'public/ex/rituals.js' ? LAND_MARK :
      dest === 'public/ex/gallery.js' ? SWITCH_MARK :
      ['public/ex/card.css', 'public/ex/ui.css'].includes(dest) ? LENS_MARK : MARK;
    if (text.includes(applied)) { console.log(`${dest}: has the phone patches`); continue; }
    if (CHECK) { console.log(`${dest}: missing the phone patches`); missing++; continue; }
    const stage = Object.values(lock.stages).find((s) => s.list[dest]);
    const rec = stage && stage.list[dest];
    if (!rec || rec.sha256 !== sha(Buffer.from(text))) throw new Error(`${dest}: not the bytes sync.lock.json records; run pnpm sync instead`);
    todo.push({ dest, abs, stage, rec, out: Buffer.from(fn(text)) });
  }
  // each file, then the lock, by a temp file and a rename: a stop halfway never leaves a half-written file
  const put = (file, data) => { fs.writeFileSync(`${file}.tmp`, data); fs.renameSync(`${file}.tmp`, file); };
  for (const { dest, abs, stage, rec, out } of todo) {
    put(abs, out);
    stage.bytes += out.length - rec.bytes;
    Object.assign(rec, { sha256: sha(out), bytes: out.length });
    console.log(`${dest}: patched (${rec.bytes} bytes)`);
  }
  if (todo.length) put(LOCK, JSON.stringify(lock, null, 1) + '\n');
  process.exit(missing ? 1 : 0);
}
