// Which files of dist are pages. Every .html file is a page served at its clean URL, except under /ex/: the rounds ship
// HTML fragments there (the deck's turned face, ex/media/previous-site/card.html), which gallery.js fetches and inserts
// whole, so they have no head, twin or clean URL, and vercel.json serves them as files.
/** @param {string} rel a path under dist, '/'-separated, with or without the leading '/' */
export const isPage = (rel) => rel.endsWith('.html') && !/^\/?ex\//.test(rel);
