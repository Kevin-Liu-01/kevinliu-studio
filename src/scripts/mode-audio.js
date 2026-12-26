// Both masters have the relay at 8 ms, then the tube. Keep the pair inside
// this on-demand player so choosing a direction never needs another fetch.
import on from '../audio/crt-on.mp3?inline';
import off from '../audio/crt-off.mp3?inline';

const speaker = document.getElementById('sound');
const enabled = () => speaker.getAttribute('aria-pressed') === 'true' && !document.hidden;
let active;

function stop() {
  active?.();
  active = null;
}

new MutationObserver(() => { if (!enabled()) stop(); })
  .observe(speaker, { attributes: true, attributeFilter: ['aria-pressed'] });
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
addEventListener('pagehide', stop);

function sample(url) {
  // Decode ahead on the gallery's existing output. The first touch can
  // precede its unlock. In that case play the inline media in the gesture
  // itself, without waiting on a decoder or starting a second context.
  let pcm, decoding, clip;
  function prepare(ctx) {
    if (!ctx || decoding) return;
    decoding = true;
    const bytes = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
    ctx.decodeAudioData(bytes.buffer).then(data => { pcm = data; }).catch(() => {});
  }
  const ctx = self.Sound?.context;
  if (ctx) prepare(ctx);
  else clip = new Audio(url);

  return () => {
    const output = self.Sound?.context;
    if (!pcm || output?.state !== 'running') {
      prepare(output);
      clip ??= new Audio(url);
      clip.currentTime = 0;
      active = () => clip.pause();
      clip.play().catch(() => {});
      return;
    }
    const source = output.createBufferSource();
    source.buffer = pcm;
    const volume = output.createGain();
    source.connect(volume).connect(output.destination);
    const fade = () => {
      volume.gain.setTargetAtTime(0, output.currentTime, .002);
      source.stop(output.currentTime + .008);
    };
    source.onended = () => {
      if (active === fade) active = null;
      source.disconnect();
      volume.disconnect();
    };
    source.start();
    active = fade;
  };
}

const sounds = { human: sample(off), machine: sample(on) };

export function play(mode, at) {
  // An on-demand import can finish after a mute or navigation.
  if (!mode || !enabled() || performance.now() - at > 140) return;
  try {
    stop();
    sounds[mode]();
  } catch { /* Audio can be unavailable. Never interrupt the mode change. */ }
}
