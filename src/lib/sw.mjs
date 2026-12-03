// The service worker (Kevin, 2026-12-03; docs/performance.md "Round 2"). A page comes from Cache Storage at once and is
// fetched again behind it (stale-while-revalidate), so a return visit or a page seen before paints without a round trip,
// and the next deploy shows by the second navigation. A page the site fetches ahead (Astro's prefetch is a fetch() on
// WebKit) goes to the network and lands in the same cache, so the click that follows paints from it; the pages open when
// the worker first takes over are put there too, so the second visit is already a cached one. A content-addressed file
// (?v=, /_astro/) comes from the cache first: its address changes when its bytes do. Every battle page and battle module
// (their modules import each other without a deploy's token, plan C5) and every other file of this site go to the
// network through the worker's own fetch, which reads the browser's cache (WebKit skips that cache for a request a worker
// leaves alone); another site's requests are left alone. Caches carry the deploy's id, and a new worker deletes the old
// ones when it takes over. `pnpm build` writes dist/sw.js from here (src/pages/sw.js.ts); `SW=off pnpm build` writes the
// kill switch instead: a worker that deletes this site's caches and unregisters, and pages that unregister any worker.
// scripts/sw.prop.test.mjs holds the routing against generated addresses and vercel.json's cache rules.
import { OTHER } from '../i18n/locales.mjs';

// a battle page, its Markdown twin, a file under /battle/, and each language's battle-strings.js
export const BATTLE = new RegExp(`^/(?:(?:${OTHER.join('|')})/)?battle(?:$|[/.-])`);

/**
 * What the worker does with a GET: 'page' (a navigation: stale-while-revalidate), 'warm' (a fetch of a page: network,
 * kept for the navigation), 'file' (cache first) or 'network' (not handled).
 * The worker runs this function's own text, so the property test checks the shipped code.
 * @param {string} href the request's address @param {string} origin the site's @param {boolean} navigate a navigation
 * @returns {'page' | 'warm' | 'file' | 'network'}
 */
export function strategy(href, origin, navigate) {
  const u = new URL(href);
  if (u.origin !== origin || BATTLE.test(u.pathname)) return 'network';
  if (!/\.\w+$/.test(u.pathname)) return navigate ? 'page' : 'warm';
  if (navigate) return 'network';
  return u.pathname.startsWith('/_astro/') || u.searchParams.has('v') ? 'file' : 'network';
}

const PREFIX = 'kl-';

/** The worker's source for one deploy. @param {string} deploy */
export const worker = (deploy) => `// kevinliu.studio's service worker, deploy ${deploy} (src/lib/sw.mjs)
const BATTLE=${BATTLE},PAGES=${JSON.stringify(`${PREFIX}pages-${deploy}`)},FILES=${JSON.stringify(`${PREFIX}files-${deploy}`)};
const strategy=${strategy};
const html=(r)=>r.status===200&&r.type==="basic"&&!r.redirected&&/^text\\/html/.test(r.headers.get("content-type")||"");
async function page(e){
  const c=await caches.open(PAGES),hit=await c.match(e.request.url,{ignoreVary:true});
  const net=fetch(e.request).then((r)=>{if(html(r))e.waitUntil(c.put(e.request.url,r.clone()));return r});
  if(!hit)return net;
  e.waitUntil(net.catch(()=>{}));
  return hit;
}
async function warm(e){
  const c=await caches.open(PAGES),r=await fetch(e.request);
  if(html(r))e.waitUntil(c.put(e.request.url,r.clone()));
  return r;
}
async function file(e){
  const c=await caches.open(FILES),hit=await c.match(e.request.url);
  if(hit)return hit;
  const r=await fetch(e.request);
  if(r.status===200&&r.type==="basic")e.waitUntil(c.put(e.request.url,r.clone()));
  return r;
}
self.addEventListener("activate",(e)=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(${JSON.stringify(PREFIX)})&&k!==PAGES&&k!==FILES)await caches.delete(k);
  const c=await caches.open(PAGES);
  for(const w of await clients.matchAll({type:"window",includeUncontrolled:true}))
    if(strategy(w.url,location.origin,true)==="page"&&!(await c.match(w.url,{ignoreVary:true})))await fetch(w.url).then((r)=>html(r)&&c.put(w.url,r)).catch(()=>{});
})()));
self.addEventListener("fetch",(e)=>{
  const r=e.request;
  if(r.method!=="GET"||r.headers.has("range"))return;
  const s=strategy(r.url,location.origin,r.mode==="navigate");
  if(s==="page")e.respondWith(page(e));
  else if(s==="warm")e.respondWith(warm(e));
  else if(s==="file")e.respondWith(file(e));
  // the rest of this site's files go to the network through the worker's own fetch, which reads the browser's cache:
  // WebKit fetched a file a worker leaves alone again in full (12-03: 3.4 MB of the wall's pictures on a second visit)
  else if(r.mode!=="navigate"&&new URL(r.url).origin===location.origin)e.respondWith(fetch(r));
});
`;

/** The kill switch: takes over at once, deletes this site's caches and unregisters; pages then go to the network. */
export const KILL = `// kevinliu.studio's service worker, switched off (src/lib/sw.mjs)
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",(e)=>e.waitUntil(caches.keys().then((ks)=>Promise.all(ks.filter((k)=>k.startsWith(${JSON.stringify(PREFIX)})).map((k)=>caches.delete(k)))).then(()=>self.registration.unregister())));
`;

/** Each page's inline script: register at idle once the page has loaded, or, switched off, unregister and clear. */
export const register = (on = true) => on
  ? `"serviceWorker"in navigator&&addEventListener("load",function(){(self.requestIdleCallback||setTimeout)(function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})})`
  : `"serviceWorker"in navigator&&navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister()})}),self.caches&&caches.keys().then(function(ks){ks.forEach(function(k){k.indexOf(${JSON.stringify(PREFIX)})||caches.delete(k)})})`;

/** On unless the build says SW=off. @param {Record<string, string | undefined>} env */
export const swOn = (env) => env.SW !== 'off';
/** The deploy a build belongs to: DEPLOY_ID (a local rehearsal), else Vercel's deployment, else its commit. */
export const deployOf = (/** @type {Record<string, string | undefined>} */ env) => env.DEPLOY_ID || env.VERCEL_DEPLOYMENT_ID || env.VERCEL_GIT_COMMIT_SHA || 'local';
