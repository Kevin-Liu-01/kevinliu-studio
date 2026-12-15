// Relative imports in shipped code. A module that imports a file no sync rule ships fetches a 404 when it runs: battle
// 613e63644's shared/engines.js imports vendor/engine-v2.js to replay a v=2 address, and the battle rule shipped only
// engine-v1.js. The sync reads every shipped script's static imports, re-exports and dynamic imports with a literal
// address, and stops on one that resolves to a file it does not ship (scripts/lib/imports.test.mjs).
import path from 'node:path';

// `import x from './a.js'`, `import './a.js'`, `export { x } from './a.js'`, `import('./a.js')`, minified or not; a
// template address (`./chunks/${id}.js`) or a bare package name is not read
const IMPORT = /\b(?:import|export)\s*(?:\(\s*|[\w*{}\s,$]*?\bfrom\s*)?(['"])(\.{1,2}\/[^'"`$\s]+?\.m?js)\1/g;

/** The relative addresses a script imports, each once. @param {string} text @returns {string[]} */
export const relativeImports = (text) => [...new Set([...text.matchAll(IMPORT)].map((m) => /** @type {string} */ (m[2])))];

/**
 * Each import in `scripts` that resolves to a path not in `shipped`, as a sync problem.
 * @param {Map<string, string>} scripts destination path (public/battle/shared/engines.js) -> text
 * @param {Set<string>} shipped every destination path the sync ships
 * @returns {string[]}
 */
export function unshippedImports(scripts, shipped) {
  const out = [];
  for (const [dest, text] of scripts) {
    for (const spec of relativeImports(text)) {
      const to = path.posix.normalize(path.posix.join(path.posix.dirname(dest), spec));
      if (!shipped.has(to)) out.push(`${dest}: imports ${spec}, which no rule ships (${to})`);
    }
  }
  return out.sort();
}

/** A shipped file the import check reads: runtime scripts under public/. @param {string} dest */
export const isShippedScript = (dest) => /^public\/.+\.m?js$/.test(dest);
