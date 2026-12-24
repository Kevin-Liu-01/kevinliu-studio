// The house tooltip for anything that carries a title, in place of the browser's own. The title comes off while the
// pointer rests on its element, so the browser has nothing to show, and goes back when it leaves.
const fine = matchMedia('(hover: hover) and (pointer: fine)');
let tip, host, words, timer;

function hide() {
  clearTimeout(timer);
  if (tip?.matches(':popover-open')) tip.hidePopover();
  if (host && !host.title) host.title = words;
  host = null;
}

function show() {
  if (!host?.isConnected) return hide();
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'tip';
    tip.popover = 'manual';
    tip.setAttribute('aria-hidden', 'true');
  }
  tip.textContent = words;
  document.body.append(tip);
  tip.showPopover();
  const at = host.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = tip;
  const below = at.bottom + 8 + h <= innerHeight - 4;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, at.left + at.width / 2 - w / 2)) + 'px';
  tip.style.top = (below ? at.bottom + 8 : Math.max(4, at.top - h - 8)) + 'px';
}

export function installTips() {
  if (!fine.matches || !('popover' in HTMLElement.prototype)) return;
  document.addEventListener('pointerover', (e) => {
    const next = e.target.closest?.('[title]');
    if (host?.contains(e.target) && (!next || next === host)) {
      // the page wrote a new title under a resting pointer
      if (next) { words = host.title; host.removeAttribute('title'); if (tip?.matches(':popover-open')) tip.textContent = words; }
      return;
    }
    hide();
    if (!next?.title || e.pointerType === 'touch') return;
    host = next;
    words = next.title;
    next.removeAttribute('title');
    timer = setTimeout(show, 200);
  });
  document.documentElement.addEventListener('pointerleave', hide);
  for (const type of ['pointerdown', 'keydown', 'scroll', 'wheel']) document.addEventListener(type, hide, { capture: true, passive: true });
  addEventListener('blur', hide);
}
