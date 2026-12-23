// Pull a move onto the board to cast. A short press still uses the button.
// Geometry is read once at pickup. Move the paper or reticle once per frame.
export const moveButton = (el) => el.closest('button[data-i]:enabled:not([aria-disabled=true])');
export function attachAim(dock, hud, use, available, preview, calm) {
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
    aiming.classList.toggle('armed', inside);
    if (drag.paper) {
      const dx = x - left;
      const dy = y - start.top - start.height / 2;
      const bank = Math.max(-9, Math.min(9, dx / 14));
      drag.button.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${bank}deg)`;
      return;
    }
    line.setAttribute('d', `M${left} ${start.top} Q${left} ${Math.min(y, start.top) - 65} ${x} ${y}`);
    reticle.style.transform = `translate(${x}px,${y}px)`;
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
    if (button.id === 'ability') return; // its own light show is the preview
    delay = setTimeout(
      () => {
        if (!available() || button.disabled || !button.isConnected || document.hidden) return;
        if (touch) suppressClick = true;
        release = preview(button, hud.move(button.dataset.i));
      },
      touch ? 320 : 65,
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
    if (drag.paper && drag.button.style.transform) {
      const button = drag.button;
      const transform = button.style.transform;
      button.style.removeProperty('transform');
      if (!button.classList.contains('played') && !calm()) {
        button.animate([{ transform, rotate: '0deg' }, { transform: 'none' }], {
          duration: 235, easing: 'cubic-bezier(.2,.72,.27,1)',
        });
      }
    }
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
      paper: button.classList.contains('in-hand') && !calm(),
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
      drag.button.dataset.aim = drag.paper ? 'card' : '';
      aiming.classList.toggle('pull', drag.paper);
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
    if (cast) use(i);
    stop();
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
