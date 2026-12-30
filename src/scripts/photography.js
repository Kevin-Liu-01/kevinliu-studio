// /photography: the viewer, the rooms' bar and the form that writes an email. Every picture has an address
// (/photography#photo-5599): opening one is a step in the history, so Back closes it and a sent link opens it.
import './language.js';
import { KEY } from '../lib/state.mjs';
const $ = (/** @type {string} */ s, /** @type {ParentNode} */ r = document) => /** @type {any} */ (r.querySelector(s));
const root = document.documentElement;
const still = () => 'paused' in root.dataset || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- paper or ink ----------
   The system's until the key is pressed, then the visitor's, kept under the same name as the rest of the site. */
const metas = /** @type {HTMLMetaElement[]} */ ([...document.querySelectorAll('meta[name="theme-color"]')]), paint = metas.map((m) => m.content);
const keys = [...document.querySelectorAll('[data-theme-toggle]')];
const theme = (/** @type {string | undefined} */ t) => {
  root.dataset.theme = t;
  for (const b of keys) b.setAttribute('aria-pressed', String(t === 'dark'));
  for (const m of metas) m.content = paint[t === 'dark' ? 1 : 0] ?? m.content;
};
const kept = () => { try { return localStorage.getItem(KEY.theme); } catch { return null; } };
theme(root.dataset.theme);
for (const b of keys) b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; theme(t); try { localStorage.setItem(KEY.theme, t); } catch { /* private mode */ } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!kept()) theme(e.matches ? 'dark' : 'light'); });

/* ---------- the viewer ---------- */
const viewer = /** @type {HTMLDialogElement} */ ($('#viewer'));
const stage = $('.stage', viewer), big = $('.stage img', viewer), at = $('.at', viewer);
const figures = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.room figure')]);
const frameOf = (/** @type {Element} */ f) => f.id.slice(6);
const thumb = (/** @type {Element} */ f) => /** @type {HTMLImageElement} */ ($('img', f));
let now = -1, pushed = false;

/** the size a picture takes on the stage, whole */
const fitted = (/** @type {HTMLImageElement} */ img) => {
  const r = img.width / img.height, w = stage.clientWidth, h = stage.clientHeight;
  return Math.round(Math.min(w, h * r));
};
const shape = () => { if (now >= 0) { const t = thumb(figures[now]); big.style.width = `${fitted(t)}px`; big.sizes = `${fitted(t)}px`; } };
function show(/** @type {number} */ i, /** @type {HTMLImageElement | null} */ from = null) {
  now = (i + figures.length) % figures.length;
  const f = figures[now], t = thumb(f), room = /** @type {HTMLElement} */ (f.closest('[data-in]'));
  const box = from?.getBoundingClientRect();
  const held = from ?? t;
  // the picture already on the wall holds the place until the larger file lands
  big.style.backgroundImage = held.currentSrc ? `url("${held.currentSrc}")` : '';
  big.removeAttribute('srcset');
  big.width = t.width; big.height = t.height;
  big.setAttribute('width', t.getAttribute('width')); big.setAttribute('height', t.getAttribute('height'));
  big.alt = t.alt;
  // a work from the class is not a kind of shoot to book; the keys keep working when the key that had the focus goes
  const key = $('[data-like]', viewer), had = document.activeElement === key;
  key.hidden = 'work' in f.dataset;
  if (key.hidden && had) $('.next', viewer).focus();
  if (!viewer.open) viewer.showModal();
  big.style.width = `${fitted(t)}px`;
  big.sizes = `${fitted(t)}px`;
  big.srcset = t.srcset;
  big.src = t.getAttribute('src');
  at.textContent = at.dataset.of.replace('{i}', String(now + 1));
  $('.cap', viewer).textContent = $('figcaption span', f).textContent;
  $('.in', viewer).textContent = room.dataset.in;
  $('.cam', viewer).textContent = f.dataset.cam;
  if (box && !still()) {
    const to = big.getBoundingClientRect();
    if (to.width) big.animate([{ transform: `translate(${box.left + box.width / 2 - to.left - to.width / 2}px, ${box.top + box.height / 2 - to.top - to.height / 2}px) scale(${box.width / to.width})` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }
  // the neighbours, fetched once this one is here
  big.onload = () => { for (const d of [1, -1]) { const x = thumb(figures[(now + d + figures.length) % figures.length]); const y = new Image(); y.sizes = `${fitted(x)}px`; y.srcset = x.srcset; } };
}
const hash = () => { const m = /^#photo-([\w-]+)$/.exec(location.hash); return m ? figures.findIndex((f) => frameOf(f) === m[1]) : -1; };
const step = (/** @type {number} */ d) => { show(now + d); history.replaceState(history.state, '', `#${figures[now].id}`); };
function shut(focus = true) {
  if (!viewer.open) return;
  viewer.close();
  const f = figures[now];
  if (focus && f) { f.scrollIntoView({ block: 'nearest' }); $('a', f).focus({ preventScroll: true }); }
}
const leave = () => { if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); shut(); } };

document.addEventListener('click', (e) => {
  const a = /** @type {Element} */ (e.target).closest?.('a[data-photo]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  const i = figures.findIndex((f) => frameOf(f) === /** @type {HTMLElement} */ (a).dataset.photo);
  show(i, $('img', a));
  history.pushState({ photo: true }, '', `#${figures[i].id}`);
  pushed = true;
});
addEventListener('popstate', () => { const i = hash(); if (i >= 0) show(i); else { pushed = false; shut(); } });
viewer.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
$('.close', viewer).addEventListener('click', leave);
$('.prev', viewer).addEventListener('click', () => step(-1));
$('.next', viewer).addEventListener('click', () => step(1));
// on the page, not the viewer: a link to one photograph leaves the focus on the page behind it
addEventListener('keydown', (e) => { if (!viewer.open) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); step(d); } });
stage.addEventListener('click', (/** @type {MouseEvent} */ e) => { if (e.target === stage) leave(); });
addEventListener('resize', shape);
// a finger drags the picture; past a fifth of its width, or a flick, it turns to the next
let x0 = 0, t0 = 0, dragging = false;
stage.addEventListener('pointerdown', (/** @type {PointerEvent} */ e) => { if (e.pointerType === 'mouse' || !e.isPrimary) return; dragging = true; x0 = e.clientX; t0 = e.timeStamp; });
stage.addEventListener('pointermove', (/** @type {PointerEvent} */ e) => { if (dragging && e.isPrimary) big.style.transform = `translateX(${e.clientX - x0}px)`; });
const drop = (/** @type {PointerEvent} */ e) => {
  if (!dragging || !e.isPrimary) return;
  dragging = false;
  const dx = e.clientX - x0, fast = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > 0.4 && Math.abs(dx) > 24;
  big.style.transform = '';
  if (e.type === 'pointerup' && (fast || Math.abs(dx) > stage.clientWidth / 5)) step(dx < 0 ? 1 : -1);
  else if (dx && !still()) big.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
};
stage.addEventListener('pointerup', drop);
stage.addEventListener('pointercancel', drop);

/* ---------- the rooms' bar: the room you stand in ---------- */
const bar = $('.rooms');
const places = new Map([...document.querySelectorAll('.rooms ol a')].map((a) => [/** @type {HTMLAnchorElement} */ (a).hash.slice(1), /** @type {HTMLElement} */ (a)]));
const [firstPlace] = places.keys();
const seen = new IntersectionObserver((es) => {
  for (const e of es) {
    const a = places.get(e.target.id), list = $('ol', bar);
    if (!e.isIntersecting) { a?.removeAttribute('aria-current'); if (e.target.id === firstPlace) list.scrollTo({ left: 0 }); continue; }
    if (!a) continue;
    a.setAttribute('aria-current', 'true');
    list.scrollTo({ left: a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2 });
  }
}, { rootMargin: '-64px 0px -99% 0px' });
for (const s of document.querySelectorAll('.room')) seen.observe(s);

/* ---------- the opening ----------
   One number runs it: how far the hero has scrolled, 0 to 1, eased toward the scroll. The style sheet opens the plate and
   draws the lines from it (--p, --s); here each letter leaves the wordmark for its place on the spiral. With motion off
   the hero is one screen tall and nothing moves. */
const hero = $('.hero'), scene = $('.scene', hero), picture = $('.picture', hero), spiral = /** @type {SVGPathElement} */ ($('.spiral', hero));
const letters = /** @type {HTMLElement[]} */ ([...hero.querySelectorAll('h1 span')]);
const EYE = [1204, 326], SIZES = [184, 84], LAST = 0.735;
const clamp = (/** @type {number} */ x) => Math.min(1, Math.max(0, x));
const ease = (/** @type {number} */ x) => x * x * (3 - 2 * x);
const mix = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ t) => a + (b - a) * t;
/** @type {{ x: number, y: number, k: number, end: number }[]} */
let from = [];
let k = 1, left = 0, top = 0, r = 1, em = 1, track = 1, p = 0, frame = 0;
const goal = () => (still() ? 0 : clamp((scrollY - hero.offsetTop) / Math.max(1, hero.offsetHeight - scene.clientHeight)));
/** a point of the spiral on the scene, and its slope */
const on = (/** @type {number} */ t) => {
  const a = spiral.getPointAtLength(track * t), b = spiral.getPointAtLength(track * Math.min(1, t + 0.004));
  return [left + mix(/** @type {number} */ (EYE[0]), a.x, r) * k, top + mix(/** @type {number} */ (EYE[1]), a.y, r) * k, Math.atan2(b.y - a.y, b.x - a.x)];
};
function draw() {
  const s = mix(small, 1, ease(clamp(p / 0.5)));
  scene.style.setProperty('--p', p.toFixed(4));
  scene.style.setProperty('--s', s.toFixed(4));
  letters.forEach((l, i) => {
    const f = from[i], t = ease(clamp((p - 0.05 - i * 0.005) / 0.6));
    if (!f) return;
    if (!t) { l.style.transform = ''; return; }
    const [x = 0, y = 0, a = 0] = on(f.end * mix(0.7, 1, t));
    l.style.transform = `translate(${mix(0, x - f.x, t)}px, ${mix(0, y - f.y, t)}px) rotate(${a * t}rad) scale(${f.k ** (1 - (1 - t) ** 2)})`;
  });
}
let small = 1;
function measure() {
  for (const l of letters) l.style.transform = '';
  const box = scene.getBoundingClientRect();
  const st = getComputedStyle(scene);
  small = Number(st.getPropertyValue('--rest'));
  r = Number(st.getPropertyValue('--turn'));
  k = picture.offsetWidth / 1920;
  left = picture.offsetLeft;
  top = $('.plate', hero).offsetTop;
  em = parseFloat(getComputedStyle($('h1', hero)).fontSize);
  track = spiral.getTotalLength();
  scene.style.setProperty('--k', String(k));
  // the letters' sizes fall by one ratio from the first to the last, and each takes its own width and an even share of the room left
  const size = letters.map((_, i) => /** @type {number} */ (SIZES[0]) * (/** @type {number} */ (SIZES[1]) / /** @type {number} */ (SIZES[0])) ** (i / (letters.length - 1)));
  const wide = letters.map((l, i) => (l.offsetWidth / em) * /** @type {number} */ (size[i]));
  const sum = (/** @type {number[]} */ a) => a.reduce((x, y) => x + y, 0);
  const slack = (LAST * track - sum(wide)) / sum(size);
  let run = 0;
  from = letters.map((l, i) => {
    const b = l.getBoundingClientRect(), z = /** @type {number} */ (size[i]), w = /** @type {number} */ (wide[i]) + slack * z;
    run += w;
    return { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2, k: (z * k * r) / em, end: 0.01 + (run - w / 2) / track };
  });
  p = goal();
  draw();
}
const run = () => { const g = goal(); p += (g - p) * 0.22; if (Math.abs(g - p) < 0.0008) p = g; draw(); frame = p === g ? 0 : requestAnimationFrame(run); };
addEventListener('scroll', () => { if (!frame && goal() !== p) frame = requestAnimationFrame(run); }, { passive: true });
new ResizeObserver(measure).observe(scene);
new MutationObserver(measure).observe(root, { attributeFilter: ['data-paused'] });
document.fonts.ready.then(measure);

/* ---------- the form ---------- */
const form = /** @type {HTMLFormElement} */ ($('#book-form')), like = $('.like', form), copy = $('[data-copy]', form), want = $('.look .wanted');
let wanted = '';
const letter = () => {
  const v = new FormData(form), line = (/** @type {string} */ k) => String(v.get(k) ?? '').trim();
  const rows = [...form.querySelectorAll('[data-line]')].map((x) => { const i = /** @type {HTMLInputElement} */ (x), s = line(i.name); return s && `${i.labels[0].firstChild.textContent}: ${s}`; });
  if (wanted) rows.push(`${$('.like b', form).textContent}: ${wanted}`);
  return { subject: form.dataset.subject.replace('{what}', line('kind')), body: [rows.filter(Boolean).join('\n'), line('more'), line('name')].filter(Boolean).join('\n\n') };
};
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const m = letter();
  location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body.replace(/\n/g, '\r\n'))}`;
});
const word = $('span', copy);
let timer = 0, rest = word.textContent;
document.addEventListener('site:language', () => {
  clearTimeout(timer);
  rest = word.textContent;
});
copy.addEventListener('click', async () => {
  const m = letter();
  try { await navigator.clipboard.writeText(`${m.subject}\n\n${m.body}`); } catch { return; }
  word.textContent = copy.dataset.done;
  clearTimeout(timer);
  timer = window.setTimeout(() => { word.textContent = rest; }, 2000);
});
$('[data-like]', viewer).addEventListener('click', (/** @type {MouseEvent} */ e) => {
  e.preventDefault();
  const f = figures[now], t = thumb(f);
  wanted = `${location.origin}${location.pathname}#${f.id}`;
  // the photograph asked for takes the place of the kind's own, whole
  want.className = t.width > t.height ? 'wanted wide' : 'wanted';
  want.alt = t.alt;
  want.src = t.currentSrc || t.src;
  want.hidden = false;
  $('.cap', like).textContent = `${now + 1}. ${$('figcaption span', f).textContent}`;
  like.hidden = false;
  pushed = false;
  history.replaceState(null, '', '#book');
  shut(false);
  $('#book').scrollIntoView();
  $('input:checked', form).focus({ preventScroll: true });
});
$('button', like).addEventListener('click', () => { wanted = ''; like.hidden = want.hidden = true; $('input:checked', form).focus({ preventScroll: true }); });

// a link to one picture opens on it
if (hash() >= 0) show(hash());
