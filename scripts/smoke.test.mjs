// The negative control for smoke.mjs's frame-atlas check: run the real script against a local server whose home names
// baked atlases, and see it pass that check when every atlas loads and fail, naming the one, when an atlas is gone or
// is not a picture or is not cached for a day. The server answers nothing else, so only the atlas lines are read from
// the output.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';

const SMOKE = path.resolve(import.meta.dirname, 'smoke.mjs');
const ATLASES = ['design/bake/rims.webp?v=263c1552da35', 'design/bake/rims-150.webp?v=705fed76e646', 'design/bake/fx.webp?v=953e53bf7296'];
const home = (names) => `<!doctype html><html><head><base href="/ex/"><style>${names.map((u) => `.c{background:url(${u})}`).join('')}</style></head><body></body></html>`;

/** @param {string[]} named @param {Record<string, [number, string, string?]>} served address without the query ->
 * [status, type, cache-control] */
async function smoke(named, served) {
  const server = http.createServer((req, res) => {
    const p = (req.url ?? '/').split('?')[0];
    if (p === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(home(named)); return; }
    const [status, type, cache] = served[p] ?? [404, 'text/plain'];
    res.writeHead(status, { 'content-type': type, ...(cache ? { 'cache-control': cache } : {}) }); res.end(status === 200 ? 'RIFF' : 'missing');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', () => r(undefined)));
  const { port } = /** @type {import('node:net').AddressInfo} */ (server.address());
  try {
    const env = { ...process.env }; delete env.VERCEL_AUTOMATION_BYPASS_SECRET; delete env.VERCEL_OIDC_TOKEN;
    const { code, err } = await new Promise((r) => execFile(process.execPath, [SMOKE, `http://127.0.0.1:${port}`], { env }, (e, _out, stderr) => r({ code: e ? e.code : 0, err: stderr })));
    return { code, atlas: String(err).split('\n').filter((l) => /baked frame atlas|design\/bake\//.test(l)) };
  } finally { server.close(); }
}
// vercel.json's media rule
const DAY = 'public, max-age=86400, stale-while-revalidate=604800';
const all = Object.fromEntries(ATLASES.map((u) => [`/ex/${u.split('?')[0]}`, /** @type {[number, string, string]} */ ([200, 'image/webp', DAY])]));

test('smoke.mjs: every atlas the home names loads, so no atlas line fails', async () => {
  const { atlas } = await smoke(ATLASES, all);
  assert.deepEqual(atlas, []);
});
test('smoke.mjs: one atlas removed fails, naming it and nothing else', async () => {
  const gone = `/ex/${ATLASES[1].split('?')[0]}`;
  const { code, atlas } = await smoke(ATLASES, { ...all, [gone]: [404, 'text/plain'] });
  assert.equal(code, 1);
  assert.deepEqual(atlas, [`/ex/${ATLASES[1]}: 404 text/plain`]);
});
test('smoke.mjs: an atlas served as something other than a picture fails', async () => {
  const wrong = `/ex/${ATLASES[2].split('?')[0]}`;
  const { atlas } = await smoke(ATLASES, { ...all, [wrong]: [200, 'text/html; charset=utf-8'] });
  assert.deepEqual(atlas, [`/ex/${ATLASES[2]}: 200 text/html; charset=utf-8`]);
});
test('smoke.mjs: an atlas cached for less than a day fails', async () => {
  const short = `/ex/${ATLASES[0].split('?')[0]}`;
  const { code, atlas } = await smoke(ATLASES, { ...all, [short]: [200, 'image/webp', 'public, max-age=0, must-revalidate'] });
  assert.equal(code, 1);
  assert.deepEqual(atlas, [`/ex/${ATLASES[0]}: cache-control public, max-age=0, must-revalidate, expected a max-age of a day or more`]);
});
test('smoke.mjs: a home that names no atlas fails', async () => {
  const { atlas } = await smoke([], all);
  assert.deepEqual(atlas, ['/: names no baked frame atlas (design/bake/*.webp?v=)']);
});
