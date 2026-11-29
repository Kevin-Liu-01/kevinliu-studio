// The site is static: every page is generated at build (`output: 'export'`) and Vercel serves the files under the
// routes in vercel.json (redirects, headers, Markdown negotiation, clean URLs), exactly as it served the Astro build.
// scripts/flatten.ts then moves the English tree from out/en/ to the root, so URLs stay /, /about, /cards/<id>.
import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  // the site prints its own <html> per page group (src/app/[lang]/(*)/layout.tsx) and never needs the client router's
  // prefetching of RSC payloads between pages, which a static file host would answer with HTML
  poweredByHeader: false,
  reactStrictMode: true,
};

export default config;
