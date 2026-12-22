// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { DEFAULT, LOCALES } from './src/i18n/locales.mjs';
import { SITE } from './src/lib/site.ts';

/** The duel, the battle's redesign under way (docs/duel.md): /duel (and the earlier column slice at /duel/columns) on the dev
 * server only, so no build ships them; DUEL=1 puts them in a build, to weigh and time them. */
const duel = { name: 'duel-slice', hooks: { /** @param {any} o */ 'astro:config:setup': ({ command, injectRoute }) => { if (command !== 'dev' && !process.env.DUEL) return; injectRoute({ pattern: '/duel', entrypoint: './src/duel/Duel.astro' }); injectRoute({ pattern: '/duel/face/[id].webp', entrypoint: './src/duel/face.webp.ts' }); injectRoute({ pattern: '/duel/columns', entrypoint: './src/duel/columns/Columns.astro' }); } } };

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  // English at the root, every other language under its code (/es/cards/turboslide); the pages are src/pages/[lang]
  i18n: { defaultLocale: DEFAULT, locales: LOCALES.map((l) => l.code), routing: { prefixDefaultLocale: false } },
  integrations: [duel, sitemap({
    // each page's lastmod is written after the build from what it prints (scripts/lastmod.mjs, lastmod.json)
    filter: (page) => !page.includes('/404'),
    // each page lists itself in every language (xhtml:link hreflang)
    i18n: { defaultLocale: DEFAULT, locales: Object.fromEntries(LOCALES.map((l) => [l.code, l.lang])) },
  })],
  vite: { build: { assetsInlineLimit: 0 } },
});
