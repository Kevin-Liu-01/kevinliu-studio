// The site-graph checks (scripts/lib/site-graph.mjs; the SEO and static accessibility invariants verify-build runs over
// dist): a generated consistent site, of any pages in any languages, passes; and any one generated break (a missing,
// doubled or foreign canonical, an img without alt, a repeated id, a one-way or dangling hreflang, a sitemap that drops,
// adds or misstates a page, an llms.txt that leaves a page out, a 404 with a canonical) is reported. Each property has
// a mutation control that must fail.
import test from 'node:test';
import path from 'node:path';
import { siteProblems } from './lib/site-graph.mjs';
import { property, int, bool, pick, array, record } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

const SITE = 'https://site.test';
const ROUTES = ['/about', '/cards', '/cards/a', '/cards/b-c', '/battle', '/battle/classic'];
const LANGS = ['es', 'ja', 'pt', 'zh'];
const hreflang = (code) => ({ '': 'en', pt: 'pt-BR', zh: 'zh-Hans' })[code] ?? code;

/** a consistent site: the home and some routes in English and some languages, a 404 per language */
const shape = record({ routes: array(pick(ROUTES), { max: 6 }), langs: array(pick(LANGS), { max: 3 }), imgs: int(0, 3), ids: int(0, 3) });
function build({ routes, langs, imgs, ids }) {
  const other = [...new Set(langs)], codes = ['', ...other], rs = ['/', ...new Set(routes)];
  const lp = (c, r) => (c ? (r === '/' ? `/${c}` : `/${c}${r}`) : r);
  const pageOf = (c, r) => (lp(c, r) === '/' ? '/index.html' : `${lp(c, r)}.html`);
  const urlOf = (c, r) => (lp(c, r) === '/' ? `${SITE}/` : `${SITE}${lp(c, r)}`);
  const twinOf = (c, r) => (r === '/' ? `${c ? `/${c}` : ''}/index.md` : `${lp(c, r)}.md`);
  const pages = new Map(), entries = [], llms = new Map();
  const alts = (r) => codes.map((c) => `<link rel="alternate" hreflang="${hreflang(c)}" href="${urlOf(c, r)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${urlOf('', r)}">`;
  const body = Array.from({ length: imgs }, (_, i) => `<img src="p${i}.webp" alt="${i ? 'picture' : ''}">`).join('') + Array.from({ length: ids }, (_, i) => `<div id="d${i}"></div>`).join('');
  for (const c of codes) {
    for (const r of rs) {
      pages.set(pageOf(c, r), `<html lang="${hreflang(c)}"><head><link rel="canonical" href="${urlOf(c, r)}">${alts(r)}</head><body><h1>x</h1>${body}</body></html>`);
      entries.push(`<url><loc>${urlOf(c, r)}</loc><lastmod>2026-12-03</lastmod>${codes.map((k) => `<xhtml:link rel="alternate" hreflang="${hreflang(k)}" href="${urlOf(k, r)}"/>`).join('')}</url>`);
    }
    pages.set(`${c ? `/${c}` : ''}/404.html`, `<html lang="${hreflang(c)}"><head><meta name="robots" content="noindex"></head><body><h1>404</h1>${body}</body></html>`);
    llms.set(c, `# Site\n\n> A site.\n\nThe home page's twin is ${twinOf(c, '/')}.\n\n## Pages\n\n${rs.filter((r) => r !== '/').map((r) => `- [${r}](${SITE}${twinOf(c, r)})`).join('\n')}\n`);
  }
  return { site: { pages, sitemap: `<urlset>${entries.join('')}</urlset>`, llms }, other, codes, rs, urlOf, pageOf };
}
const consistent = (problemsF) => (s) => {
  const { site, other } = build(s);
  const out = problemsF(site, { SITE, OTHER: other });
  if (out.length) throw new Error(out.slice(0, 3).join('; '));
  return true;
};
property('a consistent generated site has no problem', shape, consistent(siteProblems));

// one break, at a page, language and position the generator picks
const KINDS = ['no canonical', 'two canonicals', 'foreign canonical', 'img without alt', 'repeated id', 'one-way hreflang', 'dangling hreflang',
  'sitemap drops a page', 'sitemap adds a page', 'sitemap alternates', 'llms leaves a page out', '404 with a canonical'];
const breakCase = record({ s: shape, kind: pick(KINDS), k: int(0, 1000), j: int(0, 1000), flag: bool() });
const replaceOnce = (t, from, to) => { if (!t.includes(from)) throw new Error(`generator: ${JSON.stringify(from)} not in ${t.slice(0, 120)}`); return t.replace(from, to); };
function broken({ s, kind, k, j }) {
  // two routes and an image or id when the break needs them
  const b = build({ ...s, routes: [...s.routes, '/cards/a'], imgs: Math.max(1, s.imgs), ids: Math.max(1, s.ids) });
  const { site, codes, rs, urlOf, pageOf } = b;
  const c = codes[k % codes.length], r = rs[j % rs.length], page = pageOf(c, r), html = site.pages.get(page);
  const r2 = rs.find((x) => x !== r) ?? '/cards/a';
  const set = (p, t) => site.pages.set(p, t);
  if (kind === 'no canonical') set(page, html.replace(/<link rel="canonical"[^>]*>/, ''));
  else if (kind === 'two canonicals') set(page, replaceOnce(html, '</head>', `<link rel="canonical" href="${urlOf(c, r)}"></head>`));
  else if (kind === 'foreign canonical') set(page, replaceOnce(html, `rel="canonical" href="${urlOf(c, r)}"`, `rel="canonical" href="${urlOf(c, r2)}"`));
  else if (kind === 'img without alt') set(page, replaceOnce(html, '<img src="p0.webp" alt="">', '<img src="p0.webp">'));
  else if (kind === 'repeated id') set(page, replaceOnce(html, '</body>', '<span id="d0"></span></body>'));
  else if (kind === 'one-way hreflang') {
    // one alternate points at another page of that language, in the page and in its sitemap entry alike
    const l = codes[(k + 1) % codes.length], from = `hreflang="${hreflang(l)}" href="${urlOf(l, r)}"`, to = `hreflang="${hreflang(l)}" href="${urlOf(l, r2)}"`;
    set(page, replaceOnce(html, from, to));
    site.sitemap = site.sitemap.replace(new RegExp(`(<url><loc>${urlOf(c, r).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}</loc>.*?)${from.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`), `$1${to}`);
    if (l === c) return null; // a page's own entry: the self-address check owns that case
  } else if (kind === 'dangling hreflang') set(page, replaceOnce(html, '</head>', `<link rel="alternate" hreflang="fr" href="${SITE}/fr${r === '/' ? '' : r}"></head>`));
  else if (kind === 'sitemap drops a page') {
    const entry = new RegExp(`<url><loc>${urlOf(c, r).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}</loc>.*?</url>`);
    if (!entry.test(site.sitemap)) throw new Error('generator: no sitemap entry to drop');
    site.sitemap = site.sitemap.replace(entry, '');
  }
  else if (kind === 'sitemap adds a page') site.sitemap = replaceOnce(site.sitemap, '</urlset>', `<url><loc>${SITE}/gone</loc></url></urlset>`);
  else if (kind === 'sitemap alternates') site.sitemap = replaceOnce(site.sitemap, `<xhtml:link rel="alternate" hreflang="${hreflang(c)}" href="${urlOf(c, r)}"/>`, '');
  else if (kind === 'llms leaves a page out') {
    const twin = r === '/' ? `${c ? `/${c}` : ''}/index.md` : `${c ? `/${c}` : ''}${r}.md`;
    site.llms.set(c, (site.llms.get(c) ?? '').replaceAll(r === '/' ? twin : `${SITE}${twin}`, r === '/' ? '/home.md' : `${SITE}/elsewhere.md`));
  } else set(`${c ? `/${c}` : ''}/404.html`, replaceOnce(site.pages.get(`${c ? `/${c}` : ''}/404.html`), '</head>', `<link rel="canonical" href="${urlOf(c, '/')}"></head>`));
  return { site, other: b.other };
}
const reported = (problemsF) => (c) => {
  const b = broken(c);
  if (!b) return true;
  if (!problemsF(b.site, { SITE, OTHER: b.other }).length) throw new Error(`${c.kind}: no problem reported`);
  return true;
};
property('every generated break of a site is reported', breakCase, reported(siteProblems));

test('mutation controls: every site-graph property fails on its planted change', async () => {
  const GRAPH = path.join(import.meta.dirname, 'lib/site-graph.mjs');
  // hreflang read one way only
  const oneWay = await mutant(GRAPH, ['if (!same(mine, theirs)) out.push', 'if (false) out.push']);
  refuted('every generated break of a site is reported (control: hreflang one way)', breakCase, reported(oneWay.siteProblems), { runs: 1000 });
  // llms.txt not read
  const noLlms = await mutant(GRAPH, ['for (const code of [\'\', ...OTHER]) {', 'for (const code of []) {']);
  refuted('every generated break of a site is reported (control: llms.txt not read)', breakCase, reported(noLlms.siteProblems), { runs: 1000 });
  // a sitemap that leaves pages out passes
  const strict = await mutant(GRAPH, ['if (!there) out.push(`sitemap: does not list ${u}`);', 'if (!there) void 0;']);
  refuted('every generated break of a site is reported (control: missing sitemap entries allowed)', breakCase, reported(strict.siteProblems), { runs: 1000 });
  // a check that also flags x-default as a sitemap difference fails the consistent site
  const xdefault = await mutant(GRAPH, ["const languages = (m) => new Map([...m].filter(([k]) => k !== 'x-default'));", 'const languages = (m) => m;']);
  refuted('a consistent generated site has no problem (control: x-default required in the sitemap)', shape, consistent(xdefault.siteProblems));
});
