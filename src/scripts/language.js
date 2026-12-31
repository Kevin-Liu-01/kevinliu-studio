// Keep real links for no-JS, new tabs and the 404's route back home.
// Load the translation machinery only for a same-page choice.
let pending;
async function choose(link) {
  const lang = link.hreflang;
  pending?.abort();
  const request = pending = new AbortController();
  for (const menu of document.querySelectorAll('#lang-menu:popover-open, #more-sheet:popover-open')) menu.hidePopover();
  if (lang === document.documentElement.lang) return;
  try {
    const { change } = await import('./switch-language.js');
    await change(link.pathname, lang, request.signal);
  } catch (error) {
    if (request.signal.aborted) return;
    // A broken/offline response must never discard a game or an open record.
    console.warn('Language unavailable', error);
    document.querySelector('#lang-menu')?.showPopover();
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest?.('#lang-menu a[hreflang], .langs a[hreflang]');
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey ||
      event.altKey || link.origin !== location.origin || link.target || link.hasAttribute('download')) return;
  if (document.querySelector('meta[name=robots][content*=noindex]') && !document.querySelector('link[rel=canonical]')) return;
  // a page written in English only (the blog) has no other edition to swap in: the link opens the language's home
  if ('english' in document.documentElement.dataset) return;
  event.preventDefault();
  choose(link);
});
addEventListener('pagehide', () => pending?.abort());
