// The state a visitor's choices leave behind, shared by this site's inline scripts and the rounds' scripts: the
// localStorage keys, and the one rule for whether sound is wanted. The rounds' copies (gallery.js setMode and
// setPaused, sound.js KEY and preference()) must say the same, so scripts/architecture.test.mjs reads them.
export const KEY = { mode: 'ill-mode', pause: 'ill-pause', sound: 'kevin-liu-studio:sound', theme: 'kl-theme', wall: 'kl:wall' };

// sound is wanted when the visitor turned it on, or did not turn it off (no choice, an unknown value, or storage that
// cannot be read) and does not ask for reduced motion: sound.js preference(), case for case (scripts/state.test.mjs);
// as an expression a page's inline script runs
export const SOUND_WANTED = `(function(){var k=null;try{k=localStorage.getItem(${JSON.stringify(KEY.sound)})}catch(e){}return k==="on"||k!=="off"&&!(self.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)})()`;
