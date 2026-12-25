// Print translated card copy at build time. The lens clones that print and loads its full record separately.
// galleryShim relabels the controls and announcements that the synced scripts create as the visitor plays.
import { swap } from './patch';
import { esc } from './machine';
import { M, env, card, sheet, factLines, fighters, type Fighter } from './cards';
import { dayOfReceipt } from './stars.mjs';
import { L } from '../i18n';
import { whatIn, ruleIn } from './twins';
import { nth, entry } from './checked.ts';
import { rulesOf, splitter, tr } from './relabel.mjs';
import cardCopy from '../i18n/card-copy.json';
import EN_BATTLE from '../i18n/en/battle.json';
import EN_UI from '../i18n/en/ui.json';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { cardPrints } from './card-prints';
import { contentHash } from './assets';

// Estimate line breaks in the card's own units at build time. Katagami's Latin advances come from
// the print renderer. Allow full ems for CJK glyphs and reserve space for punctuation and rounding.
function lines(text: string, column: number) {
  let used = 0, count = 1;
  for (const token of text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').match(/[\u2e80-\uffff]|[^\s\u2e80-\uffff]+|\s+/gu) ?? []) {
    const width = token.charCodeAt(0) >= 0x2e80 ? 1.06 : M.adv5(token) as number;
    if (used && used + width > column * 0.96 && token.trim()) {
      count++;
      used = 0;
    }
    used += width;
  }
  return count;
}

// Below the fixed headers the normal print holds seven lines. A site row's thumbnail narrows its
// column and adds a header. Choose the largest size that fits without reading layout in the browser.
function printSize(id: string, rule: string, moves: { feature: string; face?: unknown }[]) {
  const indices: number[] = env.face[id].idx;
  const rows = indices.map((i) => nth(moves, i));
  const height = 51.2 - 2.3 - (rows.length + 1) * 5.5 - rows.length * 0.8;
  for (const size of [4, 3.8, 3.6, 3.4, 3.2, 3, 2.8, 2.6]) {
    let count = lines(rule, 86.4 / size);
    for (const m of rows) {
      const caption = (m.face as { line?: string } | undefined)?.line;
      count += lines(caption ?? m.feature, (caption ? 71 : 86.4) / size);
    }
    if (count * size * 1.08 <= height) return size;
  }
  return 2.5;
}

// The synced power marker spells the range in English. Reuse Battle's compact numeric notation.
const hitRanges = (html: string) => html.replace(/<small>×(\d+) to (\d+)<\/small>/g, '<small>×$1-$2</small>');

export function cardIn(f: Fighter, code: string, opts: Record<string, unknown> = {}) {
  const l = L(code);
  if (l.en) return card(f, opts);
  const copy = l.c.cards[f.id as keyof typeof l.c.cards];
  const moves = f.moves.map((m, i) => {
    const name = l.cardName(m.name), feature = nth(copy.features, i, `${f.id} move`);
    if (!m.face || typeof m.face !== 'object') return { ...m, name, feature };
    // HackPrinceton's three site rows have a season and a short caption instead of the full feature.
    const site = nth(entry(cardCopy, code).sites, i, 'site caption');
    const season = nth(site, 0), line = nth(site, 1);
    return { ...m, name, feature, face: { ...m.face, season, line } };
  });
  const rule = ruleIn(f, code);
  const local = { ...f, moves, what: copy.what, ...(f.trait && { trait: { ...f.trait, name: l.cardName(f.trait.name), rule } }) };
  const size = printSize(f.id, rule, moves);
  const caption = [3.75, 3.5, 3.25, 3, 2.8].find((s) => lines(copy.what, 68.7 / s) <= 2) ?? 2.55;
  // The English typesetter keeps the last few words on one line using Latin advance widths.
  return hitRanges(card(local, opts))
    .replace('<div class="band">', `<div class="band" style="--copy:${size}cqw">`)
    .replace('<div class="what">', `<div class="what" style="--copy:${caption}cqw">`)
    .replace(/<span class="kw">([^<]*)<\/span>/g, '$1');
}

// a move row's phrase in the battle's words: <span data-t="<key>" data-a="n=95;stat=@stat.def">…</span> (rounds markup.js)
const MOVEWORD = /<span data-t="([\w.]+)"(?: data-a="([^"]*)")?>[^<]*<\/span>/g;

// one exact piece of a round's markup swapped for its translation: it must be there, so a changed round fails the build

/** A move's line as the card page and the sheet print it: its localized name in bold */
export function moveHtml(f: Fighter, i: number, code: string) {
  const mv = nth(f.moves, i, `${f.id} move`);
  if (L(code).en) return M.moveText(mv) as string;
  const l = L(code);
  const parts = l.move(f.id, i, '\u0000').split('\u0000');
  return `${esc(nth(parts, 0))}<b>${M.t(l.cardName(mv.name))}</b>${esc(nth(parts, 1, `${f.id} move ${i} {move}`))}`;
}

/** The lens's sheet for a card (markup.js sheet), its words in the language */
export function sheetIn(f: Fighter, code: string) {
  let h = sheet(f);
  if (L(code).en) return h;
  const l = L(code), where = `sheet ${f.id}`;
  if (f.what) h = swap(h, `<p class="swhat">${M.t(f.what)}</p>`, `<p class="swhat">${esc(whatIn(f, code))}</p>`, `i18n room: ${where}`);
  for (const x of factLines(f)) {
    const fact = entry(f.facts, x.key, `${f.id} fact`);
    // the figure and its unit; its stat's mark follows them in the summary (rounds markup.js sheet)
    h = swap(h, `<summary><b>${M.t(M.num(fact.value))}</b> <span class="unit">${M.t(M.unitOf(fact.value, fact.unit))}</span>`, `<summary><b>${esc(l.num(fact.value))}</b> <span class="unit">${esc(l.unit(fact.value, fact.unit ?? ''))}</span>`, `i18n room: ${where}`, 'some');
  }
  // the record's move rows (rounds markup.js moveRow, 12-20): each move's feature in the language, and its numbers in the
  // battle's own words for them (battle.json "tip." and "self."), which the rows name by key and values; the English a
  // row prints must be the battle's English, so a word either side renames stops the build here
  const tc = l.c.cards[f.id as keyof typeof l.c.cards] as { features?: string[] } | undefined;
  f.moves.forEach((mv, i) => {
    h = swap(h, `<b>${M.t(mv.name)}</b>`, `<b>${M.t(l.cardName(mv.name))}</b>`, `i18n room: ${where} name ${i}`);
    const tr = tc?.features?.[i];
    if (tr && tr !== mv.feature) h = swap(h, `<p class="mvf">${M.t(mv.feature)}</p>`, `<p class="mvf">${esc(tr)}</p>`, `i18n room: ${where} move ${i}`);
  });
  return swap(hitRanges(h), MOVEWORD, (_m, k: string, a = '') => {
    const args = Object.fromEntries(a.split(';').filter(Boolean).map((kv) => { const [x = '', v = ''] = kv.split('='); return [x, v]; }));
    const say = (w: Record<string, string>) => (key: string) => { const s = w[key]; if (typeof s !== 'string') throw new Error(`i18n room: ${where}: the battle has no ${key}`); return s; };
    const fillIn = (word: (key: string) => string) => l.fill(word(k), Object.fromEntries(Object.entries(args).map(([x, v]) => [x, v.startsWith('@') ? word(v.slice(1)) : v])));
    const en = fillIn(say(EN_BATTLE)), shown = _m.replace(/^<span[^>]*>|<\/span>$/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    if (en !== shown) throw new Error(`i18n room: ${where}: the row prints "${shown}" for ${k}, the battle "${en}"`);
    return `<span data-t="${k}"${a ? ` data-a="${esc(a)}"` : ''}>${esc(fillIn(say({ ...EN_BATTLE, ...l.battle })))}</span>`;
  }, `i18n room: ${where}`, 'some');
}

// English label or status line → its translation, by the rules in relabel.mjs, which the shim runs too
type Rule = [string, string];
export function labelRules(code: string): Rule[] {
  const rules = rulesOf(L(code).t) as Rule[];
  // every $1 or $L1 an output names is a group its pattern has: a missing one would print "undefined" in the shim
  for (const [re, out] of rules) {
    const groups = (new RegExp(`${re}|`).exec('') ?? []).length - 1;
    for (const m of out.matchAll(/\$L?(\d)/g)) if (+nth(m, 1) > groups) throw new Error(`i18n room: ${code} rule ${re} names group ${nth(m, 1)}`);
  }
  return rules;
}
const conj = new Map<string, { F: Intl.ListFormat; SEP: RegExp }>();
export function relabel(s: string, rules: Rule[], code: string) {
  let c = conj.get(code);
  if (!c) { const F = new Intl.ListFormat(L(code).lang, { type: 'conjunction' }); conj.set(code, (c = { F, SEP: splitter(F) })); }
  return tr(s, rules.map(([re, out]) => [new RegExp(re), out]), c.F, c.SEP);
}

/** A piece of the room's HTML (the wall, the deck, the pack, the dock, the lens) with its labels in the language */
export function roomIn(html: string, code: string) {
  if (L(code).en) return html;
  const t = L(code).t, rules = labelRules(code);
  html = html.replace(/ aria-label="([^"]*)"/g, (m, s) => { const r = relabel(s, rules, code); return r === null ? m : ` aria-label="${esc(r)}"`; });
  html = html.replace(/(<span class="sr" id="d-[\w-]+">)([^<]*)(<\/span>)/g, (m, a, s, b) => { const r = relabel(s, rules, code); return r === null ? m : `${a}${esc(r)}${b}`; });
  const words: [string, string][] = [
    ['Open Pack</span>', `${esc(t('home.openPack'))}</span>`],
    ['<span class="lab off">Team Full</span>', `<span class="lab off">${esc(t('home.teamFull'))}</span>`],
    ['Add To Team</span>', `${esc(t('home.addToTeam'))}</span>`],
    ['Remove</span>', `${esc(t('home.remove'))}</span>`],
    ['<span class="lab l-full">Team Full</span>', `<span class="lab l-full">${esc(t('home.teamFull'))}</span>`],
    ['<span class="lab l-over">Over Budget</span>', `<span class="lab l-over">${esc(t('home.overBudget'))}</span>`],
    ['<span class="t">Play</span>', `<span class="t">${esc(t('home.play'))}</span>`],
    ['<span class="t">Pick Three</span>', `<span class="t">${esc(t('home.pickThree'))}</span>`],
    ['<span>Visit</span>', `<span>${esc(t('home.visit'))}</span>`],
    // redesign A (12-11): the budget's unit, the dock's New Pack, the lens's Card Page and Swap In (rounds markup.js)
    ['<span class="unit">ink</span>', `<span class="unit">${esc(t('home.inkUnit'))}</span>`],
    ['New Pack</span>', `${esc(t('home.newPack'))}</span>`],
    ['Card Page</span>', `${esc(t('home.cardPage'))}</span>`],
    ['Swap In</span>', `${esc(t('home.swapIn'))}</span>`],
    // the lens's Source key (rounds markup.js), as the card page says it
    ['<span>Source</span>', `<span>${esc(t('card.source'))}</span>`],
    // the lens's Close key's tooltip (its aria-label is relabelled above)
    [' data-tip="Close" aria-keyshortcuts="Escape">', ` data-tip="${esc(t('home.close'))}" aria-keyshortcuts="Escape">`],
  ];
  for (const [from, to] of words) html = html.split(from).join(to);
  // "Pick {n}" round the live number a script rolls (a waiting Play's cards, round 5): the language's words go round the
  // same span, so the number stays the one node the scripts write
  const [before = '', after = ''] = t('home.nLeft', { n: '\u0000' }).split('\u0000');
  html = html.replace(/Pick (<span class="n" data-roll>\d*<\/span>)<\/span>/g, (_, n) => `${esc(before)}${n}${esc(after)}</span>`);
  // the dock's budget in words round the number gallery.js rolls (round 5b, rounds markup.js): "{n} of {budget} inks" in
  // the language's order (ko sets the budget first), so the number stays the one node the script writes
  const [gb = '', ga = ''] = t('home.gauge', { n: '\u0000', budget: '\u0001' }).split('\u0000');
  html = html.replace(/(<span class="gauge"[^>]*>)(<span class="n" data-roll>\d*<\/span>) of (\d+) inks<\/span>/g, (_, open, n, b) => `${open}${esc(gb.replace('\u0001', b))}${n}${esc(ga.replace('\u0001', b))}</span>`);
  return html;
}

/** A translated record as the shim ships it (the wall's js budget, 12-20, when the record grew to four move rows): each
 * move's receipt, which the page's own fighters.js holds, is a marker the shim fills from it (\u0001 and the move's
 * index), and a row's phrases drop the battle keys the client never reads */
export function packSheet(f: Fighter, h: string) {
  let i = 0;
  h = swap(h, /(<details class="mv"[^>]*>[\s\S]*?<code>)([^<]*)(<\/code><\/details>)/g, (_m, a: string, c: string, b: string) => {
    const mv = nth(f.moves, i, `${f.id} move`);
    if (c !== M.t(mv.receipt)) throw new Error(`i18n room: ${f.id} move ${i}'s receipt is not the one fighters.js holds`);
    return `${a}\u0001${i++}${b}`;
  }, `i18n room: pack ${f.id}`, f.moves.length);
  return h.replace(/<span data-t="[\w.]+"(?: data-a="[^"]*")?>/g, '<span>');
}

/** Each frame's English name (en/ui.json frameName, as design/frame-names.gen.js prints it) and its name in this
 * language, where they differ */
export function frameNames(code: string): Record<string, string> {
  const t = L(code).t;
  return Object.fromEntries(Object.entries(EN_UI.frameName).flatMap(([k, en]) => { const v = t(`frameName.${k}`); return v && v !== en ? [[en, v]] : []; }));
}

/** Each card's frames as [label, name] in this language (/<code>/frame-names.js): the rounds' design/frame-names.gen.js
 * with its names translated. gallery.js fetches it at idle and with the first lens (FRAMENAMES_SRC, Kevin 12-21: every
 * card has three frames or more), so the names never ride in the wall's first bytes */
export function frameNamesJs(code: string) {
  const ctx: { FRAMENAMES?: Record<string, [string, string][]> } = {};
  vm.runInNewContext(fs.readFileSync(path.join(process.cwd(), 'public/ex/design/frame-names.gen.js'), 'utf8'), ctx);
  const FT = frameNames(code), FN = ctx.FRAMENAMES || {};
  const out = Object.fromEntries(Object.entries(FN).map(([id, frs]) => [id, frs.map(([label, name]) => [label, FT[name] || name])]));
  return `/* kevinliu.studio, ${L(code).name}: each card's frames as [label, name] (src/lib/i18n-room.ts frameNamesJs) */\nglobalThis.FRAMENAMES=${JSON.stringify(out).replace(/</g, '\\u003c')};\n`;
}

/** A translated wall's records, one per card (/<code>/records.js): only the lens prints them, so the wall's own scripts
 * carry none. The page names the file (meta[name=records], so the build re-hashes it as the bytes it serves), and the
 * shim runs it once the page has loaded, or at the visitor's first press or key if that comes sooner */
export function recordsJs(code: string, fighters: Fighter[]) {
  const sheets = Object.fromEntries(fighters.map((f) => [f.id, packSheet(f, sheetIn(f, code))]));
  return `/* kevinliu.studio, ${L(code).name}: the lens's records in this language (src/lib/i18n-room.ts recordsJs) */
(globalThis.__klRecords||function(){})(${JSON.stringify(sheets)});
`;
}

/** The file a translated home page runs between markup.js and gallery.js (/<code>/gallery.js) */
export function galleryShim(code: string) {
  const l = L(code);
  const add = { add: l.t('home.addToTeam'), remove: l.t('home.remove'), full: l.t('home.addFull'), over: l.t('home.addOver') };
  return `/* kevinliu.studio, ${l.name}: the lens's sheets and the room's labels in this language (src/lib/i18n-room.ts) */
${cardPrints(code, 'pack')}(function(){var M=globalThis.MARKUP;if(!M)return;
/* src/lib/relabel.mjs, as written (bound to local names, so a bundler's renaming cannot reach the calls): a list splits on this language's joins too, so a rule that meets its own output (es and pt keep "Rival") gives it back unchanged */
var splitter=${splitter.toString()},tr=${tr.toString()};
var S=null,R=${JSON.stringify(labelRules(code))}.map(function(r){return[new RegExp(r[0]),r[1]]}),F=self.Intl&&Intl.ListFormat?new Intl.ListFormat(${JSON.stringify(l.lang)},{type:"conjunction"}):null,SEP=splitter(F);
/* the frames' names in this language (frameNamesJs), which gallery.js fetches at idle and with the first lens */
globalThis.FRAMENAMES_SRC=${JSON.stringify(`${l.p('/frame-names.js')}?v=${contentHash(frameNamesJs(code))}`)};
/* the records (recordsJs) come after the page has loaded; a record written in English before them (the lens's idle warm-up, or a lens
   opened first) is dropped and the open one written again (__sheetDrop, scripts/sync.mjs's patch to gallery.js) */
globalThis.__klRecords=function(x){S=x;var d=globalThis.__sheetDrop;if(d)d()};
var RQ=0;function rec(){if(RQ)return;RQ=1;removeEventListener("pointerdown",rec,true);removeEventListener("keydown",rec,true);var u=document.querySelector('meta[name="records"]');if(!u)return;var e=document.createElement("script");e.src=u.content;e.async=true;document.head.append(e)}
addEventListener("pointerdown",rec,true);addEventListener("keydown",rec,true);if(document.readyState==="complete")rec();else addEventListener("load",rec,{once:true});
var o=M.sheet;M.sheet=function(f,m,x){var h=S&&S[f.id];return h?h.replace(/\\u0001(\\d+)/g,function(_,i){return M.t(f.moves[i].receipt)}):o(f,m,x)};
/* the lens's art buttons take their names from printings.js (media.gen.js: Art, Alt art, Alt art 2) */
var A=${JSON.stringify({ Art: l.t('home.art'), 'Alt art': l.t('home.altArt') })},AN=${JSON.stringify(l.t('home.altArtN', { n: '\u0000' }))},PR=globalThis.PRINTINGS;if(PR&&PR.of){var po=PR.of;PR.of=function(id){var P=po.apply(PR,arguments);return P&&P.map(function(p){var m=/^Alt art (\\d+)$/.exec(p.name);return Object.assign({},p,{name:A[p.name]||(m?AN.split("\\u0000").join(m[1]):p.name)})})}}
/* gallery.js writes the lens's address as /cards/<id> and the wall's as /: in this language they are ${l.p('/cards/<id>')} and ${l.p('/')} */
var P=${JSON.stringify(l.p('/'))};["pushState","replaceState"].forEach(function(k){var f=history[k];history[k]=function(s,t,u){if(typeof u==="string"){if(/^\\/cards\\//.test(u))u=P+u;else if(/^\\/(?=[?#]|$)/.test(u))u=P+u.slice(1);else if(u.indexOf(P+"/")===0&&/^(?:[?#]|$)/.test(u.slice(P.length+1)))u=P+u.slice(P.length+1)}return f.call(history,s,t,u)}});Object.assign(M.ADD_LABEL,${JSON.stringify(add)});
/* and each node remembers what this script wrote and skips it, so even a rewrite that were not a fixed point could not loop */
var WA=new WeakMap(),WT=new WeakMap();
function fix(n){if(n.nodeType!==1)return;var a=n.getAttribute("aria-label");if(a&&WA.get(n)!==a){var r=tr(a,R,F,SEP);if(r!==null&&r!==a){WA.set(n,r);n.setAttribute("aria-label",r)}}}
/* gallery.js says the lines of one moment as one, joined by ". " (a pack's "Rival: ..." and "Pack: ..."): each line is translated on its own; no rule and no card title holds ". " */
function said(e){var s=e.textContent;if(!s||WT.get(e)===s)return;var ps=s.split(". "),hit=false,r=ps.map(function(p){var t=tr(p,R,F,SEP);if(t!==null&&t!==p){hit=true;return t}return p}).join(". ");if(hit&&r!==s){WT.set(e,r);e.textContent=r}}
/* Kit.toast (motion.js) writes its line and its action key as text: each is translated where it is written. A line's
   number (.n, the budget spent) stays its own span inside the translated words */
function toast(t){t.querySelectorAll(".toast-line,.toast-act>span").forEach(function(e){var s=e.textContent;if(!s||WT.get(e)===s)return;var r=tr(s,R,F,SEP);if(r===null||r===s)return;var n=e.querySelector(".n"),v=n&&n.textContent,i=-1;if(v)for(var j=r.indexOf(v);j>=0;j=r.indexOf(v,j+1)){var a=r.charAt(j-1),z=r.charAt(j+v.length);if(!(a>="0"&&a<="9")&&!(z>="0"&&z<="9")){i=j;break}}if(i<0){e.textContent=r}else{var k=document.createElement("span");k.className="n";k.textContent=v;e.replaceChildren(r.slice(0,i),k,r.slice(i+v.length))}WT.set(e,e.textContent)})}
function go(){new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="attributes")fix(m.target);else{var e=m.target.nodeType===1?m.target:m.target.parentElement,tt=e&&e.closest&&e.closest("#toast");if(tt){toast(tt);m.addedNodes.forEach(function(n){if(n.nodeType===1)fix(n)})}else if(e&&(e.id==="status"||e.id==="ins-status"))said(e);else m.addedNodes.forEach(function(n){if(n.nodeType===1){fix(n);n.querySelectorAll&&n.querySelectorAll("[aria-label]").forEach(fix)}})}})}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-label"]})}
if(document.body)go();else document.addEventListener("DOMContentLoaded",go)})();
`;
}
export { contentHash as shimHash } from './assets';

/** The wall's star counts for the lens (src/scripts/stars.js, read from <script type="application/json" id="stars">): each
 * card's build count and the day it was read, which the lens prints over the rounds' snapshot until the live count
 * comes, and the unit in this language for one star and for more */
export function starsConfig(code: string) {
  const l = L(code);
  const bake = Object.fromEntries(fighters.flatMap((f) => { const r = f.facts['reach']; return r && typeof r.value === 'number' ? [[f.id, [r.value, dayOfReceipt(r.receipt) ?? '']]] : []; }));
  return JSON.stringify({ one: l.unit(1, 'GitHub stars'), many: l.unit(2, 'GitHub stars'), bake }).replace(/</g, '\\u003c');
}
