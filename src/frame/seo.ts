// Every page's head metadata as Next's Metadata: title, description, canonical, hreflang, share cards (image, and the
// loop where the rounds drew one), the Markdown twin and llms.txt. One function, so no page ships without a canonical
// or a share image. JSON-LD is printed by the page itself (jsonLd below).
import type { Metadata } from 'next';
import { createElement, Fragment } from 'react';
import { NAME, HANDLE, SITE, abs } from '../lib/site';
import { LOCALES, localeOf, lp, split } from '../i18n/locales.mjs';
import { twinOf } from '../lib/twins';

export interface Seo {
  title: string;
  fullTitle?: string; // the whole <title>, where "title | Kevin Liu" would repeat the name
  description: string;
  path: string;
  og?: string; // a round's share pair: og/<name>.jpg (1200x630) and og/<name>.mp4 (2400x1260)
  share?: string; // a share image built at build time instead: share/<name>.jpg (1200x630, src/lib/share.ts)
  imageAlt: string;
  type?: 'website' | 'profile';
  twin?: string | null; // the Markdown twin's path
  noindex?: boolean; // the 404 page: no canonical, kept out of the index
}

// the one place a description is cut: a translated one keeps to the 160 characters a result shows, its first
// sentences that fit, else cut at a word (at a character in a language without spaces) with an ellipsis. English
// descriptions are written to fit and print whole (the home page's runs to 169)
export function fit(s: string, code: string) {
  if (code === 'en' || s.length <= 160) return s;
  const sentences = s.match(/[^.!?。！？]+[.!?。！？]+/g) ?? [];
  let out = '';
  for (const x of sentences) { if ((out + x).trim().length > 160) break; out += x; }
  if (out.trim().length >= 50) return out.trim();
  const clause = s.slice(0, 159).match(/^(.*)[:;：；]/)?.[1]?.trim();
  if (clause && clause.length >= 50) return `${clause}${/[　-鿿가-힯]$/.test(clause) ? '。' : '.'}`;
  const cut = s.slice(0, 159);
  return `${/\s/.test(cut) ? cut.replace(/[\s,:;]+\S*$/, '') : cut}…`;
}

export function metadata(p: Seo): Metadata {
  const { code: c, path: base } = split(p.path);
  const code = c ?? 'en';
  const here = localeOf(code);
  const noindex = p.noindex ?? false;
  const og = p.share ? undefined : p.og ?? 'home';
  const fullTitle = p.fullTitle ?? (base === '/' ? p.title : `${p.title} | ${NAME}`);
  const description = fit(p.description, code);
  const image = p.share ? `${SITE}/share/${p.share}.jpg` : `${SITE}/og/${og}.jpg`;
  const video = og ? `${SITE}/og/${og}.mp4` : null;
  return {
    metadataBase: new URL(SITE),
    title: { absolute: fullTitle },
    description,
    robots: noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    authors: [{ name: NAME }],
    openGraph: {
      type: p.type ?? 'website',
      siteName: NAME,
      locale: here.og,
      ...(noindex ? {} : { alternateLocale: LOCALES.filter((l) => l !== here).map((l) => l.og) }),
      title: fullTitle,
      description,
      images: [{ url: image, secureUrl: image, type: 'image/jpeg', width: 1200, height: 630, alt: p.imageAlt }],
      ...(video ? { videos: [{ url: video, type: 'video/mp4', width: 2400, height: 1260 }] } : {}),
      ...(p.type === 'profile' ? { firstName: 'Kevin', lastName: 'Liu', username: HANDLE.slice(1) } : {}),
    },
    twitter: { card: 'summary_large_image', site: HANDLE, creator: HANDLE, title: fullTitle, description, images: [{ url: image, alt: p.imageAlt }] },
    icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '32x32' }], apple: '/apple-touch-icon.png' },
    manifest: '/site.webmanifest',
  };
}

// The page's own addresses, printed as every page has printed them: Next's metadata would write the site root without
// its trailing slash and make relative links absolute. The canonical, the page in every language (hreflang, English
// first, then x-default) and og:url, none of them on a 404; then the Markdown twin, the language's llms.txt and the
// author page, relative. Rendered in each layout's <head>.
export function HeadLinks({ path, twin }: { path: string; twin?: string | null }) {
  const { code: c, path: base } = split(path);
  const code = c ?? 'en';
  const noindex = base === '/404';
  const md = twin === undefined ? twinOf(path) : twin;
  const link = (props: Record<string, string>) => createElement('link', { key: `${props.rel}${props.hrefLang ?? props.type ?? ''}`, ...props });
  return createElement(Fragment, null,
    noindex ? null : link({ rel: 'canonical', href: abs(path) }),
    ...(noindex ? [] : [...LOCALES.map((l) => link({ rel: 'alternate', hrefLang: l.lang, href: abs(lp(l.code, base)) })), link({ rel: 'alternate', hrefLang: 'x-default', href: abs(base) })]),
    noindex ? null : createElement('meta', { key: 'og:url', property: 'og:url', content: abs(path) }),
    md ? link({ rel: 'alternate', type: 'text/markdown', href: md, title: 'Markdown' }) : null,
    link({ rel: 'alternate', type: 'text/plain', href: lp(code, '/llms.txt'), title: 'llms.txt' }),
    link({ rel: 'author', href: lp(code, '/about') }));
}

// one @graph, with "<" escaped so no string closes the script
export const jsonLd = (nodes: object[]) => (nodes.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).split('<').join('\\u003c') : null);
