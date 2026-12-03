// Mutation controls for the property tests: a copy of a module with one planted change, so a test can show that its
// property fails on the broken copy and therefore cannot pass vacuously. The copy is written to the system's temp
// folder (a .ts file keeps its extension, so Node strips its types), its relative and package imports point back at the
// files the original resolves them to and import.meta names the original, then it is imported and deleted.
import fs from 'node:fs';
import { createRequire, isBuiltin } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { forAll } from './prop.mjs';

let n = 0;
/**
 * The module at `file` with each [from, to] edit applied; every `from` must occur exactly once.
 * @param {string} file @param {...[string, string]} edits @returns {Promise<any>}
 */
export async function mutant(file, ...edits) {
  const abs = path.resolve(file), dir = path.dirname(abs), url = pathToFileURL(abs).href;
  let src = fs.readFileSync(abs, 'utf8');
  for (const [from, to] of edits) {
    const count = src.split(from).length - 1;
    if (count !== 1) throw new Error(`mutant ${path.basename(abs)}: ${JSON.stringify(from)} occurs ${count} times, not once`);
    src = src.replace(from, () => to);
  }
  src = src
    .replace(/(\bfrom\s*|\bimport\s*\(\s*(?:\/\*[^*]*\*\/\s*)?)(['"])([^'"]+)\2/g, (all, k, q, spec) => {
      if (spec.startsWith('./') || spec.startsWith('../')) return `${k}${q}${pathToFileURL(path.resolve(dir, spec)).href}${q}`;
      if (isBuiltin(spec) || /^[a-z]+:/.test(spec)) return all;
      return `${k}${q}${pathToFileURL(createRequire(abs).resolve(spec)).href}${q}`;
    })
    .replaceAll('import.meta.dirname', JSON.stringify(dir))
    .replaceAll('import.meta.url', JSON.stringify(url));
  const copy = path.join(os.tmpdir(), `mutant-${process.pid}-${n++}-${path.basename(abs)}`);
  fs.writeFileSync(copy, src);
  try { return await import(pathToFileURL(copy).href); } finally { fs.rmSync(copy, { force: true }); }
}

/**
 * A mutation control: runs the property like forAll and returns its failure report; throws when the property holds
 * on every case, which means the property cannot tell the planted change from the real code. PROP_CONTROLS=1 prints
 * each report.
 * @template T @param {string} name @param {import('./prop.mjs').Gen<T>} gen @param {(v: T) => unknown} prop
 * @param {{ runs?: number, seed?: number }} [opts]
 */
export function refuted(name, gen, prop, opts = {}) {
  const here = [fileURLToPath(import.meta.url), fileURLToPath(new URL('./prop.mjs', import.meta.url))];
  const file = [...(new Error().stack ?? '').matchAll(/file:\/\/[^\s)]+?(?=:\d+:\d+)/g)].map((m) => fileURLToPath(m[0])).find((f) => !here.includes(f));
  try {
    // a control needs one failing case, not the smallest: shrinking only when the reports are asked for
    forAll(name, gen, prop, { file: file ? path.relative(process.cwd(), file) : undefined, shrink: !!process.env.PROP_CONTROLS, ...opts });
  } catch (e) {
    if (e instanceof Error && e.message.startsWith(`property "${name}" failed`)) {
      if (process.env.PROP_CONTROLS) console.error(`control ${e.message}\n`);
      return e.message;
    }
    throw e;
  }
  throw new Error(`mutation control "${name}": the property held on the planted change, so it cannot catch it`);
}
