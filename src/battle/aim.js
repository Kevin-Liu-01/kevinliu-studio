// Pull a move onto the board to cast. A short press still uses the button.
// Geometry is read once at pickup. Only the reticle moves between pointer events.
export const moveButton = (el) => el.closest('button[data-i]:enabled');
export function attachAim(dock, hud, use, available, preview) {
  let drag,
    frame,
    suppressClick = false;
  const aiming = document.createElement('div');
  aiming.className = 'aiming';
  aiming.innerHTML =
    '<svg><path fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/></svg><div></div>';
  const line = aiming.querySelector('path'),
    reticle = aiming.querySelector('div');
  const field = document.getElementById('board');

  function draw() {
    frame = undefined;
    const { x, y, start, inside } = drag;
    const left = start.left + start.width / 2;
    line.setAttribute('d', `M${left} ${start.top} Q${left} ${Math.min(y, start.top) - 65} ${x} ${y}`);
    reticle.style.transform = `translate(${x}px,${y}px)`;
    aiming.classList.toggle('armed', inside);
  }
  // One muted preview shared by the fan and the command bar.
  let delay, release;
  function hide() {
    clearTimeout(delay);
    release?.();
    release = undefined;
  }
  function queue(button, touch) {
    hide();
    delay = setTimeout(
      () => {
        if (!available() || button.disabled || !button.isConnected || document.hidden) return;
        if (touch) suppressClick = true;
        release = preview(button, hud.move(button.dataset.i));
      },
      touch ? 320 : 115,
    );
  }
  dock.addEventListener('pointerover', (e) => {
    const b = moveButton(e.target);
    if (b && !drag && !e.buttons && e.pointerType === 'mouse' && !b.contains(e.relatedTarget)) queue(b, false);
  });
  dock.addEventListener('pointerout', (e) => {
    const b = moveButton(e.target);
    if (!drag && b && !b.contains(e.relatedTarget)) hide();
  });

  function stop() {
    hide();
    if (!drag) return;
    if (frame) cancelAnimationFrame(frame);
    frame = undefined;
    aiming.remove();
    drag.actor.classList.remove('target');
    drag.button.removeAttribute('data-aim');
    hud.aim(null);
    drag = null;
  }
  // A captured pointer can still synthesize a click after a drag or Escape.
  dock.addEventListener(
    'click',
    (e) => {
      if (suppressClick && e.detail && moveButton(e.target)) e.stopImmediatePropagation();
      suppressClick = false;
    },
    true,
  );
  dock.addEventListener('pointerdown', (e) => {
    if (e.isPrimary) suppressClick = false;
    const button = moveButton(e.target);
    if (!button || !e.isPrimary || e.button !== 0 || !available()) return;
    if (e.pointerType !== 'mouse') queue(button, true);
    const i = button.dataset.i;
    const move = hud.move(i);
    const side = move.n.power || move.m.effect ? 'rival' : 'player';
    const actor = field.querySelector(`[data-side="${side}"] .actor`);
    drag = {
      id: e.pointerId,
      i,
      x0: e.clientX,
      y0: e.clientY,
      start: button.getBoundingClientRect(),
      bounds: field.getBoundingClientRect(),
      actor,
      button,
      move,
    };
    (e.target.closest('.jewel') || button).setPointerCapture(e.pointerId);
  });
  dock.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!aiming.isConnected) {
      if (Math.hypot(drag.x0 - e.clientX, drag.y0 - e.clientY) < 12) return;
      suppressClick = true;
      hide();
      drag.button.dataset.aim = '';
      drag.actor.classList.add('target');
      aiming.style.color = drag.move.color;
      document.body.append(aiming);
      hud.aim(drag.i);
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.inside = inside(e);
    frame ??= requestAnimationFrame(draw);
  });
  const inside = (e) => {
    const { top, left, bottom, right } = drag.bounds;
    if (drag.button.classList.contains('in-hand') && e.clientY >= drag.start.top) return false;
    return e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY < bottom;
  };
  dock.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { i } = drag;
    const cast = aiming.isConnected && inside(e) && available();
    stop();
    if (cast) use(i);
  });
  dock.addEventListener('pointercancel', stop);
  dock.addEventListener('lostpointercapture', stop);
  document.addEventListener('visibilitychange', stop);
  window.addEventListener('pagehide', stop);
  window.addEventListener('blur', stop);
  window.addEventListener('resize', stop);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drag) suppressClick = true;
      stop();
    }
  });
  return stop;
}
