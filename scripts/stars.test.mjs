// Live GitHub stars (src/lib/stars.mjs, api/stars.mjs, scripts/stars.mjs): the endpoint's cache headers, its fallback to
// the build's counts when GitHub errors, rate-limits or times out, the one-listing-per-100-repositories read, and the
// bake covering every card. No test reaches GitHub: each hands the reader its own fetch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fetchStars, starsResponse, repoOfReceipt, dayOfReceipt, redate, FRESH, FALLBACK, LENS_FIG } from '../src/lib/stars.mjs';
import BAKE from '../src/lib/stars.gen.mjs';
import { snapshot } from './stars.mjs';

/** @type {{ at: string, repos: Record<string, string>, stars: Record<string, [number, string]> }} */
const BAKED = { at: '2026-12-18', repos: { tanks: 'Kevin-Liu-01/claude-of-tanks', atlas: 'Kevin-Liu-01/Prototemplate', proto: 'Kevin-Liu-01/Prototemplate', wiki: 'Kevin-Liu-01/Kevin-Wiki' }, stars: { tanks: [584, '2026-12-18'], atlas: [6, '2026-12-18'], proto: [6, '2026-12-18'], wiki: [1, '2026-10-30'] } };
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
/** a fetch that answers each listing page from `pages` and records what it was asked */
const fake = (pages) => {
  const asked = [];
  const f = async (url, init) => {
    asked.push({ url: String(url), init });
    const page = Number(new URL(String(url)).searchParams.get('page'));
    const p = pages[page - 1];
    if (p instanceof Error) throw p;
    return p ? p.clone() : json([]);
  };
  return Object.assign(f, { asked });
};
const repo = (full_name, stargazers_count) => ({ full_name, stargazers_count });
const filler = (n) => Array.from({ length: n }, (_, i) => repo(`Kevin-Liu-01/other-${i}`, 3));

test('receipts: the repository, the day, and the same receipt on another day', () => {
  const r = 'gh api repos/Kevin-Liu-01/claude-of-tanks --jq .stargazers_count (2026-10-30)';
  assert.equal(repoOfReceipt(r), 'Kevin-Liu-01/claude-of-tanks');
  assert.equal(dayOfReceipt(r), '2026-10-30');
  assert.equal(redate(r, '2026-12-18'), 'gh api repos/Kevin-Liu-01/claude-of-tanks --jq .stargazers_count (2026-12-18)');
  assert.equal(repoOfReceipt('git rev-list --count 3f3a0ea50'), null);
});

test('fetchStars reads listings, 100 to a page, until a short page; a shared repository counts for both cards', async () => {
  const f = fake([json([...filler(98), repo('kevin-liu-01/CLAUDE-OF-TANKS', 600), repo('Kevin-Liu-01/Prototemplate', 7)]), json([repo('Kevin-Liu-01/Other', 1)])]);
  const got = await fetchStars(BAKED.repos, { fetch: f });
  assert.deepEqual(got, { tanks: 600, atlas: 7, proto: 7 }); // the private wiki is not listed
  assert.equal(f.asked.length, 2);
  assert.match(f.asked[0].url, /^https:\/\/api\.github\.com\/users\/kevin-liu-01\/repos\?per_page=100&page=1$/);
  assert.equal(f.asked[0].init.headers.authorization, undefined, 'no token unless the server has one');
  await fetchStars(BAKED.repos, { fetch: f, token: 't' });
  assert.equal(f.asked.at(-1).init.headers.authorization, 'Bearer t');
});

test('fetchStars stops after five pages', async () => {
  const f = fake(Array.from({ length: 9 }, () => json(filler(100))));
  await fetchStars(BAKED.repos, { fetch: f });
  assert.equal(f.asked.length, 5);
});

test('the endpoint: live counts over the baked ones, kept an hour by the CDN and served stale for a day', async () => {
  const r = await starsResponse(BAKED, { fetch: fake([json([repo('Kevin-Liu-01/claude-of-tanks', 601)])]), now: () => new Date('2026-12-19T08:00:00Z') });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'public, s-maxage=3600, stale-while-revalidate=86400');
  assert.equal(r.headers.get('cache-control'), FRESH);
  assert.match(r.headers.get('content-type') ?? '', /^application\/json/);
  assert.deepEqual(await r.json(), { at: '2026-12-19', live: true, stars: { tanks: 601, atlas: 6, proto: 6, wiki: 1 } });
});

for (const [name, answer] of /** @type {[string, Response | Error][]} */ ([
  ['a rate limit (403)', json({ message: 'API rate limit exceeded' }, 403, { 'x-ratelimit-remaining': '0' })],
  ['a rate limit (429)', json({ message: 'secondary rate limit' }, 429)],
  ['a server error (502)', new Response('bad gateway', { status: 502 })],
  ['no answer (a timeout or a dropped connection)', new TypeError('fetch failed')],
  ['an answer that is not a listing', json({ message: 'Not Found' })],
])) {
  test(`the endpoint falls back to the baked counts on ${name}, kept five minutes`, async () => {
    const r = await starsResponse(BAKED, { fetch: fake([answer]) });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('cache-control'), FALLBACK);
    assert.deepEqual(await r.json(), { at: '2026-12-18', live: false, stars: { tanks: 584, atlas: 6, proto: 6, wiki: 1 } });
  });
}

test('api/stars.mjs answers through the global fetch with the cache headers, and never sends a token it lacks', async (t) => {
  const f = fake([json([repo('Kevin-Liu-01/claude-of-tanks', 999)])]);
  t.mock.method(globalThis, 'fetch', f);
  const before = process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_TOKEN;
  t.after(() => { if (before !== undefined) process.env.GITHUB_TOKEN = before; });
  const { GET } = await import('../api/stars.mjs');
  const r = await GET();
  assert.equal(r.headers.get('cache-control'), FRESH);
  const body = await r.json();
  assert.equal(body.live, true);
  assert.equal(body.stars['claude-of-tanks'], 999);
  assert.equal(f.asked[0].init.headers.authorization, undefined);
});

test('the bake holds a count and a day for every card whose reach is a repository, and the same repositories', () => {
  const snap = snapshot();
  assert.deepEqual(Object.keys(BAKE.stars).sort(), Object.keys(snap.repos).sort());
  assert.deepEqual(BAKE.repos, snap.repos);
  for (const [id, [n, day]] of Object.entries(BAKE.stars)) {
    assert.ok(Number.isInteger(n) && n >= 0, `${id}: ${n}`);
    assert.match(day, /^\d{4}-\d\d-\d\d$/, id);
  }
  assert.equal(BAKE.at, Object.values(BAKE.stars).map(([, d]) => d).sort().at(-1));
});

test("the lens's reach is the one the page swaps: LENS_FIG finds it in every card's record (the pinned markup.js)", () => {
  // the lens printed the rounds' dated count beside a card page's build count (Jarhead 84 and 93, 12-20) once the record
  // gained its stat's mark and lost its --n, since src/scripts/stars.js no longer found the figure it rewrites
  const ctx = vm.createContext({});
  for (const f of ['fighters.js', 'markup.js']) vm.runInContext(fs.readFileSync(new URL(`../public/ex/${f}`, import.meta.url), 'utf8'), ctx);
  const missed = [...ctx.FIGHTERS].filter((f) => f.facts?.reach && !LENS_FIG.test(ctx.MARKUP.sheet(f))).map((f) => String(f.id));
  assert.deepEqual(missed, []);
  const [, , num, , unit] = LENS_FIG.exec(ctx.MARKUP.sheet(ctx.FIGHTERS.find((f) => f.id === 'jarhead'))) ?? [];
  assert.match(String(num), /^\d[\d,]*$/);
  assert.match(String(unit), /star/);
});
