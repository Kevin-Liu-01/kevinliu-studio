// The site's own browser code (src/client/*.ts): each file is one plain ES module, bundled by esbuild into
// public/js/<name>.js before the Next build, so a page loads only the modules it names and never React's runtime.
// Pages name them with versioned('/js/<name>.js'), so a change to a module changes its address.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src/client', OUT = 'public/js';
const entries = fs.readdirSync(SRC).filter((f) => f.endsWith('.ts')).map((f) => path.join(SRC, f));
fs.rmSync(OUT, { recursive: true, force: true });
await build({ entryPoints: entries, outdir: OUT, bundle: true, format: 'esm', target: ['safari16', 'chrome110', 'firefox115'], minify: true, legalComments: 'none', logLevel: 'warning' });
console.log(`client: ${entries.length} modules -> ${OUT}`);
