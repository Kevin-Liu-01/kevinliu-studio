// The /cards discipline filter, over the built pages (views/Cards.astro). Its classic inline script runs as the parser
// reaches it, so it sees only the document printed above it: it must follow the list it binds, and pressing a
// discipline must hide at least one poster in the same task. The script is run as the page would run it, over a
// document cut at the script's own position.
// (Not while the build's own Astro step is writing dist/: scripts/build.mjs reruns this over the finished dist/.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DIST = path.resolve(import.meta.dirname, '../dist');
const ready = fs.existsSync(path.join(DIST, 'cards.html')) && process.env.KL_DIST !== 'building';
const PAGES = ['cards.html', 'es/cards.html', 'ja/cards.html'].filter((f) => fs.existsSync(path.join(DIST, f)));

/** the filter's inline script: the one that keeps its choice under kl:seg:cards */
const script = (/** @type {string} */ html) => {
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) if (m[1].includes('kl:seg:cards')) return { at: /** @type {number} */ (m.index), code: m[1] };
  return null;
};

/** a document holding only what the parser has built when the script runs: the .filt buttons and the poster items */
const docUpTo = (/** @type {string} */ html) => {
  /** @param {Record<string, string>} attrs */
  const el = (attrs) => {
    /** @type {Record<string, Function>} */
    const on = {};
    const e = {
      attrs, hidden: false, dataset: { d: attrs['data-d'] ?? '' },
      setAttribute(/** @type {string} */ k, /** @type {string} */ v) { attrs[k] = v; },
      getAttribute(/** @type {string} */ k) { return attrs[k] ?? null; },
      addEventListener(/** @type {string} */ t, /** @type {Function} */ f) { on[t] = f; },
      closest() { return e; },
      classList: { toggle(/** @type {string} */ key, /** @type {boolean} */ value) {
        if (key === 'off') e.hidden = value;
      } },
      on,
    };
    return e;
  };
  const attrsOf = (/** @type {string} */ tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const filt = /<div class="filt"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  const buttons = filt ? [...filt[1].matchAll(/<button[^>]*>/g)].map((m) => el(attrsOf(m[0]))) : [];
  const g = filt ? el({}) : null;
  if (g) Object.assign(g, { querySelectorAll: () => buttons });
  const ol = /<ol class="posters"[^>]*>([\s\S]*?)(<\/ol>|$)/.exec(html);
  const items = ol ? [...ol[1].matchAll(/<li\b[^>]*>/g)].map((m) => el(attrsOf(m[0]))) : [];
  const clips = /<div class="clips">([\s\S]*?)<\/div>/.exec(html);
  const bars = clips ? [...clips[1].matchAll(/<a\b[^>]*>/g)].map(m => el(attrsOf(m[0]))) : [];
  const list = ol ? { children: items } : null;
  return {
    buttons, items, bars, g,
    document: { querySelector: (/** @type {string} */ s) => (s === '.filt' ? g : s === '.posters' ? list : s === '.tl' ? { querySelectorAll: () => bars } : null) },
  };
};

test('/cards: the discipline filter binds its list, and a press hides at least one poster', { skip: !ready && 'no dist/' }, () => {
  for (const f of PAGES) {
    const html = fs.readFileSync(path.join(DIST, f), 'utf8');
    const links = docUpTo(html).bars.map(a => a.attrs.href);
    const cards = [...html.matchAll(/<a class="t" href="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(links).size, cards.length);
    assert.match(html, /aria-pressed="true" aria-controls="grid"/);
    assert.match(html, /aria-pressed="false" aria-controls="timeline"/);
    for (const bar of docUpTo(html).bars) {
      const id = bar.attrs.href.split('/').pop();
      const folder = path.dirname(f);
      const src = bar.attrs['data-print-src'].split('?')[0];
      assert.ok(src.startsWith(folder === '.' ? '/_astro/' + id + '.' : '/editions/' + folder + '/' + id + '.webp'), src);
      assert.ok(fs.existsSync(path.join(DIST, src)), src);
    }
    assert.deepEqual(links.sort(), cards.sort(), 'each timeline bar opens its localized card');
    const about = fs.readFileSync(path.join(DIST, f.replace('cards.html', 'about.html')), 'utf8');
    assert.doesNotMatch(about, /class="(?:runs lz|tl)"/);
    const s = script(html);
    assert.ok(s, `${f}: the filter script is printed`);
    const close = html.indexOf('</ol>', html.indexOf('class="posters"'));
    assert.ok(close > 0 && close < s.at, `${f}: the filter script follows the poster list it binds`);
    const d = docUpTo(html.slice(0, s.at));
    assert.ok(d.buttons.length > 2 && d.items.length > 20, `${f}: ${d.buttons.length} keys, ${d.items.length} posters`);
    /** @type {Record<string, string>} */
    const store = {};
    vm.runInNewContext(s.code, { document: d.document, sessionStorage: { getItem: (/** @type {string} */ k) => store[k] ?? null, setItem: (/** @type {string} */ k, /** @type {string} */ v) => { store[k] = v; } } });
    const g = /** @type {any} */ (d.g);
    assert.ok(g.on.click, `${f}: the filter answers a press`);
    for (let i = 1; i < d.buttons.length; i++) {
      g.on.click({ target: d.buttons[i] });
      const shown = d.items.filter((li) => !li.hidden).length;
      assert.equal(d.bars.filter(a => !a.hidden).length, shown, 'timeline follows the poster filter');
      assert.ok(shown > 0 && shown < d.items.length, `${f}: ${d.buttons[i].dataset.d} shows ${shown} of ${d.items.length}`);
      assert.deepEqual(d.buttons.map((b) => b.attrs['aria-pressed']), d.buttons.map((_, j) => String(j === i)), `${f}: one key pressed`);
      assert.equal(store['kl:seg:cards'], String(i));
    }
    g.on.click({ target: d.buttons[0] });
    assert.equal(d.items.filter((li) => li.hidden).length, 0, `${f}: Every card shows them all`);
  }
});
