// Only the drawn cards request a print. No second copy of the wall's
// masks, live ground or nested card layers during the phone reveal.
const prints = import.meta.glob('../battle/prints/*.webp', { eager: true, query: '?url', import: 'default' });
const ease = 'cubic-bezier(.2,.75,.25,1)';

function print(stage, id, box) {
  const source = document.getElementById('card-' + id);
  const card = document.createElement('div');
  card.className = 'pack-print';
  card.style.width = box.w + 'px';
  card.style.left = box.x + 'px';
  card.style.top = box.y + 'px';
  const back = document.createElement('div');
  const face = document.createElement('div');
  // Keep the project recognizable even when the network loses the race.
  face.textContent = source.querySelector('.name')?.textContent;
  const poster = source.querySelector('.en .poster');
  if (poster?.currentSrc) face.style.backgroundImage = 'url("' + poster.currentSrc + '")';
  const img = new Image();
  img.decoding = 'async';
  img.alt = '';
  img.onload = () => face.append(img);
  img.src = globalThis.CARD_PRINTS?.[id]?.full ?? prints[`../battle/prints/${id}.webp`];
  const foil = document.createElement('i');
  face.append(foil);
  card.append(back, face);
  stage.append(card);
  return { card, face, back, foil };
}

export function openTouchPack({ ids, top, packet, at, wells, wellTo, rivals, dim, timeline, tearTo, finish }) {
  const { p, hand, r, strip, halves, foot, dir, dy } = packet;
  const tear = p >= 1 ? 0 : hand ? 120 : 210;
  const animations = [], cards = [], arrivals = [];
  const play = (node, frames, delay, duration, easing = ease, fill = 'both') => {
    if (node) animations.push(node.animate(frames, { delay: tear + delay, duration, easing, fill }));
  };
  const last = ids.length - 1;
  const leave = 570 + 165 * last + (top >= 4 ? 160 : 0);
  const end = leave + last * 52 + 260;
  play(strip, { transform: ['none', `translate(${dir * 38}px,-48px) rotate(${-dir * 14}deg)`], opacity: [1, 0] }, 0, 160);
  play(foot, { opacity: [1, 0] }, 0, 110);
  halves.forEach((el, i) => play(el, [
    { transform: 'none', opacity: 1 },
    { transform: `rotateY(${i ? 106 : -106}deg)`, opacity: 0 },
  ], i * 48, 190));
  play(dim, [{ opacity: 0 }, { opacity: 0.66, offset: 0.2 }, { opacity: 0.66, offset: leave / end }, { opacity: 0 }], 0, end);
  ids.forEach((id, i) => {
    const box = at[i], well = wellTo[i];
    const { card, face, back, foil } = print(this, id, box);
    cards.push(card);
    const from = (rect) => `translate(${rect.x + rect.w / 2 - box.cx}px,${rect.y + rect.h / 2 - box.cy}px) scale(${rect.w / box.w})`;
    const start = i * 165, fly = leave + i * 52, duration = fly + 260 - start;
    play(card, [
      { transform: from(r) + ' rotate(-7deg)', opacity: 0, easing: ease },
      { transform: 'translateY(-6px) scale(1.015)', opacity: 1, offset: 245 / duration, easing: ease },
      { transform: 'none', offset: 340 / duration, opacity: 1 },
      { transform: 'none', offset: (fly - start) / duration, opacity: 1, easing: 'cubic-bezier(.45,0,.5,1)' },
      { transform: from(well) + ` scaleY(${(well.h / well.w) / (box.h / box.w)})`, opacity: 1 },
    ], start, duration, 'linear');
    // WebKit can draw a triangle from a masked back held at exactly
    // 90 degrees. Fade the last sliver before it reaches that angle.
    play(back, [
      { transform: 'perspective(720px) rotateY(0deg)', opacity: 1 },
      { offset: 0.94, opacity: 1 },
      { transform: 'perspective(720px) rotateY(88deg)', opacity: 0 },
    ], start + 54, 100, 'ease-in');
    play(face, [
      { transform: 'perspective(720px) rotateY(-88deg)', opacity: 0 },
      { offset: 0.06, opacity: 1 },
      { transform: 'perspective(720px) rotateY(0deg)', opacity: 1 },
    ], start + 154, 148);
    if (i === last) play(foil, { transform: ['translateX(-110%)', 'translateX(110%)'] }, start + 258, 305);
    arrivals.push(tear + fly + 260);
    play(wells[i].querySelector('.pic'), { transform: ['scale(1.06)', 'scale(1)'] }, fly + 260, 110);
  });
  rivals.forEach((well, i) => {
    play(well.querySelector('.pic'), { transform: ['scaleX(0)', 'scaleX(1)'], opacity: [0, 1] }, end - 115 + i * 64, 150);
  });

  // The original clock owns skip, Escape, reveal completion and auto-play.
  // Remove the solid print and expose its portrait in the same paint.
  // The timeline also lands every outstanding card on an interrupted deal.
  let next = 0;
  return timeline(tear + end + (rivals.length ? 175 : 110), ms => {
    while (next < arrivals.length && ms >= arrivals[next]) {
      cards[next].remove();
      wells[next].classList.remove('due');
      next++;
    }
    if (packet.p < 1) {
      const t = tear ? Math.min(1, ms / tear) : 1;
      tearTo(packet, p + (1 - p) * (1 - (1 - t) ** 2), dir, dy * (1 - t));
    }
  }, () => {
    for (const anim of animations) anim.cancel();
    for (const well of [...wells, ...rivals]) well.classList.remove('due');
    finish();
  });
}
