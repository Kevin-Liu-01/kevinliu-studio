// vercel.json's `routes`, run without a deployment over a set of file addresses: the redirects, the headers each
// request meets, the Accept rewrites, the filesystem, the clean-URL fallback and the 404s, in Vercel's order. Good
// enough to check where an address lands and with which headers; a preview request is the check of the emulator itself.

/**
 * @typedef {{ type: string, key: string, value?: string }} Condition
 * @typedef {{ src?: string, dest?: string, status?: number, continue?: boolean, check?: boolean, handle?: string,
 *   headers?: Record<string, string>, has?: Condition[], missing?: Condition[] }} Route
 * @typedef {{ path: string, query?: Record<string, string>, headers?: Record<string, string> }} Request
 * @typedef {{ status: number, file?: string, location?: string, headers: Record<string, string>, cacheControl: string[] }} Answer
 */

/** @param {Route} r @param {Request} req */
function meets(r, req) {
  const query = req.query ?? {}, headers = Object.fromEntries(Object.entries(req.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  const present = (/** @type {Condition} */ c) => {
    const v = c.type === 'query' ? query[c.key] : c.type === 'header' ? headers[c.key.toLowerCase()] : undefined;
    return v !== undefined && (!c.value || new RegExp(c.value).test(v));
  };
  return (r.has ?? []).every(present) && !(r.missing ?? []).some(present);
}

/**
 * Where a request lands. `files` holds every address the deployment serves ('/index.html', '/about.html', ...).
 * @param {Route[]} routes @param {Set<string>} files @param {Request} req @returns {Answer}
 */
export function route(routes, files, req) {
  const has = (/** @type {string} */ p) => files.has(p === '/' ? '/index.html' : p);
  const headers = /** @type {Record<string, string>} */ ({}), cacheControl = /** @type {string[]} */ ([]);
  const fs = routes.findIndex((r) => r.handle === 'filesystem');
  let p = req.path;
  for (let i = 0; i < fs; i++) {
    const r = routes[i], m = new RegExp(String(r.src)).exec(p);
    if (!m || !meets(r, req)) continue;
    const sub = (/** @type {string} */ s) => s.replace(/\$(\d)/g, (_, n) => m[n] ?? '');
    for (const [k, v] of Object.entries(r.headers ?? {})) { if (k === 'Cache-Control') cacheControl.push(v); if (k !== 'Location') headers[k] = sub(v); }
    if (r.status && r.status >= 300 && r.status < 400) return { status: r.status, location: sub(r.headers?.Location ?? ''), headers, cacheControl };
    if (r.dest) { p = sub(r.dest); if (!r.continue) break; }
  }
  if (has(p)) return { status: 200, file: p === '/' ? '/index.html' : p, headers, cacheControl };
  for (let i = fs + 1; i < routes.length; i++) {
    const r = routes[i], m = new RegExp(String(r.src)).exec(p);
    if (!m || !meets(r, req)) continue;
    const dest = String(r.dest).replace(/\$(\d)/g, (_, n) => m[n] ?? '');
    if (r.check) { if (has(dest)) return { status: 200, file: dest, headers, cacheControl }; continue; }
    return { status: r.status ?? 200, file: dest, headers, cacheControl };
  }
  return { status: 404, headers, cacheControl };
}

/**
 * Follows redirects (at most `max`) and answers where the request ends and how many redirects it took.
 * @param {Route[]} routes @param {Set<string>} files @param {Request} req @returns {Answer & { hops: number }}
 */
export function land(routes, files, req, max = 5) {
  let a = route(routes, files, req), hops = 0;
  while (a.location !== undefined && hops < max) {
    if (!a.location.startsWith('/')) break; // another site
    a = route(routes, files, { ...req, path: a.location.split('?')[0] });
    hops++;
  }
  return { ...a, hops };
}
