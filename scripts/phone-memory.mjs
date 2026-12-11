#!/usr/bin/env node
// Phone memory: patches to round code that keep a phone's tab under its memory limit (docs/performance.md, "Memory").
// sync.mjs applies them after TRANSFORMS, so every sync writes them. When the rounds are not at hand,
//   node scripts/phone-memory.mjs           applies them once to the synced files here and records the new bytes in
//                                           sync.lock.json (only to a file whose bytes are still the lock's)
//                                           A file that already carries the marker is skipped, so a NEW patch for it
//                                           needs the full sync (ROUNDS=<export> pnpm sync), not this command.
//   node scripts/phone-memory.mjs --check   exits 1 when a synced file lacks them
// The same anchored-patch contract as TRANSFORMS: each anchor must occur exactly once.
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

export const PHONE = {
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
  // held or shown. The lens, the pack and the stage make their own surfaces and stay live.
  'public/ex/gallery.js': (t) => patch('gallery.js', t, [
    ["      for (const c of Object.values(cards)) Ground.surface(c.id, c.canvas, c.id, phoneQ.matches ? 'fit' : 1, optsOf(c.id));", `      // ${MARK}: on a touch screen a wall card is its poster, with no surface (scripts/phone-memory.mjs)
      if (!matchMedia('(pointer: coarse)').matches) for (const c of Object.values(cards)) Ground.surface(c.id, c.canvas, c.id, phoneQ.matches ? 'fit' : 1, optsOf(c.id));`],
    // and a card lifted by a touch (the hold that starts a drag) prints live while it is held: one surface at a time,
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
      if (c.drag || Math.abs(c.rise.x) + Math.abs(c.rx.x) + Math.abs(c.ry.x) + Math.abs(c.flip.x) > 0.01) return true;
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
  ]),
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
  // The rituals (r4/ex rituals.js) keep the next pack rastered at all times on a desktop: three full 3D card copies
  // and the packet on the stage at opacity 0.001, and their well cards in the dock. On a touch screen or a
  // small-memory device they are cut when the pack is pressed instead (the press path's own prepare()), as under
  // reduced motion: the first frames of the tear pay for them, and the tab does not hold them.
  'public/ex/rituals.js': (t) => patch('rituals.js', t, [
    ['        if (packOff()) {\n          if (G.premini) G.premini(null);', `        if (packOff() || LEAN) { // ${MARK} (scripts/phone-memory.mjs)\n          if (G.premini) G.premini(null);`],
    ['    const live = () => !!(Ground && Ground.available);', "    const live = () => !!(Ground && Ground.available);\n    const LEAN = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4;"],
    // (the battle's opening cast that the rituals built at idle is gone upstream: the 12-10 wall leaves for the battle at once)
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
    if (text.includes(MARK)) { console.log(`${dest}: has the phone patches`); continue; }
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
