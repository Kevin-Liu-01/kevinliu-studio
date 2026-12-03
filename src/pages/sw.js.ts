import { worker, KILL, swOn } from '../lib/sw.mjs';
// The service worker, or the kill switch under SW=off (src/lib/sw.mjs). scripts/minify-dist.mjs stamps the build id.
const body = swOn(process.env) ? worker() : KILL;
export const GET = () => new Response(body, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
