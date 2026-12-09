// The phone gate before a release (docs/performance.md, Memory): both checks on one served build, one WebKit at a time.
//   PLAYWRIGHT_CORE=<path to a playwright-core whose WebKit is installed> pnpm phone-gate <base-url>
// layers.mjs reads the compositing layers (pnpm phone-layers); footprint.mjs reads the WebContent process, where
// 1de31a7's claimed pictures sat outside any layer (pnpm phone-footprint, "The worker's claim (2026-12-04)"). Both
// run; it exits with the first failure's code.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const base = process.argv[2];
if (!base) { console.error('usage: pnpm phone-gate <base-url>'); process.exit(2); }
let code = 0;
for (const s of ['layers.mjs', 'footprint.mjs']) {
  console.log(`== ${s}`);
  const r = spawnSync(process.execPath, [fileURLToPath(new URL(s, import.meta.url)), base], { stdio: 'inherit' });
  if (!code && r.status !== 0) code = r.status ?? 1;
}
process.exit(code);
