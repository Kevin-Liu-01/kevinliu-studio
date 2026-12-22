// Load the combat renderer only for a requested preview. A tap pins one
// animation at a time, while hover owns it only until the pointer leaves.
const list = document.querySelector('.cp-moves');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const quiet = () => reduced.matches || document.documentElement.hasAttribute('data-paused');
let live, held;
function stop() {
  if (!live) return;
  live.clear?.();
  live.stage.remove();
  live.button.setAttribute('aria-pressed', 'false');
  live = held = null;
}
async function play(button) {
  if (live?.button === button) return;
  stop();
  const stage = document.createElement('span');
  stage.className = 'move-stage';
  stage.setAttribute('aria-hidden', 'true');
  const entry = (live = { button, stage });
  try {
    const [{ loopSample }, { sprite }] = await Promise.all([import('../battle/scene.js'), import('../battle/sprites.js')]);
    if (entry !== live) return;
    const id = button.dataset.project;
    const rival = id === 'jarhead' ? 'claude-of-tanks' : 'jarhead';
    stage.innerHTML = ['player', 'rival']
      .map(
        (side) =>
          `<span class="sprite-pair" data-side="${side}">${sprite({ id: side === 'player' ? id : rival }, side)}</span>`,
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
    button.append(stage);
    const move = JSON.parse(button.dataset.move);
    entry.clear = loopSample(stage, id, move, 600, quiet);
  } catch {
    if (entry === live) stop();
  }
}
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) if (!entry.isIntersecting && entry.target === live?.button) stop();
});
for (const button of list.querySelectorAll('.mv')) {
  observer.observe(button);
  button.onclick = () => {
    if (held === button) return stop();
    play(button);
    held = button;
    button.setAttribute('aria-pressed', 'true');
  };
  button.parentElement.onpointerenter = (e) => {
    if (!held && e.pointerType === 'mouse' && !quiet()) play(button);
  };
  button.parentElement.onpointerleave = () => {
    if (!held && live?.button === button) stop();
  };
}
new MutationObserver(stop).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-mode', 'data-paused'],
});
reduced.addEventListener('change', stop);
addEventListener('pagehide', stop);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
