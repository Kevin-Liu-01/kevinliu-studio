// The lean-device test, as the JavaScript a page runs: a touch screen, or a device that reports 4 GB of memory or less.
// The wall prints its framed cards plain there, and no page prerenders another page there (Safari keeps several pages
// of a tab in one process, and a prerendered wall or battle holds hundreds of MB; docs/performance.md, Memory). The
// rounds' own copies (ground.js, the battle's runtime, the sync's PHONE patches) move to one shared definition with
// docs/adr/0002-rounds-as-a-pinned-package.md.
export const LEAN = 'matchMedia("(pointer: coarse)").matches||navigator.deviceMemory<=4';

// On a device that is not lean, a link to one of the next pages (the header's links, a card page's pager:
// data-prefetch-later) is prerendered once the pointer rests on it (moderate: 200 ms of hover) or presses it, so the click
// lands on a page already drawn (Kevin, 12-10: every operation 100x faster; a press alone left a click about 100 ms of
// head start, and most of a page change). Chromium only; the prefetch at idle (Header.astro) still serves every other
// browser. A page prerendered on hover reads the visitor's saved choices (Human or Machine, Pause, sound) at its
// activation again (Base.astro BOOT, Header.astro KEYS_AT_PARSE, Card.astro CARD_SOUND), so a choice made between the
// hover and the click lands. The wall (the brand) is still prerendered only from the press: its gallery.js saves the
// mode it booted with (review of 2026-11-28), and from the press to the click no choice can change.
export const PRERENDER_NEXT = `if(!(${LEAN})&&HTMLScriptElement.supports&&HTMLScriptElement.supports("speculationrules")){var s=document.createElement("script");s.type="speculationrules";s.textContent=JSON.stringify({prerender:[{source:"document",where:{selector_matches:"a[data-prefetch-later]:not([aria-current]):not(.brand)"},eagerness:"moderate"},{source:"document",where:{selector_matches:"a.brand[data-prefetch-later]"},eagerness:"conservative"}]});document.head.append(s)}`;
