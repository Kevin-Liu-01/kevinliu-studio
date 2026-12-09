// The service worker (Kevin, 2026-12-03; docs/performance.md "Round 2"). A page seen in the last ten minutes comes from
// Cache Storage at once and is fetched again behind it (stale-while-revalidate), so a page seen before paints without a
// round trip; an older copy is used only when the network fails, so a page from before a deploy never meets the
// deploy's unversioned modules (sound.js, ground.js) a day later. A page the site fetches ahead (Astro's prefetch is a
// fetch() on WebKit) goes to the network and lands in the same cache, so the click that follows paints from it; the
// pages open when the worker takes over are put there too. A content-addressed file (?v=, /_astro/) comes from the cache
// first, and a ?v= file is kept only when its bytes hash to its token (sha-256 or sha-1). Every battle page and battle module (their modules
// import each other without a token, plan C5) and every other file of this site go to the network through the worker's
// own fetch, which reads the browser's cache (WebKit skips that cache for a request a worker leaves alone); another
// site's requests are left alone, and so is every picture (an <img>, a CSS background or mask), whatever its address:
// WebKit decodes a picture a worker answered again for every use of it (docs/performance.md, "The worker's claim").
// What the network says is kept: a page that answers 404 or 410 or redirects is forgotten, and a page that no longer
// registers this worker (a rollback to a deployment from before it, or SW=off) makes the worker delete its caches and
// unregister. A cache that fails (quota, eviction, WebKit's UnknownError) is skipped, never a page: every path falls
// back to the network. Caches carry the build's id, the hash of every page dist ships (scripts/minify-dist.mjs stamps
// it into dist/sw.js), so a deploy that changes a page ships a new worker, which takes over the pages the old one
// controls at once (skipWaiting) and deletes the old caches; a worker that has been replaced never writes a cache again.
// It never claims a page it did not load (clients.claim): WebKit then decodes a picture again for every use of it
// (docs/performance.md, "The worker's claim (2026-12-04)"), so a first visit stays plain HTTP until its next navigation.
// `pnpm build` writes dist/sw.js from here (src/pages/sw.js.ts); `SW=off pnpm build` writes the kill switch instead: a
// worker that deletes this site's caches and unregisters, and pages that unregister any worker.
// scripts/sw.prop.test.mjs holds the routing against generated addresses and vercel.json's cache rules, and runs the
// shipped worker against generated sequences of visits, network answers and cache faults.
import { OTHER } from '../i18n/locales.mjs';

// a battle page, its Markdown twin, a file under /battle/, and each language's battle-strings.js
export const BATTLE = new RegExp(`^/(?:(?:${OTHER.join('|')})/)?battle(?:$|[/.-])`);
/** How long a cached page is served before the network (ms); after that the network comes first. */
export const STALE = 10 * 60 * 1000;
/** The most pages kept (the least recently fetched go first). */
export const KEEP = 48;
/** What every page that keeps the worker carries (its register script); a page without it removes the worker. */
export const MARK = 'navigator.serviceWorker.register("/sw.js")';
/** The build id until scripts/minify-dist.mjs stamps it (verify-build fails a dist/sw.js left unstamped). */
export const UNSTAMPED = 'unstamped';
/** The stamped line of the worker. */
export const BUILD_LINE = /^const BUILD="([^"]*)";$/m;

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

/** The worker's source for one build. @param {string} [build] */
export const worker = (build = UNSTAMPED) => `// kevinliu.studio's service worker (src/lib/sw.mjs)
const BUILD="${build}";
const BATTLE=${BATTLE},PAGES="kl-pages-"+BUILD,FILES="kl-files-"+BUILD,STALE=${STALE},KEEP=${KEEP},MARK=${JSON.stringify(MARK)};
const strategy=${strategy};
const html=(r)=>r.status===200&&r.type==="basic"&&!r.redirected&&/^text\\/html/.test(r.headers.get("content-type")||"");
// a kept answer's headers: the body is stored decoded, so no encoding or length; a page also keeps when it came
const copy=(r,at)=>{const h=new Headers(r.headers);h.delete("content-encoding");h.delete("content-length");if(at)h.set("x-kl-at",String(at));return h};
// a page is kept by its path: a query (utm_, fbclid) never makes another copy
const keyOf=(url)=>{const u=new URL(url);return u.origin+u.pathname};
// every cache step fails soft: a read misses, a write is skipped. A write needs the cache to be there, so a worker that a
// newer one (or the kill switch) has replaced never makes its deleted caches again
async function get(name,url){try{return await caches.match(url,{cacheName:name,ignoreVary:true})}catch(err){}}
async function put(name,url,r){try{
  if(!(await caches.has(name)))return;
  const c=await caches.open(name);await c.put(url,r);
  if(name===PAGES){const ks=await c.keys();for(let i=0;i<ks.length-KEEP;i++)await c.delete(ks[i])}
}catch(err){}}
async function drop(url){try{if(await caches.has(PAGES))await (await caches.open(PAGES)).delete(url,{ignoreVary:true})}catch(err){}}
async function leave(){
  try{for(const k of await caches.keys())if(k.startsWith("kl-"))await caches.delete(k)}catch(err){}
  try{await self.registration.unregister()}catch(err){}
}
// what a page's network answer teaches: a page is kept with the time it came, a page gone or moved is forgotten, and a
// page that no longer registers this worker removes it
async function learn(key,r){try{
  if(html(r)){
    const text=await r.clone().text();
    if(!text.includes(MARK))return leave();
    return put(PAGES,key,new Response(text,{status:200,statusText:r.statusText,headers:copy(r,Date.now())}));
  }
  if(r.status===404||r.status===410||r.redirected||r.type==="opaqueredirect")return drop(key);
}catch(err){}}
async function page(e){
  const key=keyOf(e.request.url);
  const net=fetch(e.request).then((r)=>{e.waitUntil(learn(key,r.clone()));return r});
  const hit=await get(PAGES,key);
  if(hit&&Date.now()-(Number(hit.headers.get("x-kl-at"))||0)<STALE){e.waitUntil(net.catch(()=>{}));return hit}
  return net.catch((err)=>{if(hit)return hit;throw err});
}
async function warm(e){
  const r=await fetch(e.request);
  e.waitUntil(learn(keyOf(e.request.url),r.clone()));
  return r;
}
// a ?v= file is kept only when its bytes are the ones its token names: a prefix (8 hex or more) of their sha-256 (the
// site's own tokens, src/lib/assets.ts) or sha-1 (the rounds' rim bake). A token that names no bytes (the effect
// drawings' shared version) is never kept, so it goes to the network and the browser's cache. An /_astro/ file's name
// is Vite's hash of it
const hex=(a)=>[...new Uint8Array(a)].map((x)=>x.toString(16).padStart(2,"0")).join("");
async function keep(url,r){try{
  const u=new URL(url),b=await r.arrayBuffer(),v=u.searchParams.get("v")||"";
  if(!u.pathname.startsWith("/_astro/")){
    if(!/^[0-9a-f]{8,40}$/.test(v))return;
    if(!hex(await crypto.subtle.digest("SHA-256",b)).startsWith(v)&&!hex(await crypto.subtle.digest("SHA-1",b)).startsWith(v))return;
  }
  return put(FILES,url,new Response(b,{status:200,statusText:r.statusText,headers:copy(r)}));
}catch(err){}}
async function file(e){
  const hit=await get(FILES,e.request.url);
  if(hit)return hit;
  const r=await fetch(e.request);
  if(r.status===200&&r.type==="basic")e.waitUntil(keep(e.request.url,r.clone()));
  return r;
}
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",(e)=>e.waitUntil((async()=>{
  try{
    for(const k of await caches.keys())if(k.startsWith("kl-")&&k!==PAGES&&k!==FILES)await caches.delete(k);
    await caches.open(PAGES);await caches.open(FILES);
  }catch(err){}
  // no clients.claim(): a page WebKit loaded without a worker and that a worker then claims gets none of its pictures
  // from the memory cache again: each card that lays one out fetches and decodes its own copy (12-04: 87 repeats, 336 MB
  // on the phone wall against 181). A page the worker did not load stays the network's until its next navigation; a
  // page an older worker controls passes to this one when it activates (skipWaiting), with no claim
  try{
    for(const w of await self.clients.matchAll({type:"window",includeUncontrolled:true})){
      if(strategy(w.url,location.origin,true)!=="page")continue;
      const key=keyOf(w.url);
      if(!(await get(PAGES,key)))await fetch(w.url).then((r)=>learn(key,r),()=>{});
    }
  }catch(err){}
})()));
self.addEventListener("fetch",(e)=>{
  const r=e.request;
  if(r.method!=="GET"||r.headers.has("range"))return;
  // a picture is never the worker's: WebKit shares no picture a worker answered through its memory cache, so each card
  // that lays one out fetches and decodes its own copy (12-08: a wall opened again in the same tab held 395 to 447 MB,
  // 224 to 238 repeated pictures, against 295 with pictures left alone and 321 with no worker at all)
  if(r.destination==="image")return;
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
self.addEventListener("activate",(e)=>e.waitUntil(caches.keys().then((ks)=>Promise.all(ks.filter((k)=>k.startsWith("kl-")).map((k)=>caches.delete(k)))).then(()=>self.registration.unregister())));
`;

/** Each page's inline script: register at idle once the page has loaded, or, switched off, unregister and clear. */
export const register = (on = true) => on
  ? `"serviceWorker"in navigator&&addEventListener("load",function(){(self.requestIdleCallback||setTimeout)(function(){${MARK}.catch(function(){})})})`
  : `"serviceWorker"in navigator&&navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister()})}),self.caches&&caches.keys().then(function(ks){ks.forEach(function(k){k.indexOf("kl-")||caches.delete(k)})})`;

/** On unless the build says SW=off. @param {Record<string, string | undefined>} env */
export const swOn = (env) => env.SW !== 'off';

