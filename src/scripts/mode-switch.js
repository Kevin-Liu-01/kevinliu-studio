// Keep the page's existing mode buttons responsible for the saved
// preference, accessible state, keyboard focus and the gallery renderer.
export function installModeSwitch(still) {
  const root = document.documentElement;
  const tracks = document.querySelectorAll('.mode-switch');
  if (!tracks.length) return;
  if (new URLSearchParams(location.search).has('reduced')) root.dataset.reduced = '';
  let lastPower = -Infinity;
  let burst;

  // Start loading on approach, including the phone's More button. The
  // switch always commits immediately, even with sound blocked or offline.
  let play, pending;
  function sound(mode, at) {
    if (!document.querySelector('#sound[aria-pressed=true]')) return;
    if (play) return play(mode, at);
    if (mode) pending = at;
    import('./mode-audio.js').then(player => {
      play = player.play;
      if (at === pending) play(mode, at);
    }).catch(() => {});
  }
  const prepare = () => sound();
  for (const key of document.querySelectorAll('.mode-switch, #more, [data-mode-go]')) {
    key.addEventListener('pointerenter', prepare);
    key.addEventListener('focusin', prepare);
  }

  function power(mode, event) {
    const now = performance.now();
    if (event.isTrusted) sound(mode, now);
    burst?.remove();
    if (still() || root.hasAttribute('data-paused') || matchMedia('(forced-colors: active)').matches) return;
    // Rapid toggles still switch immediately, without repeated bright flashes.
    if (mode === 'machine') {
      if (now - lastPower < 700) return;
      lastPower = now;
    }
    const fx = document.createElement('div');
    fx.className = mode === 'machine' ? 'mode-fx on' : 'mode-fx off';
    fx.setAttribute('aria-hidden', 'true');
    const clear = () => {
      fx.remove();
      if (burst === fx) burst = null;
    };
    fx.addEventListener('animationend', clear, { once: true });
    fx.addEventListener('animationcancel', clear, { once: true });
    burst = fx;
    document.body.append(fx);
  }

  // Capture before either page listener commits. Loading a saved mode,
  // restoring history and changing languages never trigger the flash.
  document.addEventListener('click', e => {
    const key = e.target.closest?.('[data-mode-go]');
    if (key && key.dataset.modeGo !== root.dataset.mode) power(key.dataset.modeGo, e);
  }, true);

  for (const track of tracks) {
    const thumb = track.querySelector('.mode-thumb');
    const ink = track.querySelector('.mode-ink');
    const choose = (machine, e) => {
      const mode = machine ? 'machine' : 'human';
      if (mode === root.dataset.mode) return;
      power(mode, e);
      track.querySelector(`[data-mode-set="${mode}"]`).click();
    };
    let drag, suppress = false;
    track.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      choose(e.key === 'ArrowRight' || e.key === 'ArrowDown', e);
    });
    track.addEventListener('click', e => {
      if (!e.isTrusted) return;
      const key = e.target.closest('[data-mode-set]');
      if (suppress && e.detail) {
        suppress = false;
        e.preventDefault();
        e.stopPropagation();
      } else if (key && key.dataset.modeSet !== root.dataset.mode) {
        power(key.dataset.modeSet, e);
      } else {
        // A press on the thumb itself also toggles the switch.
        e.stopPropagation();
        choose(root.dataset.mode !== 'machine', e);
      }
    });
    track.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      suppress = false;
      const box = thumb.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right) return;
      drag = { id: e.pointerId, x: e.clientX, from: box.left - track.getBoundingClientRect().left - 3, width: box.width };
      e.target.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (drag.at == null && Math.abs(dx) < 4) return;
      drag.at = Math.max(0, Math.min(drag.width, drag.from + dx));
      track.dataset.scrubbing = '';
      thumb.style.transform = `translateX(${drag.at}px)`;
      ink.style.transform = `translateX(${-drag.at}px)`;
    });
    const end = e => {
      if (drag?.id !== e.pointerId) return;
      const { at, width } = drag;
      drag = null;
      if (at == null) return;
      delete track.dataset.scrubbing;
      thumb.style.transform = ink.style.transform = '';
      if (e.type === 'pointerup') {
        suppress = true;
        choose(at > width / 2, e);
      }
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) track.addEventListener(event, end);
  }
}
