// A bare address in text as a link: the one rule for the Machine view (machine.ts mdHtml) and the battle page's rules
// (BattlePage.astro). It reads HTML-escaped text and returns it with each http(s) address wrapped in an anchor.
// An address is ASCII (letters, digits and URL punctuation, `&amp;` for an escaped &) and ends on a letter, digit or
// slash, so a sentence's full stop or comma, a closing bracket, an escaped quote or angle bracket, and CJK text that
// runs on with no space (3a607bf) are not part of it. It starts after anything but a word character, a slash, a quote
// or `>`, so an address already inside an anchor's href or text is left alone (scripts/linkify.test.mjs).

const ADDRESS = /(^|[^\w"/>])(https?:\/\/(?:[\w\-.~:/?#@!$'*+,;=%]|&amp;)*[\w/])/g;

/** @param {string} html escaped text @param {string} [attrs] more attributes for each anchor, as ` rel="noopener"` */
export function linkify(html, attrs = '') {
  return html.replace(ADDRESS, (_, before, u) => `${before}<a href="${u}"${attrs}>${u}</a>`);
}
