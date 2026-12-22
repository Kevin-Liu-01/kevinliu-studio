// The incremental wall patch runs after the original phone patches, both on
// a fresh sync and on a locked checkout without the design rounds.
export const WALL_MARK = 'kevinliu.studio viewport gallery';

export function viewportGallery(text) {
  // Each span ends at the next declaration. Refuse ambiguous or moved sections.
  function change(start, end, replacement) {
    const a = text.indexOf(start);
    const b = end ? text.indexOf(end, a + start.length) : a + start.length;
    if (a < 0 || text.lastIndexOf(start) !== a || b < a || (end && text.lastIndexOf(end) !== b))
      throw new Error('gallery.js: check viewport anchors at ' + start);
    text = text.slice(0, a) + replacement + text.slice(b);
  }

  // Never wake every idle job on a scroll. Only the focused/hovered card
  // and the inspected card's two neighbors can request a larger cut.
  change('  let lensNear = new Set(), warmQ', '  function warmLens(id)', `  // ${WALL_MARK}
  let lensNear = new Set();
  const warmQ = new Set();
  let warming = false;
  function warmNext() {
    warming = false;
    if (!lensAt || document.hidden || !warmQ.size) return;
    const id = warmQ.values().next().value;
    warmQ.delete(id);
    if (near.has(id) || lensNear.has(id)) {
      warmRim(id);
      warmCut(prints[id], id);
      sheetOf(id);
    }
    scheduleWarm();
  }
  function scheduleWarm() {
    if (warming || !warmQ.size || !lensAt) return;
    warming = true;
    M.idle(warmNext);
  }
  function warmSoon(id) {
    warmQ.add(id);
    scheduleWarm();
  }
  document.addEventListener('visibilitychange', scheduleWarm);
`);
  change('if (e.isIntersecting) { if (!near.has(id)) { near.add(id); warmSoon(id); } }', '', 'if (e.isIntersecting) near.add(id);');
  change('    if (!warming && warmQ.length && lensAt) { warming = true; M.idle(warmNext); }', '', '    scheduleWarm();');

  // Measuring a descendant of a skipped pocket forces a full layout. Read
  // only nearby cards and fall back to the requested card on a keyboard jump.
  change('    for (const c of Object.values(cards)) {\n      const r = rectOf(c.pocket)', '', `    for (const c of Object.values(cards)) {
      if (!near.has(c.id)) { c.at = c.home = null; continue; }
      const r = rectOf(c.pocket)`);
  change('  const measureLater = () => M.idle(measure);', '', `  let measuring = false;
  const measureLater = () => {
    if (measuring) return;
    measuring = true;
    M.idle(() => { measuring = false; measure(); });
  };`);
  change('  // The first input pays a wait once.', '  // press, click and drag.', '');
  change("    c.el.addEventListener('touchmove', (e) => { if (st && st.drag) e.preventDefault(); }, { passive: false });", '',
    "    // card.css delegates pan-y to the browser. Pointer capture handles horizontal drags.");

  // One live wall print across mouse and touch. A switch of ownership
  // retires the previous canvas synchronously, even during its spring.
  change('      // kevinliu.studio phone memory: on a touch screen a wall card is its poster', '      const tick = (dt) => Ground.frame(dt);',
    '      // Resting cards always use their posters.\n');
  change("    if (!matchMedia('(pointer: coarse)').matches || !Ground.available || liveId === c.id) return;", '',
    "    if (!Ground.available || liveId === c.id || Ground.paused || RM()) return;");
  change("    el.addEventListener('focus', () => warmRim(c.id));", '',"    el.addEventListener('focus', () => warmSoon(c.id));");
  change("      if (e.pointerType === 'mouse') warmRim(c.id);", '',"      if (e.pointerType === 'mouse') warmSoon(c.id);");
  change('      c.to.rise = 4; write(c);', '', '      liftLive(c);\n      c.to.rise = 4; write(c);');
  change("      el.classList.remove('lift'); c.pocket.classList.remove('up');\n      rest(c);", '',
    "      el.classList.remove('lift'); c.pocket.classList.remove('up');\n      rest(c); dropLive(c);");
  change('  function dropLive(c) {', '', `  addEventListener('pagehide', freeLive);
  document.addEventListener('visibilitychange', () => { if (document.hidden) freeLive(); });
  function dropLive(c) {`);
  change('      if (liveId !== c.id) return false;', '', "      if (liveId !== c.id || c.el.classList.contains('lift')) return false;");
  change('  function fill(id, { hi = true } = {}) {', '', '  function fill(id, { hi = true } = {}) {\n    freeLive();');

  // Limit parsed records to the current card, its neighbors and a return
  // visit. Keep the invalidation hook used by the translation and star shims.
  change("  // Each card's record, typeset", "  // A card's record, written into the lens", `  const sheets = new Map();
  globalThis.__sheetDrop = (id) => {
    if (id) sheets.delete(id); else sheets.clear();
    if (I.id && (!id || id === I.id) && recEl.dataset.id === I.id) {
      recEl.dataset.id = '';
      writeSheet(I.id);
    }
  };
  function sheetOf(id) {
    let sheet = sheets.get(id);
    if (sheet) sheets.delete(id);
    else {
      sheet = document.createElement('template');
      sheet.innerHTML = MARKUP.sheet(F[id], MEDIA, { stills: inBattle(id) });
    }
    sheets.set(id, sheet);
    if (sheets.size > 4) sheets.delete(sheets.keys().next().value);
    return sheet;
  }
`);

  // Prerendering a battle as soon as both teams exist starts a second
  // renderer behind every visit. Wait for an actual Play interaction.
  change('      // kevinliu.studio phone memory: on a touch screen or a small-memory device', '  wells.you.forEach((w, i) => w.addEventListener', `      if (url && !playEl.dataset.pr && HTMLScriptElement.supports?.('speculationrules')) {
        playEl.dataset.pr = '1';
        const prepare = () => {
          if (!prerendered || playEl.dataset.state !== 'go' || $('#prerender') || navigator.connection?.saveData) return;
          const s = document.createElement('script');
          s.type = 'speculationrules'; s.id = 'prerender';
          s.textContent = JSON.stringify({ prerender: [{ source: 'list', urls: [prerendered], eagerness: 'immediate' }] });
          document.head.append(s);
        };
        playEl.addEventListener('pointerdown', prepare);
        playEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') prepare(); });
        playEl.addEventListener('focus', () => { if (playEl.matches(':focus-visible')) prepare(); });
      }
    }
  }
`);
  // Sampling scrollY while the wall is dirty can force an entire layout.
  // Only the next request for a card position needs a fresh offset.
  change('  // the page\'s scroll as its scroll events leave it', '  const cardRect =', `  let sy = 0, moved = true;
  addEventListener('scroll', () => { moved = true; }, { passive: true });
  function pageTop() {
    if (moved) { sy = scrollY; moved = false; }
    return sy;
  }
`);
  change('c.at.y - sy,', '', 'c.at.y - pageTop(),');
  change('      c.sy = sy;', '', '      c.sy = pageTop();');
  change('c.box = rectOf(c.pocket); c.sy = sy;', '', 'c.box = rectOf(c.pocket); c.sy = pageTop();');
  change('r.y - (sy - c.sy)', '', 'r.y - (pageTop() - c.sy)');
  return text;
}
