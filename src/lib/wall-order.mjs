// Where the card originally at i belongs when the held card moves to 'to'.
// The preview, keyboard and saved order all use this same insertion rule.
export function destination(i, from, to) {
  if (i === from) return to;
  if (i > from && i <= to) return i - 1;
  if (i < from && i >= to) return i + 1;
  return i;
}

// Slots stay put even as their cards move. Divide the gutters between
// neighbours and give the current slot a small dead band at the midpoint.
export function landing(slots, x, y, current) {
  let best = -1, distance = Infinity;
  for (let i = 0; i < slots.length; i++) {
    const { left, top, width, height } = slots[i].rect;
    const dx = Math.abs(x - left - width / 2), dy = Math.abs(y - top - height / 2);
    if (dx > width * 0.6 || dy > height * 0.56) continue;
    const d = dx + dy - (i === current ? 10 : 0);
    if (d < distance) { best = i; distance = d; }
  }
  return best;
}
