// node serve.mjs <dist> <port>: dist with Vercel-like clean URLs (/x -> x.html, /es -> es.html), brotli for text,
// year-long cache for ?v= assets, revalidate for pages. Prints its PID.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const [dist, port] = [path.resolve(process.argv[2]), +process.argv[3]];
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.m4a': 'audio/mp4', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.glsl': 'text/plain' };
const TEXT = /^(text|application\/(json|xml|manifest)|image\/svg)/;
const br = new Map();
const pick = (p) => {
  const f = path.join(dist, decodeURIComponent(p));
  if (!f.startsWith(dist)) return null;
  for (const c of [f, f + '.html', path.join(f, 'index.html')]) { try { if (fs.statSync(c).isFile()) return c; } catch {} }
  return null;
};
http.createServer((req, res) => {
  // POST /__log: a measuring page's JSON line, appended to $LOG (the Safari harness)
  if (req.method === 'POST' && req.url === '/__log') { let d = ''; req.on('data', (c) => { d += c; }); req.on('end', () => { if (process.env.LOG) fs.appendFileSync(process.env.LOG, d.replace(/\n/g, ' ') + '\n'); res.writeHead(204); res.end(); }); return; }
  const u = new URL(req.url ?? '/', 'http://x');
  const file = pick(u.pathname === '/' ? '/index.html' : u.pathname);
  if (!file) { res.writeHead(404, { 'content-type': 'text/html' }); console.log('404', req.url); res.end(fs.existsSync(path.join(dist, '404.html')) ? fs.readFileSync(path.join(dist, '404.html')) : 'not found'); return; }
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  const headers = { 'content-type': type, 'cache-control': u.searchParams.has('v') || u.pathname.startsWith('/_next/static/') ? 'public, max-age=31536000, immutable' : (/^\/(?:ex|battle|sound|og|share)\/.*\.(?:webp|avif|png|jpg|svg|mp4|webm|m4a|woff2)$/.test(u.pathname) ? 'public, max-age=86400, stale-while-revalidate=604800' : 'public, max-age=0, must-revalidate') };
  let body = fs.readFileSync(file);
  if (TEXT.test(type) && /br/.test(req.headers['accept-encoding'] || '')) {
    const key = file + ':' + fs.statSync(file).mtimeMs; // a file changed in place is compressed again
    if (!br.has(key)) br.set(key, zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }));
    body = br.get(key); headers['content-encoding'] = 'br';
  }
  headers['content-length'] = body.length;
  res.writeHead(200, headers); res.end(body);
}).listen(port, '127.0.0.1', () => console.log(`serving ${dist} on ${port} pid ${process.pid}`));
