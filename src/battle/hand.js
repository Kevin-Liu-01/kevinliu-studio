// The card travels in a tray of its own. It starts parallel to the screen,
// lands in the cloth's projection and then shares the table's camera motion.
const ease = 'cubic-bezier(.2,.65,.32,1)';
const flat = 'perspective(calc(var(--height)*var(--depth))) rotateX(0deg)';
const table = 'var(--view)';
const transform = ({ x, y, angle, scale }, lift = 0, bank = 0) =>
  `translate3d(${x}px,${y}px,${lift}px) rotate(${angle}deg) scale(${scale}) rotateY(${bank}deg)`;

// Leave the active HP labels clear on the more tightly packed portrait mat.
export function playMark(width, left, right, portrait) {
  if (portrait) return { x: width * 0.17, y: width * 0.23, scale: 0.66, angle: -6 };
  const scale = Math.min(0.97, Math.max(0.54, (right - left - 12) / (width * 1.16)));
  const inset = width * scale * 0.58 + 6;
  const x = Math.min(right - inset, Math.max(left + inset, 0));
  return { x, y: 0, scale, angle: -6 };
}

export function playPath(hand, mat, width, returning) {
  const dir = Math.sign(hand.x - mat.x) || 1;
  const arc = {
    x: hand.x * 0.53 + mat.x * 0.47 + dir * width * (returning ? -0.18 : 0.16),
    y: hand.y * 0.53 + mat.y * 0.47,
    angle: dir * (returning ? -10 : 11),
    scale: 1.06,
  };
  const start = returning ? mat : hand;
  const end = returning ? hand : mat;
  const peak = returning ? 0.43 : 0.33;
  const kiss = {
    ...end,
    x: end.x + (end.x - start.x) * 0.02,
    y: end.y + (end.y - start.y) * (returning ? 0.025 : 0.045),
    angle: end.angle - dir * 1.6,
  };
  const keys = [
    { offset: 0, easing: 'cubic-bezier(.41,0,.72,.5)' },
    { offset: peak, easing: 'cubic-bezier(.22,.53,.36,1)' },
    { offset: 0.82, easing: 'ease-in-out' },
    { offset: 1 },
  ];
  const frames = (values) => keys.map((key, i) => ({ ...key, transform: values[i] }));
  return {
    card: frames([
      transform(start),
      transform(arc, width * 0.43, dir * (returning ? -14 : 16)),
      transform(kiss, 0, -dir * 2),
      transform(end),
    ]),
    // The shadow runs along the cloth, losing contact as the paper lifts.
    shadow: frames([
      transform(start),
      transform({ ...arc, x: arc.x + width * 0.08, y: arc.y + width * 0.18, scale: 0.98 }),
      transform(kiss),
      transform(end),
    ]).map((frame, i) => ({ ...frame, opacity: [returning ? 1 : 0, 0.4, returning ? 0 : 1, returning ? 0 : 1][i] })),
    tilt: [
      { transform: returning ? table : flat, easing: 'ease-in-out' },
      { transform: returning ? flat : table, offset: 0.82 },
      { transform: returning ? flat : table },
    ],
  };
}

function pose(el, center) {
  const rect = el.getBoundingClientRect();
  const button = el.closest('button');
  const rotation = parseFloat(getComputedStyle(button).rotate) || 0;
  const matrix = (node) => {
    const value = getComputedStyle(node).transform;
    return value === 'none' ? new DOMMatrix() : new DOMMatrix(value);
  };
  const m = el === button ? matrix(button) : matrix(button).multiply(matrix(el));
  return {
    x: rect.left + rect.width / 2 - center.x,
    y: rect.top + rect.height / 2 - center.y,
    angle: rotation + Math.atan2(m.b, m.a) * 180 / Math.PI,
    scale: Math.hypot(m.a, m.b),
  };
}

export function playCard(button, animate) {
  const plane = button.closest('.plane');
  const rect = plane.getBoundingClientRect();
  const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  const zone = button.closest('.side');
  const face = button.querySelector('.move-card');
  const from = pose(face, center);
  const width = parseFloat(getComputedStyle(button).width);
  const portrait = zone.querySelector('.figure').dataset.layout === 'mat';
  const hp = zone.querySelector('.summon .life').getBoundingClientRect();
  const rival = plane.querySelector('[data-side=rival] .actor').getBoundingClientRect();
  const mark = playMark(width, hp.right - center.x, rival.left - center.x, portrait);
  const tray = document.createElement('div');
  tray.className = 'tray play-tray';
  tray.setAttribute('aria-hidden', 'true');
  tray.style.setProperty('--paper', width + 'px');
  for (const prop of ['--move-art', '--accent']) tray.style.setProperty(prop, button.style.getPropertyValue(prop));
  const shadow = document.createElement('div'), stock = document.createElement('div');
  shadow.className = 'paper-shadow';
  stock.className = 'paper';
  tray.append(shadow, stock);
  stock.style.transform = shadow.style.transform = transform(mark);
  button.classList.add('played');
  face.classList.remove('dealt');
  stock.append(face);
  plane.append(tray);

  function travel(hand, returning) {
    const path = playPath(hand, mark, width, returning);
    const ms = returning ? 325 : 355;
    tray.dataset.flight = returning ? 'back' : 'out';
    const fly = (node, frames) => animate(node, frames, ms, 'linear');
    fly(tray, path.tilt);
    fly(shadow, path.shadow);
    return fly(stock, path.card).finished.then(() => {
      if (!returning) tray.dataset.flight = 'down';
    }, () => {});
  }

  return {
    landed: travel(from, false),
    activate(pp) {
      const remaining = face.querySelector('small');
      if (pp && remaining.textContent) remaining.textContent = remaining.textContent.replace(/^\d+/, pp[1]);
      const glint = document.createElement('i');
      glint.className = 'paper-glint';
      face.append(glint);
      animate(glint, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(110%)' }], 420, ease);
      animate(stock, [
        { transform: transform(mark), easing: 'ease-out' },
        { transform: transform({ ...mark, angle: mark.angle + 1.4 }, width * 0.065, -3), offset: 0.28, easing: ease },
        { transform: transform(mark) },
      ], 290, 'linear');
    },
    returnToHand() {
      // A knockout can hold a zoom until the next fighter steps in. Both
      // the hand and the play surface are already inside that camera.
      const box = plane.getBoundingClientRect();
      const home = pose(button, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
      const zoom = box.width / rect.width;
      return travel({ ...home, x: home.x / zoom, y: home.y / zoom }, true);
    },
    clear() {
      for (const motion of tray.getAnimations({ subtree: true })) motion.cancel();
      face.querySelector('.paper-glint')?.remove();
      button.append(face);
      button.classList.remove('played');
      tray.remove();
    },
  };
}
