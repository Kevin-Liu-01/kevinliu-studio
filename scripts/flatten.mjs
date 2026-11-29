// After `next build` (output: 'export'): the English tree out/en/** moves to the root (/, /about, /cards/<id>), the
// other languages stay under their codes, and out/ becomes dist/, the folder vercel.json and the release checks read.
// Next's own fallback pages (404.html, _not-found) give way to the site's 404 pages.
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'out', DIST = 'dist', EN = path.join(OUT, 'en');
if (!fs.existsSync(EN)) throw new Error('flatten: out/en is missing (did next build run?)');
for (const f of ['404.html', '_not-found.html', '_not-found.txt', '_not-found', 'index.txt', '404']) fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
function move(from, to) {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); move(a, b); }
    else { if (fs.existsSync(b)) throw new Error(`flatten: ${b} exists in both trees`); fs.renameSync(a, b); }
  }
}
move(EN, OUT);
fs.rmSync(EN, { recursive: true });
if (fs.existsSync(path.join(OUT, 'en.html'))) fs.renameSync(path.join(OUT, 'en.html'), path.join(OUT, 'index.html'));
fs.rmSync(DIST, { recursive: true, force: true });
fs.renameSync(OUT, DIST);
console.log('flatten: out/en -> dist/');
