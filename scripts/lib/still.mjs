// No time in the cards' sheets (Kevin, 12-10: "make every single operation, frontend interaction/transition/animation
// ... 100x faster"). sync.mjs passes every stylesheet the cards stage ships through still(): each transition
// declaration (the shorthand and every transition-* longhand) and the @view-transition opt-in leave on the way in, so a
// hover, press, switch, toggle, open or arrival shows its end state, the picture it always ended on, in the frame after
// the input, and a page change is simply there. The end state is untouched: a transition only ever chose how long the
// way to it took. Ambient motion is animation (keyframes, the grounds, motion.js tickers) and keeps its speed.
// Comments and strings are copied as they are; a declaration ends at the first ; or } outside parentheses and strings.

const TIMED = /transition(?:-[a-z]+)*\s*:/y;
const VT = /@view-transition\b/y;

/**
 * The sheet with no transition declaration and no @view-transition rule.
 * @param {string} css
 * @returns {{ css: string, removed: number }}
 */
export function still(css) {
  let out = '', i = 0, removed = 0;
  // at a declaration's start: after {, ; or the sheet's start, whitespace and comments aside
  let start = true;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      const stop = end < 0 ? css.length : end + 2;
      out += css.slice(i, stop); i = stop; continue;
    }
    if (ch === '"' || ch === "'") {
      const stop = skipString(css, i);
      out += css.slice(i, stop); i = stop; start = false; continue;
    }
    if (/\s/.test(ch)) { out += ch; i++; continue; }
    if (start) {
      TIMED.lastIndex = i; VT.lastIndex = i;
      if (TIMED.test(css) && !zeroTime(css.slice(i, declEnd(css, i)))) {
        const stop = declEnd(css, i);
        i = css[stop] === ';' ? stop + 1 : stop;
        removed++;
        out = out.replace(/[ \t]*$/, '');
        continue;
      }
      if (VT.test(css)) {
        const open = css.indexOf('{', i), stop = blockEnd(css, open);
        i = stop; removed++;
        out = out.replace(/[ \t]*$/, '');
        continue;
      }
    }
    start = ch === '{' || ch === ';' || ch === '}';
    out += ch; i++;
  }
  return { css: removed ? dropEmpty(out) : out, removed };
}

/**
 * A transition shorthand whose every part steps at its start (step-start, steps(1, start) or steps(1, jump-start)) shows
 * its value in the frame it is written: it takes no time, and it stays. The rounds' speed lane writes each pointermove's
 * transform through one so the compositor updates the element's own layer (ex/rituals.css, W-P1).
 * @param {string} decl `transition: ...` up to its ; or }
 */
function zeroTime(decl) {
  const m = /^transition\s*:([\s\S]*)$/.exec(decl.replace(/\/\*[\s\S]*?\*\//g, '').trim());
  if (!m) return false;
  const parts = m[1].split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
  return parts.length > 0 && parts.every((x) => /(?:^|\s)(?:step-start|steps\(\s*1\s*,\s*(?:jump-)?start\s*\))(?:\s|$)/.test(x));
}

/**
 * Every rule left with no declaration goes too, with the text before it back to the last rule's end (its selector and
 * the comment that described the transition it held), and an at-rule emptied that way after it.
 * @param {string} css
 */
function dropEmpty(css) {
  for (;;) {
    let i = 0, mark = 0, cut = false;
    // mark: where the text that belongs to the next rule starts (after the last {, } or ;)
    while (i < css.length) {
      const ch = css[i];
      if (ch === '/' && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); i = e < 0 ? css.length : e + 2; continue; }
      if (ch === '"' || ch === "'") { i = skipString(css, i); continue; }
      if (ch === '{') {
        let j = i + 1;
        while (j < css.length && /\s/.test(css[j])) j++;
        if (css[j] === '}') {
          // the prelude and its empty block go; a line break before them stays, so the next rule keeps its own line
          const lead = /^\s*/.exec(css.slice(mark, i))?.[0] ?? '';
          css = css.slice(0, mark) + (lead.includes('\n') ? '\n' : '') + css.slice(j + 1);
          cut = true;
          break;
        }
      }
      if (ch === '{' || ch === '}' || ch === ';') mark = i + 1;
      i++;
    }
    if (!cut) return css;
  }
}

/** @param {string} css @param {number} i at a quote @returns {number} just past its closing quote */
function skipString(css, i) {
  const q = css[i];
  let j = i + 1;
  while (j < css.length && css[j] !== q) j += css[j] === '\\' ? 2 : 1;
  return Math.min(css.length, j + 1);
}

/** @param {string} css @param {number} i @returns {number} the index of the ; or } that ends the declaration at i */
function declEnd(css, i) {
  let depth = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '"' || ch === "'") { i = skipString(css, i); continue; }
    if (ch === '/' && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); i = e < 0 ? css.length : e + 2; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (depth <= 0 && (ch === ';' || ch === '}')) return i;
    i++;
  }
  return i;
}

/** @param {string} css @param {number} open the index of a block's { @returns {number} just past its matching } */
function blockEnd(css, open) {
  let depth = 0, i = open;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '"' || ch === "'") { i = skipString(css, i); continue; }
    if (ch === '/' && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); i = e < 0 ? css.length : e + 2; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i + 1;
    i++;
  }
  return i;
}
