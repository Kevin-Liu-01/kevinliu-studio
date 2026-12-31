// The duel's sound: the site's own player (/sound/sound.js) with the battle's slice (manifest.battle.json), and each
// card's own kit (`card:<id>`: its entrance, its moves, its knock-out). Nothing is fetched before the visitor's first press,
// it follows the site's sound setting, and it is off by default under reduced motion (the player's own rules). Every call
// is safe before it loads or when it fails: the duel never waits on sound.
let S = null;

function player() {
  return new Promise((resolve, reject) => {
    const done = (e) => { removeEventListener('duel-sound', done); if (e.detail) resolve(e.detail); else reject(new Error('sound')); };
    addEventListener('duel-sound', done);
    const s = document.createElement('script');
    s.type = 'module';
    s.textContent = "import('/sound/sound.js').then((m) => dispatchEvent(new CustomEvent('duel-sound', { detail: m })), () => dispatchEvent(new CustomEvent('duel-sound', { detail: null })));";
    document.head.append(s);
  });
}
export function initSound(toggle) {
  return player().then((m) => {
    S = m.Sound ?? m.default;
    // opening the audio output holds the page about a quarter of a second: spend it while the battle loads, not on the first move
    S.init({ manifest: '/sound/manifest.battle.json', page: 'battle', resumeAtLoad: true, groups: ['battle', 'arena', 'music:mus.arena'] });
    if (toggle) S.bindToggle(toggle);
    return S;
  }).catch(() => null);
}
let kits = /** @type {string[]} */ ([]);
/** The cards in this battle: their kits load (after the first press) so their own sounds are ready, and the last battle's are let go. */
export function cards(ids) { try { for (const id of kits) if (!ids.includes(id)) S?.unload?.(`card:${id}`); kits = [...ids]; for (const id of ids) S?.load?.(`card:${id}`); } catch { /* */ } }
export function sfx(cue, opts) { try { S?.play(cue, opts); } catch { /* sound is never load-bearing */ } }
/** A card's own cue when it has one, else the general one. */
export function sig(card, what, fallback, opts) {
  try { if (!S?.play(`sig.${card}.${what}`, opts)) sfx(fallback, opts); } catch { sfx(fallback, opts); }
}
export function music(cue, opts) { try { S?.music?.(cue, opts ?? { fade: 1200 }); } catch { /* */ } }
export function stopMusic() { try { S?.stop?.('music'); } catch { /* */ } }
