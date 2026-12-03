// The build's minifier (scripts/minify-dist.mjs) only shortens (bug class C20, B89 = 47fda96 / 7c54797): a generated
// classic script, minified, defines the same globals and computes the same values, function names, lengths and errors
// under node:vm; and the phone memory marker survives wherever a script carries it. Each property has a mutation
// control that must fail (identifiers renamed; the marker not put back).
// One limit, found by this property: esbuild's syntax minifier drops a function expression's own name when nothing
// inside the function refers to it (`var a = function b() {}` becomes `var a = function () {}`, so a.name is "a"), and
// keepNames would add __name and __defProp globals to every classic script. The generated functions refer to their own
// names, and the shipped round scripts are checked below: none loses a name today.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { minify } from './minify-dist.mjs';
import { property, int, pick, oneOf, map, array, record } from './lib/prop.mjs';
import { mutant, refuted } from './lib/mutant.mjs';

// ---- a generated classic script: globals, functions with named inner functions and closures, and an `out` record
const name = pick(['a', 'b', 'c']);
const leaf = oneOf(
  map(int(-20, 300), (n) => (n < 0 ? `(${n})` : String(n))), map(int(0, 99), (n) => `${n / 8}`), pick(['"x"', "'é'", '"a\\u00e9b"', '`t${1+2}`', 'null', '(void 0)', 'true', 'NaN', '[]', '({})', '"10"']),
  name, pick(['g0', 'g1']),
);
/** @param {number} depth @returns {import('./lib/prop.mjs').Gen<string>} */
const expr = (depth) => (d) => {
  if (depth === 0 || d(3) === 0) return leaf(d);
  const e = expr(depth - 1);
  return oneOf(
    map(record({ x: e, op: pick(['+', '-', '*', '/', '%', '**', '==', '===', '!=', '<', '>=', '&&', '||', '??', '&', '|', '^', '<<', '>>>', ',']), y: e }), ({ x, op, y }) => `(${x} ${op} ${y})`),
    map(record({ op: pick(['!', '-', '+', '~', 'typeof ', 'void ']), x: e }), ({ op, x }) => `(${op}(${x}))`),
    map(record({ c: e, x: e, y: e }), ({ c, x, y }) => `(${c} ? ${x} : ${y})`),
    map(array(e, { max: 3 }), (xs) => `[${xs.join(', ')}]`),
    map(record({ k: pick(['p', '"q r"', '[`k${1}`]', '0']), v: e }), ({ k, v }) => `({ ${k}: ${v} })`),
    map(e, (x) => `(${x})?.length`), map(e, (x) => `String(${x})`), map(e, (x) => `JSON.stringify(${x})`),
    map(e, (x) => `(function inner(a) { return a; })(${x})`), map(e, (x) => `((a = ${x}) => a)()`),
  )(d);
};
const fnOf = ({ body, extra }, i) =>
  `function f${i}(a, b, c) { var local${i} = function named${i}() { return typeof named${i} === 'function' ? ${body} : 0; }; const arrow = (a) => ${extra}; ` +
  `return [local${i}.name, local${i}.length, safe(local${i}), safe(() => arrow(b)), f${i}.name, f${i}.length]; }`;
/** a script whose expressions nest `depth` deep (the controls use shallow ones: they fail at once and shrink fast) */
const programOf = (depth) => map(record({
  g0: expr(depth), g1: expr(depth), seed: expr(depth - 1),
  fns: array(record({ body: expr(depth), extra: expr(depth - 1) }), { min: 1, max: 3 }),
  calls: array(record({ i: int(0, 2), a: expr(depth - 1), b: expr(depth - 1) }), { max: 4 }),
}), ({ g0, g1, seed, fns, calls }) => [
  '// a generated round script', '/* a comment */',
  'function safe(f) { try { return f(); } catch (e) { return "throws " + e.name; } }',
  `var g0 = safe(() => ${g0});`, `var g1 = safe(() => ${g1});`,
  ...fns.map(fnOf),
  `var out = [g0, g1, safe(() => ${seed})${calls.map((c) => `, f${c.i % fns.length}(${c.a}, ${c.b})`).join('')}];`,
].join('\n'));
const programCase = programOf(3), shallow = programOf(1);

/** what a script leaves behind in a fresh context: its globals and their values, as JSON (functions by name and length) */
const observe = (src) => {
  const ctx = vm.createContext({});
  // an error from the context is not an Error of this realm; its name is compared, not its message (a local the
  // minifier renames to dodge a collision, a to a2, shows in a message)
  try { vm.runInContext(src, ctx, { timeout: 200 }); } catch (e) { return `throws ${/** @type {any} */ (e)?.name ?? String(e)}`; }
  return JSON.stringify(Object.fromEntries(Object.keys(ctx).sort().map((k) => [k, typeof ctx[k] === 'function' ? `fn ${ctx[k].name}/${ctx[k].length}` : ctx[k]])), (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? String(v) : v === undefined ? 'undefined' : v));
};
const same = (minifyF) => (src) => {
  new vm.Script(src); // the generator writes only scripts that parse
  const out = minifyF(src, 'js');
  if (out.length >= src.length) throw new Error('the minified script is not shorter');
  const a = observe(src), b = observe(out);
  if (a !== b) throw new Error(`the minified script differs:\n    before ${a.slice(0, 300)}\n    after  ${b.slice(0, 300)}\n    minified ${out.slice(0, 400)}`);
  return true;
};
property('a minified script defines the same globals and computes the same values', programCase, same(minify));

// ---- the phone memory marker, anywhere in a script, survives
const MARK = 'kevinliu.studio phone memory';
const markCase = record({ src: shallow, at: pick(['line', 'block', 'string']) });
const keepsMark = (minifyF) => ({ src, at }) => {
  const withMark = at === 'line' ? `${src}\n// ${MARK}: a patch\n` : at === 'block' ? `/* ${MARK} */\n${src}` : `${src}\nvar note = "${MARK}";\n`;
  if (!minifyF(withMark, 'js').includes(MARK)) throw new Error(`the marker (${at}) is gone`);
  return true;
};
property('the phone memory marker survives minifying, wherever the script carries it', markCase, keepsMark(minify));

// every named function expression in a shipped round script keeps its name through the minifier
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const PUB = path.resolve(import.meta.dirname, '../public');
const droppedNames = (minifyF) => walk(PUB).filter((f) => /\.m?js$/.test(f)).flatMap((f) => {
  const src = fs.readFileSync(f, 'utf8');
  const named = new Set([...src.matchAll(/(?<=[=(:,?]\s*)function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]));
  if (!named.size) return [];
  const out = minifyF(src, 'js');
  return [...named].filter((n) => !out.includes(`function ${n}(`) && !out.includes(`function*${n}(`) && !out.includes(`function ${n} (`)).map((n) => `${path.relative(PUB, f)}: ${n}`);
});
test('no round script in public/ loses a function expression\'s name to the minifier', () => assert.deepEqual(droppedNames(minify), []));

test('mutation controls: every minifier property fails on its planted change', async () => {
  const MINIFY = path.join(import.meta.dirname, 'minify-dist.mjs');
  const renames = await mutant(MINIFY, ['minifyIdentifiers: false', 'minifyIdentifiers: true']);
  refuted('a minified script defines the same globals and computes the same values (control: identifiers renamed)', shallow, same(renames.minify));
  const dropsMark = await mutant(MINIFY, ['if (src.includes(PHONE_MARK)) out += `/* ${PHONE_MARK} */\\n`;', '']);
  refuted('the phone memory marker survives minifying (control: marker not put back)', markCase, keepsMark(dropsMark.minify));
  fs.statSync(MINIFY);
});
