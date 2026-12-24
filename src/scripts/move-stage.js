// One battle preview at a time, on a card's page and in the wall's lens. The combat renderer and the two fighters load
// at the first one asked for, so neither page carries them.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const quiet = () => reduced.matches || document.documentElement.hasAttribute('data-paused');
let live;
export const playing = () => live?.host;
export function stop() {
  if (!live) return;
  live.clear?.();
  live.stage.remove();
  live = undefined;
}
export async function play(host, project, move) {
  if (live?.host === host) return;
  stop();
  const stage = document.createElement('span');
  stage.className = 'move-stage';
  stage.setAttribute('aria-hidden', 'true');
  const entry = (live = { host, stage });
  try {
    const [{ loopSample }, { sprite }] = await Promise.all([import('../battle/scene.js'), import('../battle/sprites.js')]);
    if (entry !== live) return;
    const rival = project === 'jarhead' ? 'claude-of-tanks' : 'jarhead';
    stage.innerHTML = ['player', 'rival']
      .map(
        (side) =>
          `<span class="sprite-pair" data-side="${side}">${sprite({ id: side === 'player' ? project : rival }, side)}</span>`,
      )
      .join('');
    await Promise.all(
      [...stage.querySelectorAll('.figure')].map((el) => {
        const image = new Image();
        image.src = el.dataset.src;
        return image.decode();
      }),
    );
    if (entry !== live) return;
    host.append(stage);
    entry.clear = loopSample(stage, project, move, 600, quiet);
  } catch {
    if (entry === live) stop();
  }
}
// what ends a preview on either page: motion paused or reduced, the Machine view, a hidden tab, leaving
export function whenOver(end) {
  new MutationObserver(end).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-paused'] });
  reduced.addEventListener('change', end);
  addEventListener('pagehide', end);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) end();
  });
}
