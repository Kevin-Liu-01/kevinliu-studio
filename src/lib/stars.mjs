// GitHub stars, live (Kevin, 2026-12-18: "it should be live tho right"). A card's reach is its repository's star count.
// Three readers share this file:
//   - scripts/stars.mjs bakes the count into src/lib/stars.gen.mjs at the start of every build, so each page prints a
//     count from its own build day, with that day in its receipt (the card pages, the lens, the Markdown twins, llms.txt);
//   - api/stars.mjs serves the counts as one JSON map that Vercel's CDN keeps for an hour (s-maxage=3600) and serves
//     stale for a day while it fetches again, so GitHub sees about one listing an hour however many people visit;
//   - src/scripts/stars.js puts the served count in place of the baked one after the page has painted.
// The battle never reads these: a card's ATK rank and deck cost come from the dated snapshot in the rounds' fighters.js,
// which a card release refreshes, so a team's cost never moves while someone is building it.
// One unauthenticated listing call per 100 repositories (GET /users/<owner>/repos), not a call per card: GitHub allows
// 60 unauthenticated calls an hour per address. A private repository is not listed, so its card keeps the baked count.

/** the CDN keeps a good answer an hour and serves it stale for a day while it fetches again */
export const FRESH = 'public, s-maxage=3600, stale-while-revalidate=86400';
/** a failed fetch (an error, a rate limit) is kept five minutes, so the next try comes soon but GitHub is not asked
 * again on every visit */
export const FALLBACK = 'public, s-maxage=300, stale-while-revalidate=86400';
const PAGES = 5;

/** a lens record's reach as the rounds' markup.js writes it (12-20, its stat's mark after the unit): <details class="fig"
 * data-stat="atk"><summary><b>584</b> <span class="unit">GitHub stars</span><svg …></svg></summary><code>… (2026-12-18)
 * </code></details>; src/scripts/stars.js puts the build's and then the live count in it, and scripts/stars.test.mjs
 * holds it to the pinned markup.js, so a changed record fails the test, not the lens (it printed the rounds' snapshot
 * while the card page printed the live count, 12-20) */
export const LENS_FIG = /(<details class="fig" data-stat="atk"><summary><b>)([^<]*)(<\/b> <span class="unit">)([^<]*)(<\/span>(?:<svg[^>]*>(?:(?!<\/svg>)[\s\S])*<\/svg>)?<\/summary><code>)([^<]*)(<\/code>)/;
/** the repository a reach receipt counts: `gh api repos/<owner>/<name> --jq .stargazers_count (date)` */
export const repoOfReceipt = (/** @type {string} */ receipt) => /\brepos\/([\w.-]+\/[\w.-]+)\s/.exec(receipt)?.[1] ?? null;
/** a receipt's date: the day its count was read */
export const dayOfReceipt = (/** @type {string} */ receipt) => /\((\d{4}-\d\d-\d\d)\)\s*$/.exec(receipt)?.[1] ?? null;
/** the same receipt read on another day */
export const redate = (/** @type {string} */ receipt, /** @type {string} */ day) => (dayOfReceipt(receipt) ? receipt.replace(/\(\d{4}-\d\d-\d\d\)\s*$/, `(${day})`) : `${receipt} (${day})`);

/**
 * Every listed card's star count, read from GitHub's repository listings. Throws when GitHub does not answer with a
 * listing (an error, a rate limit, a timeout), so the caller falls back to the baked counts.
 * @param {Record<string, string>} repos card id → owner/name
 * @param {{ fetch?: typeof globalThis.fetch, token?: string, timeout?: number }} [o]
 * @returns {Promise<Record<string, number>>} card id → stars, for the cards whose repository is listed
 */
export async function fetchStars(repos, { fetch = globalThis.fetch, token, timeout = 4000 } = {}) {
  /** @type {Map<string, string[]>} owner/name, lower case → the cards it counts for (two cards may share one) */
  const want = new Map();
  for (const [id, repo] of Object.entries(repos)) {
    const k = repo.toLowerCase();
    want.set(k, [...(want.get(k) ?? []), id]);
  }
  const owners = [...new Set([...want.keys()].map((k) => k.split('/')[0]))];
  /** @type {Record<string, number>} */
  const out = {};
  for (const owner of owners) {
    for (let page = 1; page <= PAGES; page++) {
      const res = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&page=${page}`, {
        headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'stars-endpoint', ...(token ? { authorization: `Bearer ${token}` } : {}) },
        signal: AbortSignal.timeout(timeout),
      });
      if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${owner}'s repositories (page ${page})`);
      const list = await res.json();
      if (!Array.isArray(list)) throw new Error(`GitHub sent no repository list for ${owner} (page ${page})`);
      for (const r of list) {
        const ids = want.get(String(r?.full_name ?? '').toLowerCase());
        if (ids && Number.isInteger(r.stargazers_count) && r.stargazers_count >= 0) for (const id of ids) out[id] = r.stargazers_count;
      }
      if (list.length < 100) break;
    }
  }
  return out;
}

/**
 * The endpoint's answer: the baked counts with every count GitHub lists put over them. A failure answers the baked
 * counts, marked not live, for a shorter time.
 * @param {{ at: string, repos: Record<string, string>, stars: Record<string, [number, string]> }} bake
 * @param {{ fetch?: typeof globalThis.fetch, token?: string, now?: () => Date }} [o]
 */
export async function starsResponse(bake, { fetch, token, now = () => new Date() } = {}) {
  /** @type {Record<string, number>} */
  const stars = Object.fromEntries(Object.entries(bake.stars).map(([id, [n]]) => [id, n]));
  let live = false;
  try {
    Object.assign(stars, await fetchStars(bake.repos, { fetch, token }));
    live = true;
  } catch { /* the baked counts stand */ }
  const body = { at: live ? now().toISOString().slice(0, 10) : bake.at, live, stars };
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': live ? FRESH : FALLBACK } });
}
