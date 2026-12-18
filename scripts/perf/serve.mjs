// The perf harness's server (docs/performance.md, "The perf harness"): a static server over a built dist/ with the
// site's clean addresses (/x serves x.html), Brotli (q5) on text, and an optional phone network: one shared downlink
// (FIFO by chunk), a fixed RTT before each response's first byte, and two more RTTs on each new connection.
//   node scripts/perf/serve.mjs <dist> <port> [--h2] [--rtt=150] [--kbps=1600] [--cache]
// --cache answers with production's caching: each address's Cache-Control from vercel.json (lib/route-emulator.mjs;
// Vercel's max-age=0, must-revalidate where no rule sets one) and an ETag a repeat request revalidates with (304), so a
// second visit in one browser context is a returning visitor's. Without it every response is no-store (cold runs).
// Lighthouse's slow 4G is --rtt=150 --kbps=1600. --h2 serves HTTP/2 over TLS as Vercel does, with a throwaway
// self-signed certificate made by openssl in the temp folder; the browser must ignore certificate errors.
// GET /__reset before each page load: a closed run's streams leave the downlink, or they slow the next run (a battle
// that ended at live kept 17 responses streaming and pushed the next run's playable time from 16 s to 28 s).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import http2 from 'node:http2';
import zlib from 'node:zlib';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { route } from '../lib/route-emulator.mjs';

const [distArg, port] = process.argv.slice(2);
const dist = path.resolve(distArg); // a relative dist must resolve, or the path guard below refuses every file
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? Number(a.split('=')[1]) : d; };
const H2 = process.argv.includes('--h2');
const CACHE = process.argv.includes('--cache');
const ROUTES = CACHE ? JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../../vercel.json'), 'utf8')).routes : [];
/** production's Cache-Control for an address (the last rule that sets one wins, as on Vercel) */
const cacheOf = (/** @type {string} */ url) => {
  const u = new URL(url, 'http://x');
  const cc = route(ROUTES, new Set(), { path: u.pathname, query: Object.fromEntries(u.searchParams) }).cacheControl;
  return cc.at(-1) ?? 'public, max-age=0, must-revalidate';
};
const RTT = arg('rtt', 0);
const KBPS = arg('kbps', 0); // kilobits per second, 0 = unthrottled
const BPS = KBPS * 1000 / 8;
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8', md: 'text/markdown; charset=utf-8', xml: 'application/xml', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', ico: 'image/x-icon', woff2: 'font/woff2', mp4: 'video/mp4', webm: 'video/webm', m4a: 'audio/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', opus: 'audio/ogg', webmanifest: 'application/manifest+json', wasm: 'application/wasm', bin: 'application/octet-stream', glb: 'model/gltf-binary' };
const TEXT = /^(text\/|application\/(json|javascript|xml|manifest)|image\/svg)/;
const cache = new Map();

function resolve(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p === '/') p = '/index.html';
  const cands = [p, p + '.html', p.replace(/\/$/, '') + '/index.html'];
  for (const c of cands) {
    const f = path.join(dist, c);
    if (!f.startsWith(path.resolve(dist))) continue;
    try { if (fs.statSync(f).isFile()) return f; } catch {}
  }
  return null;
}
function load(file, br) {
  const key = file + (br ? '#br' : '');
  if (cache.has(key)) return cache.get(key);
  let body = fs.readFileSync(file);
  if (br) body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
  cache.set(key, body);
  return body;
}
// one shared downlink: each chunk waits for its slot on it
let nextFree = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function pace(n) {
  if (!BPS) return;
  const now = performance.now();
  const start = Math.max(now, nextFree);
  nextFree = start + (n / BPS) * 1000;
  const wait = nextFree - now;
  if (wait > 1) await sleep(wait);
}
/** @type {Map<string, { until: number, status: number, headers: Record<string, string>, body: Buffer }>} */
const kept = new Map();
async function fn(url, res) {
  const name = new URL(url, 'http://x').pathname.slice('/api/'.length);
  const file = path.join(import.meta.dirname, '../../api', `${name}.mjs`);
  if (!/^[\w-]+$/.test(name) || !fs.existsSync(file)) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
  let k = kept.get(name);
  if (!k || k.until < Date.now()) {
    const r = await (await import(pathToFileURL(file).href)).GET(new Request(new URL(url, 'http://localhost')));
    const headers = Object.fromEntries(r.headers);
    const age = Number(/s-maxage=(\d+)/.exec(headers['cache-control'] ?? '')?.[1] ?? 0);
    k = { until: Date.now() + age * 1000, status: r.status, headers, body: Buffer.from(await r.arrayBuffer()) };
    kept.set(name, k);
  }
  res.writeHead(k.status, { ...k.headers, 'content-length': String(k.body.length) });
  res.end(k.body);
}
const fresh = new WeakSet();
let gen = 0, live = 0;
async function handle(req, res, conn) {
  const url = req.url || '/';
  // a new page load starts with the downlink empty (a closed run's queued chunks never reach anyone)
  if (url === '/__reset') { const z = live; gen++; nextFree = performance.now(); if (z) console.log(`reset: cut ${z} responses still streaming`); res.writeHead(204); res.end(); return; }
  // a function under /api (api/<name>.mjs, as Vercel runs it): its answer kept for its s-maxage, as the CDN keeps it, so
  // a run of page loads asks GitHub once (/api/stars)
  if (url.startsWith('/api/')) { await fn(url, res); return; }
  const mine = gen;
  const file = resolve(url);
  if (RTT) {
    let d = RTT;
    if (conn && !fresh.has(conn)) { fresh.add(conn); d += 2 * RTT; }
    await sleep(d);
  }
  if (!file) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
  const ext = path.extname(file).slice(1).toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  const br = TEXT.test(type) && /\bbr\b/.test(String(req.headers['accept-encoding'] || ''));
  const body = load(file, br);
  const headers = /** @type {Record<string, string>} */ ({ 'content-type': type, 'content-length': String(body.length), 'cache-control': 'no-store', 'access-control-allow-origin': '*' });
  if (CACHE) {
    const etag = `"${createHash('sha1').update(body).digest('hex').slice(0, 16)}"`;
    headers['cache-control'] = cacheOf(url); headers.etag = etag;
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, { etag, 'cache-control': headers['cache-control'] }); res.end(); return; }
  }
  if (br) headers['content-encoding'] = 'br';
  // ranges for media (Safari asks for them)
  const range = req.headers.range;
  let out = body, status = 200;
  if (range && !br) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    if (m) {
      const s = m[1] ? +m[1] : 0, e = m[2] ? Math.min(+m[2], body.length - 1) : body.length - 1;
      out = body.subarray(s, e + 1); status = 206;
      headers['content-range'] = `bytes ${s}-${e}/${body.length}`; headers['content-length'] = String(out.length); headers['accept-ranges'] = 'bytes';
    }
  }
  res.writeHead(status, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  const CH = 16384;
  const cut = () => { try { if (res.stream) res.stream.close(); else res.destroy(); } catch {} };
  live++;
  try {
    for (let i = 0; i < out.length; i += CH) {
      if (mine !== gen) { cut(); return; }
      const chunk = out.subarray(i, i + CH);
      await pace(chunk.length);
      if (res.destroyed || res.closed || mine !== gen) { cut(); return; }
      res.write(chunk);
    }
    res.end();
  } finally { live--; }
}
let server;
if (H2) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'perf-cert-'));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=127.0.0.1',
    '-keyout', path.join(dir, 'key.pem'), '-out', path.join(dir, 'cert.pem')], { stdio: 'ignore' });
  server = http2.createSecureServer({ key: fs.readFileSync(path.join(dir, 'key.pem')), cert: fs.readFileSync(path.join(dir, 'cert.pem')), allowHTTP1: true });
  fs.rmSync(dir, { recursive: true, force: true });
  server.on('request', (req, res) => { handle(req, res, req.stream?.session ?? req.socket).catch((e) => { try { res.writeHead(500); res.end(String(e)); } catch {} }); });
} else {
  server = http.createServer((req, res) => handle(req, res, req.socket).catch((e) => { try { res.writeHead(500); res.end(String(e)); } catch {} }));
}
server.listen(+port, '127.0.0.1', () => console.log(`serving ${dist} on ${H2 ? 'https' : 'http'}://127.0.0.1:${port} rtt=${RTT} kbps=${KBPS}`));
