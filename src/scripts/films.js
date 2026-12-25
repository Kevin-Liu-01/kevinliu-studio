// /launches: each film's own player keys (Launches.astro #film-bar), in place of the browser's. One film plays at a time.
const bar = /** @type {HTMLTemplateElement} */ (document.getElementById('film-bar'));
const clock = (/** @type {number} */ s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function player(/** @type {HTMLElement} */ box) {
  const video = box.querySelector('video');
  box.append(bar.content.cloneNode(true));
  const slider = box.querySelector('input'), time = box.querySelector('.ftime');
  const [play, sound] = box.querySelectorAll('.fbar button');
  const words = { play: play.ariaLabel, pause: play.dataset.pause };
  document.addEventListener('site:language', ({ detail }) => {
    detail.translate(box.querySelector('.fbar'), bar.content.querySelector('.fbar'));
    words.play = play.ariaLabel;
    words.pause = play.dataset.pause;
    if (!video.paused) play.ariaLabel = words.pause;
  });
  const length = () => video.duration || Number(video.dataset.seconds);
  let frame = 0, rest = 0;

  const draw = () => {
    const at = video.currentTime, all = length();
    slider.max = String(all);
    slider.value = String(at);
    slider.style.setProperty('--at', String(at / all));
    const text = `${clock(at)} / ${clock(all)}`;
    if (time.textContent !== text) slider.setAttribute('aria-valuetext', time.textContent = text);
  };
  const run = () => { draw(); frame = requestAnimationFrame(run); };
  const wake = () => {
    box.removeAttribute('data-idle');
    clearTimeout(rest);
    if (!video.paused) rest = setTimeout(() => box.setAttribute('data-idle', ''), 2400);
  };
  const seek = (/** @type {number} */ to) => { video.currentTime = Math.max(0, Math.min(length(), to)); draw(); };
  const act = {
    play: () => { if (video.paused) video.play().catch(() => {}); else video.pause(); },
    sound: () => { video.muted = !video.muted; },
    full: () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
      else /** @type {any} */ (video).webkitEnterFullscreen?.(); // an iPhone only opens its own full screen
    },
  };

  const turned = () => {
    const on = !video.paused;
    box.toggleAttribute('data-playing', on);
    play.ariaLabel = on ? words.pause : words.play;
    cancelAnimationFrame(frame);
    if (on) run(); else draw();
    wake();
  };
  for (const type of ['play', 'pause', 'ended']) video.addEventListener(type, turned);
  for (const type of ['loadedmetadata', 'seeked']) video.addEventListener(type, draw);
  video.addEventListener('volumechange', () => {
    box.toggleAttribute('data-muted', video.muted);
    sound.ariaPressed = String(!video.muted);
  });
  slider.addEventListener('input', () => seek(Number(slider.value)));
  // a tap on the picture shows hidden keys first; a mouse has already shown them by moving
  let hidden = false;
  box.addEventListener('pointerdown', () => { hidden = box.hasAttribute('data-idle'); wake(); });
  box.addEventListener('pointermove', wake);
  box.addEventListener('focusin', wake);
  box.addEventListener('click', (e) => {
    const key = /** @type {HTMLElement} */ (e.target).closest('button');
    if (key) act[key.dataset.do]?.();
    else if (e.target === video && !hidden) act.play();
  });
  box.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const on = /** @type {HTMLElement} */ (e.target);
    if (e.key === ' ' && !on.closest('button')) act.play();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') seek(video.currentTime + (e.key === 'ArrowLeft' ? -5 : 5));
    else if (e.key === 'm') act.sound();
    else if (e.key === 'f') act.full();
    else return;
    wake();
    e.preventDefault();
  });
  draw();
  return { start: () => { video.play().catch(() => {}); play.focus({ preventScroll: true }); }, draw };
}

/** @type {WeakMap<Element, ReturnType<typeof player>>} */
const players = new WeakMap();
function start(/** @type {HTMLElement} */ box) {
  if (!players.has(box)) {
    box.querySelector('.fplay').remove();
    players.set(box, player(box));
  }
  players.get(box).start();
}
for (const first of document.querySelectorAll('.fplay')) first.addEventListener('click', (e) => { e.stopPropagation(); start(first.parentElement); }, { once: true });

// a reel: a film picked from the list plays on the reel's screen, under its own caption
for (const reel of document.querySelectorAll('.reel')) {
  const rows = [...reel.querySelectorAll('.list a')], video = reel.querySelector('video');
  document.addEventListener('site:language', () => {
    const row = rows.find(link => link.hasAttribute('aria-current'));
    if (!row) return;
    video.ariaLabel = row.dataset.name;
    reel.querySelector('figcaption').replaceChildren(row.parentElement.querySelector('template').content.cloneNode(true));
  });
  reel.querySelector('.list').addEventListener('click', (/** @type {MouseEvent} */ e) => {
    const row = /** @type {HTMLAnchorElement} */ (/** @type {HTMLElement} */ (e.target).closest('a'));
    if (!row || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!row.hasAttribute('aria-current')) {
      for (const r of rows) r.toggleAttribute('aria-current', false);
      row.setAttribute('aria-current', 'true');
      video.poster = row.dataset.poster;
      video.dataset.seconds = row.dataset.seconds;
      video.ariaLabel = row.dataset.name;
      video.src = row.href;
      reel.querySelector('figcaption').replaceChildren(row.parentElement.querySelector('template').content.cloneNode(true));
    }
    start(video.parentElement);
    const { top, bottom } = video.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) video.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}
document.addEventListener('play', (e) => {
  for (const v of document.querySelectorAll('.fv video')) if (v !== e.target) v.pause();
}, true);
