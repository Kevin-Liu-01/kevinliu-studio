// The player defers the manifest, audio context and decodes until the first gesture.
export async function connect(url, button) {
  const { default: sound } = await import(/* @vite-ignore */ new URL(url, location.origin).href);
  const label = button.getAttribute('aria-label');
  // Request individual cues and the selected track when played, not entire sound banks.
  sound.init({ manifest: '/sound/manifest.battle.json', page: 'battle' });
  sound.bindToggle(button);
  button.setAttribute('aria-label', label);
  return sound;
}
