// The built site as a graph, checked as a whole (invariants beside verify-build's per-page ones; tested by
// scripts/site-graph.prop.test.mjs, run by verify-build.mjs):
// - every page but a 404 has exactly one canonical, and it names the page itself; a 404 has none;
// - every <img> has an alt (empty for decoration), and no page repeats an id;
// - hreflang is reciprocal: every page an alternate names is a page, and names the same alternates back; a page in
//   English only (the blog) names none;
// - the sitemap lists exactly the pages that are not a 404, each with the language alternates its page names;
// - each language's llms.txt names every page of that language by its Markdown twin.
import fs from 'node:fs';
import path from 'node:path';
import { isPage } from './pages.mjs';
import { englishOnly } from '../../src/i18n/locales.mjs';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** @typedef {{ pages: Map<string, string>, sitemap: string, llms: Map<string, string> }} Site
 * pages: html by dist path ('/index.html', '/es/cards/elo.html'); sitemap: every sitemap-N.xml joined; llms: each
 * llms.txt by its language code ('' for English) */

/** Every way `site` breaks the invariants above. @param {Site} site @param {{ SITE: string, OTHER: readonly string[] }} at */
export function siteProblems(site, { SITE, OTHER }) {
  const out = [];
  const langOf = (page) => OTHER.find((c) => page === `/${c}.html` || page.startsWith(`/${c}/`)) ?? '';
  const is404 = (page) => /(^|\/)404\.html$/.test(page);
  const urlOf = (page) => (page === '/index.html' ? `${SITE}/` : `${SITE}${page.replace(/\.html$/, '')}`);
  const pageOf = (url) => { const p = url.startsWith(SITE) ? url.slice(SITE.length) : null; return p === null ? null : p === '/' || p === '' ? '/index.html' : `${p}.html`; };
  const twinOf = (page) => (page === '/index.html' ? '/index.md' : /^\/[a-z]{2}\.html$/.test(page) ? `${page.replace(/\.html$/, '')}/index.md` : page.replace(/\.html$/, '.md'));
  /** @type {Map<string, Map<string, string>>} */
  const alts = new Map();
  for (const [page, html] of site.pages) {
    const canon = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
    if (is404(page)) { if (canon.length) out.push(`${page}: a 404 with a canonical`); }
    else if (canon.length !== 1) out.push(`${page}: ${canon.length} canonicals`);
    else if (canon[0] !== urlOf(page)) out.push(`${page}: canonical ${canon[0]} is not the page's own address ${urlOf(page)}`);
    for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) out.push(`${page}: an img without alt: ${m[0].slice(0, 80)}`);
    const ids = new Set();
    for (const m of html.matchAll(/\sid="([^"]*)"/g)) { if (ids.has(m[1])) out.push(`${page}: id "${m[1]}" is used twice`); ids.add(m[1]); }
    if (!is404(page)) alts.set(page, new Map([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]])));
  }
  // hreflang: each page an alternate names is a page whose alternates are the same set
  const same = (a, b) => a.size === b.size && [...a].every(([k, v]) => b.get(k) === v);
  for (const [page, mine] of alts) {
    if (englishOnly(page.replace(/\.html$/, ''))) { if (mine.size) out.push(`${page}: names a translation, and it is in English only`); continue; }
    if (![...mine.values()].includes(urlOf(page))) out.push(`${page}: its alternates do not name the page itself`);
    for (const [lang, url] of mine) {
      const other = pageOf(url), theirs = other === null ? undefined : alts.get(other);
      if (!theirs) { out.push(`${page}: hreflang ${lang} names ${url}, which is not a page`); continue; }
      if (!same(mine, theirs)) out.push(`${page}: hreflang ${lang} names ${other}, whose alternates differ (not reciprocal)`);
    }
  }
  // the sitemap: exactly the pages that are not a 404, each with its page's alternates (x-default only on the page:
  // the sitemap integration writes the languages)
  const languages = (m) => new Map([...m].filter(([k]) => k !== 'x-default'));
  const listed = new Map([...site.sitemap.matchAll(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map((m) => [m[1], new Map([...m[2].matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map((x) => [x[1], x[2]]))]));
  for (const page of alts.keys()) {
    const u = urlOf(page), there = listed.get(u);
    if (!there) out.push(`sitemap: does not list ${u}`);
    else if (!same(there, languages(/** @type {Map<string, string>} */ (alts.get(page))))) out.push(`sitemap: ${u} has other alternates than its page`);
  }
  for (const u of listed.keys()) { const p = pageOf(u); if (p === null || !alts.has(p)) out.push(`sitemap: lists ${u}, which is not a page`); }
  // each language's llms.txt names every page of that language by its twin (the full address, or the home's path)
  for (const code of ['', ...OTHER]) {
    const text = site.llms.get(code);
    if (text === undefined) { out.push(`${code ? `/${code}` : ''}/llms.txt: missing`); continue; }
    for (const page of alts.keys()) {
      if (langOf(page) !== code) continue;
      const twin = twinOf(page);
      if (!text.includes(`${SITE}${twin}`) && !new RegExp(`(?<![\\w/.-])${escape(twin)}(?![\\w/])`).test(text)) out.push(`${code ? `/${code}` : ''}/llms.txt: does not name ${twin}`);
    }
  }
  return out;
}

/** The site under a built dist. @param {string} dist @param {readonly string[]} OTHER @returns {Site} */
export function readSite(dist, OTHER) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const files = walk(dist);
  const rel = (f) => '/' + path.relative(dist, f).split(path.sep).join('/');
  const text = (f) => fs.readFileSync(f, 'utf8');
  return {
    pages: new Map(files.filter((f) => isPage(rel(f))).map((f) => [rel(f), text(f)])),
    sitemap: files.filter((f) => /\/sitemap-\d+\.xml$/.test(f)).map(text).join(''),
    llms: new Map(['', ...OTHER].flatMap((c) => { const f = path.join(dist, c, 'llms.txt'); return fs.existsSync(f) ? [[c, text(f)]] : []; })),
  };
}
