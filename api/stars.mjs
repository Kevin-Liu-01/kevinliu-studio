// GET /api/stars: every card's GitHub star count as one JSON map, { at, live, stars: { <card id>: n } } (src/lib/stars.mjs).
// A Vercel function on Node. The CDN keeps the answer an hour and serves it stale for a day while it asks again, so
// GitHub sees about one listing an hour; when GitHub errors or rate-limits, the answer is the build's baked counts
// (live: false), kept five minutes. GITHUB_TOKEN, if the project ever sets one, stays on the server.
import BAKE from '../src/lib/stars.gen.mjs';
import { starsResponse } from '../src/lib/stars.mjs';

export const GET = () => starsResponse(BAKE, { token: process.env.GITHUB_TOKEN });
