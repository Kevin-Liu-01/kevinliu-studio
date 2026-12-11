// The card room's English labels and status lines, rewritten in another language: the one rewrite the build applies to
// the room's HTML (i18n-room.ts roomIn) and the translated home's shim applies as gallery.js writes (galleryShim, which
// inlines `tr` and `splitter` below from their source, so the Node test of these functions tests the shim too).
// Plain functions with no outside names, written so their source runs as it is in a browser.
//
// A rewrite must be a fixed point: the shim's observer sees its own writes, so tr(tr(s)) is null or tr(s). A list
// ("a, b and c") is therefore split on the language's own joins as well as English's: es keeps "Rival", so
// "Rival: a, b y c" meets the Rival rule again and must come out unchanged (scripts/relabel.test.mjs).

/**
 * The pattern a list is split on: English's ", " and " and ", and every join the language's list format writes.
 * @param {{ formatToParts(xs: string[]): { type: string, value: string }[] } | null} F the language's Intl.ListFormat
 * @returns {RegExp}
 */
export function splitter(F) {
  var joins = [', ', ' and '];
  if (F) [['a', 'b'], ['a', 'b', 'c']].forEach(function (xs) {
    F.formatToParts(xs).forEach(function (p) { if (p.type === 'literal' && joins.indexOf(p.value) < 0) joins.push(p.value); });
  });
  joins.sort(function (a, b) { return b.length - a.length; });
  return new RegExp(joins.map(function (j) { return j.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'));
}

/**
 * English label `s` in the language, or null when no rule matches. `R` holds [pattern, output] pairs, the first that
 * matches wins; in the output `$1` is a group as written and `$L1` a list of card names joined again by `F`.
 * @param {string} s @param {[RegExp, string][]} R @param {{ format(xs: string[]): string } | null} F @param {RegExp} SEP
 * @returns {string | null}
 */
export function tr(s, R, F, SEP) {
  for (var i = 0; i < R.length; i++) {
    var m = R[i][0].exec(s);
    if (!m) continue;
    var g = /** @type {RegExpExecArray} */ (m);
    return R[i][1].replace(/\$L(\d)/g, function (_, k) { var p = String(g[+k]).split(SEP); return F ? F.format(p) : p.join(', '); }).replace(/\$(\d)/g, function (_, k) { return String(g[+k]); });
  }
  return null;
}

/**
 * The rules, in order: an English label or status line as the rounds' scripts write it, and its translation through
 * `t` (the language's ui.json). `$1` is a group as written; `$L1` a list of card names ("a, b and c").
 * @param {(key: string, vars?: Record<string, string>) => string} t @returns {[string, string][]}
 */
export function rulesOf(t) {
  /** @param {string} n */
  const card = (n) => t(n === '1' ? 'home.cardInk' : 'home.cardInks', { title: '$1', n });
  return [
    ['^(.+), 1 ink, in your team$', t('home.inYourTeam', { label: card('1') })],
    ['^(.+), 1 ink, in their team$', t('home.inTheirTeam', { label: card('1') })],
    ['^(.+), 1 ink$', card('1')],
    ['^(.+), (\\d+) inks, in your team$', t('home.inYourTeam', { label: card('$2') })],
    ['^(.+), (\\d+) inks, in their team$', t('home.inTheirTeam', { label: card('$2') })],
    ['^(.+), (\\d+) inks$', card('$2')],
    ['^Remove (.+)$', t('home.removeCard', { title: '$1' })],
    ['^Fill Team, Slot (\\d+)$', t('home.fillSlot', { n: '$1' })],
    ['^(\\d+) of (\\d+) inks$', t('home.gauge', { n: '$1', budget: '$2' })],
    ['^Open Pack, Team Full$', t('home.openPackFull')],
    ['^Open Pack: Team Full$', t('home.refused', { title: t('home.openPack'), why: t('home.teamFull') })],
    ['^Open Pack$', t('home.openPack')],
    ['^Play, Pick Three$', t('home.playPickThree')],
    ['^Play, (.+) Not In The Battle Yet$', t('home.playHeld', { list: '$L1' })],
    // redesign A (12-11): a waiting Play says what the budget leaves, the dock's Pack key turns New Pack once used, the
    // lens gains Card Page and Swap In, and the toast offers Undo
    ['^Play, (\\d+) left$', `${t('home.play')}, ${t('home.nLeft', { n: '$1' })}`],
    ['^(\\d+) left$', t('home.nLeft', { n: '$1' })],
    ['^New Pack$', t('home.newPack')],
    ['^New team$', t('home.newTeam')],
    ['^Card Page$', t('home.cardPage')],
    ['^Swap In$', t('home.swapIn')],
    ['^Undo$', t('home.undo')],
    ['^Play$', t('home.play')],
    ['^Add To Team, Team Full$', t('home.addFull')],
    ['^Add To Team, Over Budget$', t('home.addOver')],
    ['^Add To Team$', t('home.addToTeam')],
    ['^(.+) joined your team, (\\d+) of (\\d+) inks$', t('home.joined', { title: '$1', n: '$2', budget: '$3' })],
    ['^(.+) left your team, (\\d+) of (\\d+) inks$', t('home.left', { title: '$1', n: '$2', budget: '$3' })],
    ['^(.+) left your team$', t('home.leftTeam', { title: '$1' })],
    ['^Rival: (.+)$', t('home.rivalDealt', { list: '$L1' })],
    ['^Pack: (.+), (\\d+) of (\\d+) inks$', t('home.packDealt', { list: '$L1', n: '$2', budget: '$3' })],
    ['^Pack: (.+)$', t('home.packOnly', { list: '$L1' })],
    // redesign A (12-11): the toast's lines (Kit.toast in gallery.js: the budget as "5 / 7 ink"), a swap's status line,
    // the Swap In rows and an over-budget Add To Team; after the Pack rules, which their patterns would also meet
    ['^(.+) joined your team, (\\d+) / (\\d+) ink$', t('home.joined', { title: '$1', n: '$2', budget: '$3' })],
    ['^(.+) joined your team, (.+) left, (\\d+) of (\\d+) inks$', `${t('home.leftTeam', { title: '$2' })}. ${t('home.joined', { title: '$1', n: '$3', budget: '$4' })}`],
    ['^(.+), (\\d+) / (\\d+) ink$', `$L1, $2 / $3 ${t('home.inkUnit')}`],
    ['^Add To Team, (\\d+) ink left$', `${t('home.addToTeam')}, ${t('home.nLeft', { n: `$1 ${t('home.inkUnit')}` })}`],
    ['^(.+), (\\d+) of (\\d+) inks$', `$1, ${t('home.gauge', { n: '$2', budget: '$3' })}`],
    ['^(.+): Team Full$', t('home.refused', { title: '$1', why: t('home.teamFull') })],
    ['^(.+): Over Budget$', t('home.refused', { title: '$1', why: t('home.overBudget') })],
    ['^(.+) are not in the battle yet$', t('home.notYetMany', { list: '$L1' })],
    ['^(.+) is not in the battle yet$', t('home.notYetOne', { list: '$L1' })],
    ['^Health (\\d+), Reach (\\d+), Proof (\\d+), Pace (\\d+)$', t('home.statsSr', { hp: '$1', atk: '$2', def: '$3', spd: '$4' })],
    ['^Teams$', t('home.teams')],
    ['^Rival$', t('home.rival')],
    ['^Card$', t('home.card')],
    ['^Close$', t('home.close')],
    ['^Art$', t('home.art')],
    ['^Frame$', t('home.frame')],
    // sound.js names its key at run time
    ['^Sound$', t('frame.sound')],
  ];
}
