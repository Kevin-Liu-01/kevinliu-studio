import { worker, KILL, swOn, deployOf } from '../lib/sw.mjs';
// The service worker for this deploy, or the kill switch under SW=off (src/lib/sw.mjs)
const body = swOn(process.env) ? worker(deployOf(process.env)) : KILL;
export const GET = () => new Response(body, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
