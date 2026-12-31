// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { DEFAULT, LOCALES } from './src/i18n/locales.mjs';
import { SITE } from './src/lib/site.ts';
import { PHOTOS, photoSrc } from './src/lib/photography.ts';
import { fieldSource } from './scripts/lib/field-engine.mjs';

// Emit a normal content-addressed module. Only the battle imports it.
const battle = {
  name: 'studio-roster',
  /** @param {string} id */
  resolveId(id) { if (id === 'virtual:field-engine') return '\0' + id; },
  /** @param {string} id */
  load(id) { if (id === '\0virtual:field-engine') return fieldSource(); },
};

/** The earlier column game (docs/duel.md), at /duel/columns on the dev server only, so no build ships it. */
const columns = { name: 'duel-columns', hooks: { /** @param {any} o */ 'astro:config:setup': ({ command, injectRoute }) => { if (command === 'dev') injectRoute({ pattern: '/duel/columns', entrypoint: './src/duel/columns/Columns.astro' }); } } };

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'auto' },
  // the blog's code prints in the post's own two colors (styles/blog.css)
  markdown: { syntaxHighlight: false },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  // English at the root, every other language under its code (/es/cards/turboslide); the pages are src/pages/[lang]
  i18n: { defaultLocale: DEFAULT, locales: LOCALES.map((l) => l.code), routing: { prefixDefaultLocale: false } },
  integrations: [columns, sitemap({
    // each page's lastmod is written after the build from what it prints (scripts/lastmod.mjs, lastmod.json)
    filter: (page) => !page.includes('/404'),
    // the photography page names its photographs for image search
    serialize: (item) => (item.url.endsWith('/photography') ? Object.assign(item, { img: PHOTOS.map((p) => ({ url: SITE + photoSrc(p) })) }) : item),
    // each page lists itself in every language (xhtml:link hreflang)
    i18n: { defaultLocale: DEFAULT, locales: Object.fromEntries(LOCALES.map((l) => [l.code, l.lang])) },
  })],
  vite: { plugins: [battle], build: { assetsInlineLimit: 0 } },
});
