// The Machine view's forms: what an agent reads at each spot of a page, built from the same data as the twins
// (twins.ts) so a region's machine form and the .md endpoint never disagree. Each form nests in the real element it
// describes; machine.css swaps them in place, so they share its box at every width.
import { fighters, rules, repoOf, type Fighter } from './cards';
import { projectIn, cardPath, cardParts, host } from './twins';
import { workType } from './schema';
import { PREVIOUS } from './site';
import { L, DEFAULT } from '../i18n';
import { linkify } from './linkify.mjs';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// a value breaks only after a path's slashes and hyphens, before its dots (so .md stays whole), or between a type's
// words (Communication|Application)
const breaks = (s: string) => esc(s).replace(/([/-])(?=.)/g, '$1<wbr>').replace(/(.)\./g, '$1<wbr>.').replace(/([a-z])([A-Z])/g, '$1<wbr>$2');

export type Field = { k: string; v: string; href?: string; live?: string };

/** A terminal frame drawn in box-drawing characters at the size of the box it sits in (machine.css .bx). */
export const BX = '<i class="mx bx" aria-hidden="true"><i></i><i></i></i>';

/** A card's number and id, the label its frame carries */
export const cardLabel = (f: Fighter) => `${String(fighters.indexOf(f) + 1).padStart(2, '0')} ${f.id}`;

/** A card's record: its place, addresses, schema type and its row of the home twin's table (its number and id are on
 *  the frame); `full` adds the rest of the twin's numbers and the source, for the card's own page. */
export function cardRecord(f: Fighter, { full = false, code = DEFAULT } = {}): Field[] {
  const p = cardPath(f, code);
  const t = workType(f);
  const live = projectIn(f, code);
  const repo = repoOf(f); // a public repository only, as the twin prints it
  return [
    { k: 'page', v: p, href: p },
    { k: 'markdown', v: `${p}.md`, href: `${p}.md` },
    { k: '@type', v: t.type },
    ...(t.category ? [{ k: 'category', v: t.category }] : []),
    { k: 'year', v: String(f.year) },
    { k: 'disciplines', v: f.disciplines.map((d) => L(code).disc(d)).join(', ') },
    { k: 'inks', v: String(f.cost) },
    { k: 'health', v: String(f.stats.hp) },
    ...(full ? [{ k: 'attack', v: String(f.stats.atk) }, { k: 'defence', v: String(f.stats.def) }, { k: 'speed', v: String(f.stats.spd) }] : []),
    ...(f.trait ? [{ k: 'trait', v: L(code).cardName(f.trait.name) }] : []),
    ...(live ? [{ k: 'live', v: host(live), href: live }] : []),
    ...(full && repo ? [{ k: 'source', v: host(repo), href: repo }] : []),
  ];
}

/** The deck: where it goes. The pack: what it fills, under which budget, from which seed (gallery.js fills the seed). */
export const deckRecord = (): Field[] => [{ k: 'href', v: host(PREVIOUS) }, { k: 'target', v: '_blank' }];
/** The pack's record. Its keys are the control's own: the wall's pack tile is a button (Enter, Space); the dock's Pack
 *  key answers N from anywhere on the wall (aria-keyshortcuts) as well. */
export const packRecord = (code = DEFAULT, inDock = false): Field[] => [
  { k: 'team', v: L(code).t('twin.teamCards', { n: rules.team.size }) },
  { k: 'budget', v: L(code).t('twin.budgetInks', { n: rules.team.budget }) },
  { k: 'seed', v: '', live: 'seed' },
  { k: 'keys', v: inDock ? 'N, Enter, Space' : 'Enter, Space' },
];

/** A record as markup: a frame with its label, the art as text in the card's colour (`cols` characters wide, set to
 *  the record's width: machine.css --w, at Katagami Mono's 0.625 em advance), a large title over key: value lines.
 *  Links only where the host is not itself a control. */
export function recordHtml(title: string, fields: Field[], { links = true, label = '', art = '', cols = 40, color = '' } = {}) {
  const line = (x: Field) => {
    const v = links && x.href ? `<a href="${esc(x.href)}"${/^https?:/.test(x.href) ? ' rel="noopener"' : ''}>${breaks(x.v)}</a>` : breaks(x.v);
    return `<span class="f"><span class="k">${esc(x.k)}:</span> <span class="v"${x.live ? ` data-live="${x.live}"` : ''}>${v}</span></span>`;
  };
  const head = `${BX}${label ? `<span class="lb">${esc(label)}</span>` : ''}${art ? `<span class="art" aria-hidden="true" style="--w:${cols * 0.625}${color ? `;--c:${esc(color)}` : ''}">${esc(art)}</span>` : ''}`;
  return `<span class="mx rec">${head}<span class="t">${esc(title)}</span>${fields.map(line).join('')}</span>`;
}

/** Markdown source as markup: its marks (#, -, **, `) quieter than its words, its bare addresses as links (linkify.mjs:
 * a full stop, comma or CJK text after an address is not part of it). */
export function mdHtml(s: string) {
  return linkify(esc(s), ' rel="noopener"')
    .replace(/^(#{1,3} |- |\| )/gm, '<span class="mk">$1</span>')
    .replace(/\*\*|`/g, '<span class="mk">$&</span>');
}

/** A card's Markdown twin as the blocks its page shows (twins.ts cardParts). */
export function cardBlocks(f: Fighter, code = DEFAULT) {
  const p = cardParts(f, code);
  return { line: p.line, links: p.links.join('\n'), facts: p.facts, trait: p.trait, moves: p.moves, related: p.related, posts: p.posts, pinned: p.pinned };
}
