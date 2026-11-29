// The sitemap: every page but the 404s, each with itself in every language (xhtml:link hreflang), in path order, as
// the Astro sitemap printed it. scripts/lastmod.mjs writes each <lastmod> after the build from what the page prints.
import { SITE } from '../lib/site';
import { TWINS } from '../lib/twins';
import { LOCALES, lp, split } from '../i18n/locales.mjs';

const NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"';
const abs = (p: string) => (p === '/' ? `${SITE}/` : `${SITE}${p}`);
// every page with a twin is a page in the sitemap (the 404s have neither)
export const paths = () => Object.keys(TWINS).sort();
const alternates = (p: string) => {
  const { path: base } = split(p);
  return [LOCALES[0]!, ...LOCALES.slice(1).sort((a, b) => a.lang.localeCompare(b.lang))].map((l) => `<xhtml:link rel="alternate" hreflang="${l.lang}" href="${abs(lp(l.code, base))}"/>`).join('');
};
export const urlset = () => `<?xml version="1.0" encoding="UTF-8"?><urlset ${NS}>${paths().map((p) => `<url><loc>${abs(p)}</loc>${alternates(p)}</url>`).join('')}</urlset>`;
export const index = () => `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${SITE}/sitemap-0.xml</loc></sitemap></sitemapindex>`;
