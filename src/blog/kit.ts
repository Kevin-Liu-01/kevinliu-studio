// What every toy on the blog is made with (docs/blog.md): the browser's own parts, no library. The rules are Sam Rose's
// for interactive posts and Kevin's for the site: nothing moves until the reader moves it; movement is CSS or the Web
// Animations API, never a requestAnimationFrame loop; a canvas is drawn for the screen's own density and drawn again in the
// task that resizes it; a drag keeps its pointer; the page can always be scrolled.

/** Movement is off: the system asks for less of it, or the header's Motion key is paused. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || 'paused' in document.documentElement.dataset || /[?&]reduced(?:[=&]|$)/.test(location.search);

/** Runs a toy's script once for its element, found by data-toy="<id>". */
export function toy(id: string, run: (root: HTMLElement) => void) {
  const root = document.querySelector<HTMLElement>(`[data-toy="${id}"]`);
  if (root) run(root);
}

/** The one element a toy's script needs, or a clear error. */
export function part<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`toy: no ${selector}`);
  return el;
}

export const SPRING = 'linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1)';

/** One movement on the compositor. Calm readers get its end at once. */
export function move(el: Element, frames: Keyframe[] | PropertyIndexedKeyframes, ms = 420, easing = SPRING, more: KeyframeAnimationOptions = {}) {
  return el.animate(frames, { duration: calm() ? 0 : ms, easing, fill: 'none', ...more, ...(calm() ? { delay: 0, iterations: 1 } : {}) });
}

/** Changes the layout and carries each element from where it was to where it is (First, Last, Invert, Play). */
export function flip(els: Iterable<HTMLElement>, change: () => void, ms = 420) {
  const list = [...els], from = list.map((el) => el.getBoundingClientRect());
  for (const el of list) for (const a of el.getAnimations()) a.cancel();
  change();
  if (calm()) return;
  const to = list.map((el) => el.getBoundingClientRect());
  list.forEach((el, i) => {
    const a = from[i], b = to[i];
    if (!a || !b || !b.width || !b.height || !a.width) return;
    const x = a.left - b.left, y = a.top - b.top, w = a.width / b.width, h = a.height / b.height;
    if (Math.abs(x) + Math.abs(y) < 0.5 && Math.abs(w - 1) + Math.abs(h - 1) < 0.005) return;
    move(el, [{ transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${w}, ${h})` }, { transformOrigin: '0 0', transform: 'none' }], ms);
  });
}

/** A canvas at the screen's own density. draw(ctx, width, height) paints it whole, in CSS pixels; it runs in the same
 *  task as every resize, so the canvas never flashes, and again when the density changes (a zoom, another monitor). */
export function canvas(el: HTMLCanvasElement, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const ctx = el.getContext('2d');
  if (!ctx) return () => {};
  let w = 0, h = 0;
  const paint = () => { if (w && h) draw(ctx, w, h); };
  const size = () => {
    const box = el.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  };
  new ResizeObserver(size).observe(el);
  const density = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { size(); density(); }, { once: true });
  density();
  size();
  return paint;
}

type At = { x: number; y: number; dx: number; dy: number };
/** A drag that holds its pointer: x and y are 0 to 1 inside `box`, dx and dy pixels since the press. The handle takes the
 *  arrow keys too (a step is 1/24 of the box, Shift five of them). Give the handle touch-action: none in its CSS and leave
 *  the rest of the stage alone, so a thumb anywhere else scrolls the page. */
export function drag(handle: HTMLElement, box: HTMLElement, on: { start?: (at: At) => void; move: (at: At) => void; end?: () => void; at?: () => { x: number; y: number } }) {
  let from: { x: number; y: number; gx: number; gy: number } | null = null;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const read = (e: PointerEvent): At => {
    const b = box.getBoundingClientRect(), f = from ?? { x: e.clientX, y: e.clientY, gx: 0, gy: 0 };
    return { x: clamp((e.clientX - f.gx - b.left) / b.width), y: clamp((e.clientY - f.gy - b.top) / b.height), dx: e.clientX - f.x, dy: e.clientY - f.y };
  };
  handle.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    handle.setPointerCapture(e.pointerId);
    const b = box.getBoundingClientRect(), at = on.at?.();
    from = { x: e.clientX, y: e.clientY, gx: at ? e.clientX - b.left - at.x * b.width : 0, gy: at ? e.clientY - b.top - at.y * b.height : 0 };
    handle.dataset.held = '';
    on.start?.(read(e));
  });
  handle.addEventListener('pointermove', (e) => { if (from) on.move(read(e)); });
  const end = () => { if (!from) return; from = null; delete handle.dataset.held; on.end?.(); };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  handle.addEventListener('lostpointercapture', end);
  handle.addEventListener('keydown', (e) => {
    const way = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    const at = on.at?.();
    if (!way || !at) return;
    e.preventDefault();
    const s = (e.shiftKey ? 5 : 1) / 24, b = box.getBoundingClientRect();
    on.start?.({ ...at, dx: 0, dy: 0 });
    on.move({ x: clamp(at.x + way[0] * s), y: clamp(at.y + way[1] * s), dx: way[0] * s * b.width, dy: way[1] * s * b.height });
    on.end?.();
  });
}

/** A Range's or Choice's value, now and at every change. */
export function value(root: HTMLElement, name: string, on: (v: string) => void) {
  const els = [...root.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
  if (!els.length) throw new Error(`toy: no control ${name}`);
  const read = () => { const el = els.find((x) => x.type !== 'radio' || x.checked); if (el) on(el.value); };
  for (const el of els) el.addEventListener(el.type === 'range' ? 'input' : 'change', () => { if (el.type === 'range') fill(el); read(); });
  read();
}
const fill = (el: HTMLInputElement) => el.style.setProperty('--at', String((Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min))));

/** Says a result to a screen reader, at most once a second, and prints it where data-say stands. */
let said = 0;
export function say(root: HTMLElement, text: string) {
  const el = root.querySelector('[data-say]');
  if (!el) return;
  clearTimeout(said);
  const seen = el.querySelector('[aria-hidden]'), heard = el.querySelector('[role=status]');
  if (seen) seen.textContent = text;
  said = window.setTimeout(() => { if (heard) heard.textContent = text; }, 700);
}

/** Runs an endless animation only while the toy is on screen. */
export function onScreen(el: Element, go: () => void, stop: () => void) {
  new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) go(); else stop(); }, { rootMargin: '80px' }).observe(el);
}
