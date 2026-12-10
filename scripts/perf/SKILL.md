---
name: kevinliu-studio-scripts-perf
description: The perf harness for kevinliu-studio: cold loads, repeat visits and INP on phone and desktop profiles. Read before measuring speed.
---

# scripts/perf/

- Serve a build with `serve.mjs <dist> <port>` (clean URLs, Brotli, optional `--rtt`/`--kbps` phone network, `--cache`
  for production's cache rules), then measure: `load.mjs` for cold loads, `repeat.mjs` for a returning visitor,
  `interact.mjs` for INP and long animation frames per press.
- `compare.mjs` checks that two runs agree within a tolerance; two passes must agree before any before/after
  comparison is trusted.
- `lib.mjs` holds the device profiles, the GPU launch and the guard that refuses SwiftShader. None of this runs in
  `pnpm build`.
