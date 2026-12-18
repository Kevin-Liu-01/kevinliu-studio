// The battle's sound: the site's own player (/sound/sound.js) with its battle slice (manifest.battle.json), loaded after
// the first frame. Its manifest, cues and theme are fetched only at the visitor's first press (no resumeAtLoad: the
// player catches that gesture itself and starts the theme the battle asked for). It follows the site's sound setting (localStorage 'kevin-liu-studio:sound', shared with the wall),
// is off by default under reduced motion, and only sounds for the battle the visitor started. Every call is safe
// before it loads or when it fails: the battle never waits on sound.
let S = null;

// the player is the site's public file, loaded at run time by a module script of its own, never bundled (a bundler
// would try to resolve it)
function player() {
  return new Promise((resolve, reject) => {
    const done = (e) => { removeEventListener('bt-sound', done); if (e.detail) resolve(e.detail); else reject(new Error('sound')); };
    addEventListener('bt-sound', done);
    const s = document.createElement('script');
    s.type = 'module';
    s.textContent = "import('/sound/sound.js').then((m) => dispatchEvent(new CustomEvent('bt-sound', { detail: m })), () => dispatchEvent(new CustomEvent('bt-sound', { detail: null })));";
    document.head.append(s);
  });
}

export function initSound(mode, toggle) {
  return player().then((m) => {
    S = m.Sound ?? m.default;
    S.init({ manifest: '/sound/manifest.battle.json', page: 'battle', groups: ['battle', mode, `music:mus.${mode}`] });
    if (toggle) S.bindToggle(toggle);
    return S;
  }).catch(() => null);
}
export function sfx(cue, opts) { try { S?.play(cue, opts); } catch { /* sound is never load-bearing */ } }
export function music(cue, opts) { try { S?.music?.(cue, opts ?? { fade: 1200 }); } catch { /* */ } }
export function stopMusic() { try { S?.stop?.('music'); } catch { /* */ } }
export function setGroups(mode) { try { S?.load?.(mode); S?.load?.(`music:mus.${mode}`); } catch { /* */ } }
