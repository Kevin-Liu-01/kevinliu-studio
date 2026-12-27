// One decoded print at a time. Cross a dense group of bars without requesting
// a whole row of pictures or letting an earlier decode win the race.
const chart = document.querySelector('.clips');
const preview = document.createElement('div');
preview.className = 'bar-preview';
preview.setAttribute('aria-hidden', 'true');
chart.after(preview);
let active, timer, held;

function clear() {
  clearTimeout(timer);
  active = null;
  preview.replaceChildren();
}

function show(bar, point, delay) {
  clear();
  active = bar;
  timer = setTimeout(async () => {
    const face = new Image();
    face.alt = '';
    face.src = bar.dataset.printSrc;
    try { await face.decode(); } catch { return; }
    if (active !== bar || !bar.getClientRects().length) return;
    const box = bar.getBoundingClientRect();
    const gap = 16;
    const x = point?.clientX ?? (box.left + box.right) / 2;
    const y = point?.clientY ?? (box.top + box.bottom) / 2;
    const touch = point?.pointerType === 'touch';
    const available = touch ? Math.max(y, innerHeight - y) - 52 : innerHeight - 32;
    const w = Math.min(278, available * 63 / 88, innerWidth - 32);
    const h = w * 88 / 63;
    // Prefer the side away from the pointer. Use the opposite end of a
    // small screen for a held finger or keyboard focus.
    let left = x < innerWidth / 2 ? x + gap : x - w - gap;
    let top = y - h / 2;
    if (left < gap || left + w > innerWidth - gap || touch) {
      left = (innerWidth - w) / 2;
      top = y > innerHeight / 2 ? y - h - 36 : y + 36;
    }
    preview.style.left = Math.round(left) + 'px';
    preview.style.top = Math.round(Math.max(gap, Math.min(top, innerHeight - h - gap))) + 'px';
    preview.style.width = w + 'px';
    preview.replaceChildren(face);
    if (touch) held = bar;
  }, delay);
}

for (const bar of chart.querySelectorAll('a')) {
  bar.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'touch') show(bar, e, 65);
  });
  bar.addEventListener('pointerleave', () => { if (active === bar) clear(); });
  bar.addEventListener('focus', () => { if (bar.matches(':focus-visible')) show(bar, null, 0); });
  bar.addEventListener('blur', clear);
}
chart.addEventListener('pointerdown', e => {
  const link = e.target.closest('a');
  held = null;
  if (link && e.pointerType === 'touch') show(link, e, 300);
});
chart.addEventListener('pointerup', clear);
chart.addEventListener('pointercancel', clear);
chart.addEventListener('contextmenu', e => { if (held || e.pointerType === 'touch') e.preventDefault(); });
chart.addEventListener('click', e => {
  if (held && e.detail && held === e.target.closest('a')) e.preventDefault();
  held = null;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
document.addEventListener('site:language', clear);
document.addEventListener('scroll', () => {
  // Tabbing down a long labelled list can trigger automatic scrolling.
  if (active && (preview.firstChild || !active.matches(':focus-visible'))) clear();
}, { passive: true });
window.addEventListener('resize', clear);
window.addEventListener('pagehide', clear);
