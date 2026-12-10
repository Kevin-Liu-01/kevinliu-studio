---
name: kevinliu-studio-scripts-memory
description: Phone memory gates and soaks for kevinliu-studio (pnpm phone-gate). Read before changing a gate or claiming a memory fix.
---

# scripts/memory/

- `gate.mjs` (`pnpm phone-gate <base-url>`) runs both release checks on one served build: `layers.mjs` reads the
  compositing layers, `footprint.mjs` reads the WebContent process, where decoded pictures outside any layer show up.
- `soak.mjs` measures pages or a long soak on the phone profiles and writes `out/<label>-<mode>.jsonl` (ignored);
  `summarize.py` prints it. `probe.js` is the init script whose `window.__mm()` counts canvases, WebGL, images,
  video and audio.
- Every script needs `PLAYWRIGHT_CORE` pointing at a playwright-core with WebKit installed. Run WebKit profiles one at
  a time: their helper processes are found by build path, so two runs see each other.
- A fix to round code for memory goes in `PHONE` in `scripts/phone-memory.mjs`; measure before and after.
