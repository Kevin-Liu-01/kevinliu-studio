// The site owns the inspector shell. Keep the round's card state, history,
// input, sound and record generation, but retire the second gesture loop
// and full-screen WebGL render. Support locked upgrades as well as fresh syncs.
export const LENS_MARK = 'kevinliu.studio phone memory: card inspector';
export const MOTION_MARK = 'kevinliu.studio phone memory: flat print';

// Upgrade already-synced inspectors as well as fresh rounds. The whole
// print still tilts and catches the light, including its foil and rim.
export function printMotion(text) {
  if (!text.includes(LENS_MARK)) text = lensRituals(text);
  text = replaceOnce(text, "art: $('.art', el), obj: !!$('.art.obj', el), ", '', '');
  text = replaceOnce(text, "        // the subject's additive glow", '        // the rim\'s specular', '');
  text = replaceOnce(text, '      // parallax (EX.md 13)', '      if (p.glare) {', '      // ' + MOTION_MARK + '\n');
  text = replaceOnce(text, '      K.tail(insCard, from, { to: I.at });', '',
    '      if (fine.matches) K.tail(insCard, from, { to: I.at });');
  // The first 800ms of a fresh page and the press after Escape are
  // both real deals. Suppress only a click that just skipped a deal.
  text = replaceOnce(text, 'if (performance.now() - swallow < 800)', '',
    'if (swallow >= 0 && performance.now() - swallow < 800)');
  text = replaceOnce(text, "if (e.type !== 'wheel' && e.target && e.target.closest && packEl.contains(e.target))", '',
    "if ((e.type === 'pointerdown' || e.key === 'Enter' || e.key === ' ') && packEl.contains(e.target))");
  return replaceOnce(text, '      stage.classList.remove(\'on\');\n      const els = ids.map', '', `      stage.classList.remove('on');
      if (stage.openTouchPack && matchMedia('(pointer: coarse)').matches) {
        return stage.openTouchPack({ ids, top, packet: P, at, wells, wellTo, rivals, dim, timeline, tearTo,
          finish() { dropGhost(P); closeReveal(S); },
        });
      }
      const els = ids.map`);
}

function replaceOnce(text, start, end, replacement) {
  const a = text.indexOf(start);
  const b = end ? text.indexOf(end, a + start.length) : a + start.length;
  if (a < 0 || text.lastIndexOf(start) !== a || b < a || (end && text.lastIndexOf(end) !== b))
    throw new Error('Card inspector anchor changed: ' + start);
  return text.slice(0, a) + replacement + text.slice(b);
}

// Keep the shared record, action and thumbnail styles used on card pages.
// Replace both desktop and phone rules for the former inspector in one pass.
export function lensUi(text) {
  const cut = (a, b, next = '') => {
    text = replaceOnce(text, a, b, next);
  };
  cut('/* ---------- the lens:', '.inspect:focus', '/* ' + LENS_MARK + ' */\n');
  cut('.ins-card { position: absolute;', '.ins-card > .card {');
  cut('/* the step keys stand at', "/* an icon key's ::after");
  cut('/* where the lens card stands', '.rhead { display: flex;');
  cut('.sheet-body { flex: 1 1 auto;', '/* the keys in two rows');
  // The standalone round toggles a separate main.machine. The site has one
  // accessible tree in both modes and owns its presentation in machine.css.
  cut("/* the lens's art printings", '/* ---------- forced colours:');
  return text;
}

// No site card requests the rounds' optional back="info". The inspector
// presents this record in HTML beside the live print. Keep actual card backs.
export function lensCards(text) {
  return replaceOnce(text, '/* The info back is a collectible', '.card.flipped .body {', '/* ' + LENS_MARK + ' */\n');
}

export function lensGallery(text) {
  const edit = (start, end, replacement = '') => {
    text = replaceOnce(text, start, end, replacement);
  };
  // Home provides sizes="auto, …" for lazy posters. Replacing it on first
  // layout makes WebKit reconsider every source when returning to the wall.
  // Keep observing the live print and the eager rows at their actual size.
  edit(
    "      for (const img of n.querySelectorAll('.pop > img[srcset], .en > img.poster[srcset], .fx > img[srcset]')) ro.observe(img.parentElement);",
    '',
    `      for (const img of n.querySelectorAll('.pop > img[srcset], .en > img.poster[srcset], .fx > img[srcset]')) {
        if (img.matches('.wall .poster[loading="lazy"][sizes^="auto,"]')) continue;
        ro.observe(img.parentElement);
      }`,
  );
  edit(
    "swapEl = $('.swapin', ins), sheetEl = $('.sheet', ins);",
    '',
    "swapEl = $('.swapin', ins), swatches = $('.swatches', ins);",
  );
  edit(
    "    // the narrow lens's sheet rises",
    '  }\n  function closeSwap()',
    `    if (raise) requestAnimationFrame(() => {
      if (!swapEl.hidden && I.id === id) swapEl.scrollIntoView({ block: 'nearest', behavior: RM() ? 'instant' : 'smooth' });
    });
`,
  );
  edit("  const printsEl = document.createElement('div');", '  function writeSheet(id)');
  edit(
    "    const pin = $('.pin', frag)",
    '    recEl.replaceChildren(frag);',
    `    for (const [selector, label] of [['.figs', recEl.dataset.numbers], ['.moves', recEl.dataset.moves]]) {
      const section = $(selector, frag);
      if (!section || !label) continue;
      const heading = document.createElement('h3');
      heading.textContent = label;
      section.before(heading);
    }
`,
  );
  edit('  // Without a GPU the room is the card', '  // Art printings');
  // A phone can tilt the layered print directly over its static poster.
  // Avoid opening another GPU surface and decoding the full set of alternate
  // cutouts on a tap. The active art still uses its full-resolution picture.
  edit('    if (P && P.length > 1) M.idle(() => {', '', '    if (fine.matches && P && P.length > 1) M.idle(() => {');
  edit(
    "    if (Ground.available) { const s = Ground.surface('lens'",
    '',
    "    if (Ground.available && (fine.matches || params.has('og'))) { const s = Ground.surface('lens'",
  );
  edit(
    "        if (cv) { const s = Ground.surface('lens'",
    '',
    "        if (cv && (fine.matches || params.has('og'))) { const s = Ground.surface('lens'",
  );
  edit('    const was = recEl.dataset.id ?', '', '    const was = fine.matches && recEl.dataset.id ?');
  edit('    placeRoom(id);\n', '');
  edit('I.at = rectOf(insCard); placeRoom(I.id); landInspect();', '', 'I.at = rectOf(insCard); landInspect();');
  edit(
    "  arts.setAttribute('aria-label', 'Art');",
    '',
    "  arts.setAttribute('aria-label', swatches.dataset.artLabel);",
  );
  edit(
    "  frs.setAttribute('aria-label', 'Frame');",
    '',
    "  frs.setAttribute('aria-label', swatches.dataset.frameLabel);",
  );
  edit('  // under the lens card, as the card page', '  const artNow =', '  swatches.append(arts);\n');
  edit('  printsEl.append(frs);', '', '  swatches.append(frs);');
  edit(
    "      const f = $$('#lifted, .lart button,",
    '      const i = f.indexOf(document.activeElement);',
    `      const f = $$('#lifted, button:not([disabled]), a[href], summary', ins).filter(n => n.offsetParent);
`,
  );
  edit(
    "  ins.addEventListener('click', (e) => { if (e.target === ins || e.target === insCard || e.target === room)",
    '',
    "  ins.addEventListener('click', (e) => { if (e.target === ins || e.target === insCard || e.target === room || e.target.matches('.lens-layout,.stand,.lens-bar'))",
  );
  edit(
    "  // ---------- the narrow lens's bottom sheet",
    '  // ---------- global keys:',
    `  // ${LENS_MARK}: native scrolling on small screens, permanent controls.
  const finishes = $('.finishes', ins);
  const tabs = $$('[data-show]', finishes);
  const stand = $('.stand', ins);
  let standMoved = false;
  stand.addEventListener('scroll', () => { standMoved = stand.scrollTop !== 0; lensBox = null; }, { passive: true });
  function choose(kind) {
    finishes.dataset.picker = kind;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.show === kind));
    const row = kind === 'frame' ? frs : arts;
    const selected = $('[aria-pressed=true]', row);
    if (selected) requestAnimationFrame(() => {
      if (I.id && selected.isConnected && row.clientWidth)
        row.scrollLeft = selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2;
    });
  }
  for (const tab of tabs) tab.addEventListener('click', () => choose(tab.dataset.show));
  document.addEventListener('gallery:lens', ({ detail }) => {
    lensMoved = top0(ins, lensMoved);
    standMoved = top0(stand, standMoved);
    if (!detail.open) return;
    choose(arts.hidden ? 'frame' : 'art');
  });

`,
  );
  return text;
}

export function lensRituals(text) {
  const edit = (start, end, replacement = '') => {
    text = replaceOnce(text, start, end, replacement);
  };
  edit('    // the lens card at rest and its world poured', "    // the screen's edge", '    // ' + LENS_MARK + '\n');
  edit(
    '    function land(grow) {',
    '    // open: the card is committed',
    `    function land() {
      if (I.print?.band) I.print.band.style.opacity = '';
    }
`,
  );
  edit('      if (growing) { growing(); growing = null; }\n', '');
  edit(
    '    // open: the card is committed',
    '    function open(id,',
    '    // Commit on press, then animate the print from its pocket.\n',
  );
  edit('      // the world pours (and grows', '      K.tail(insCard,', '      settle();\n');
  edit(
    '      // the art row under the card',
    '    function step(id)',
    `    }
    // Only the title moves on touch. Moving a layered print while the new
    // frame is decoding would re-rasterize its masks on WebKit.
`,
  );
  edit(
    '      unpour(/^inspect-/);\n      G.stepped(id);',
    '    // close: the lens goes',
    `      G.stepped(id);
      settle();
      if (dir && fine.matches) K.fade(insCard, [{ transform: 'translateX(' + dir * 16 + 'px)' }, { transform: 'none' }], { token: 'in' });
      K.fade($('.sheet-head', ins), [{ opacity: 0.6, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { token: 'in' });
    }
    function settle() {
      const key = I.key;
      I.settled = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!I.id || I.key !== key) return;
        land();
        I.settled = true;
        G.inert(true);
      }));
    }
`,
  );
  edit("      unpour(/^inspect-/);\n      Ground.remove('lens');\n", '', "      Ground.remove('lens');\n");
  edit('      K.fade(sheetEl,', '', "      K.fade(fine.matches ? sheetEl : $('.sheet-head', ins),");
  edit(
    '    // The lens is printed once at idle',
    '    return { printOf, measure, size, write, aim, rest, openPack,',
    '',
  );
  return text;
}
