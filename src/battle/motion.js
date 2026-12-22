// Cell ranges shared by the offline rig and the player. Every gesture starts at
// the same neutral joint angles. Partial poses can be traversed in either direction.
export const cells = {
  idle: [0, 15],
  draw: [16, 22],
  release: [23, 27],
  recover: [28, 36],
  hit: [37, 41],
  guard: [42, 46],
  tired: [47, 51],
  fall: [52, 57],
  celebrate: [58, 63],
};
export const size = 8;
export const fireAt = 0.245;
export const shotTime = 980;

export function path(from, to) {
  const step = Math.sign(to - from);
  return Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + step * i);
}

export function toNeutral(cell) {
  if (cell <= cells.idle[1]) {
    return cell <= size ? path(cell, 0) : [...path(cell, cells.idle[1]), 0];
  }
  for (const [first, last] of Object.values(cells)) {
    if (cell >= first && cell <= last) return [...path(cell, first), 0];
  }
  return [0];
}

export const restCell = {
  idle: 0,
  guard: cells.guard[1],
  tired: cells.tired[1],
  sleep: cells.tired[1],
  down: cells.fall[1],
  won: cells.celebrate[1],
};

export function span(sequence, from, to) {
  return sequence.map((cell, i) => [from + ((to - from) * i) / Math.max(1, sequence.length - 1), cell]);
}

export function action(name, from, hold = 0) {
  const sequence = span(toNeutral(from), 0, 0.12);
  const add = (steps, a, b) => sequence.push(...span(steps, a, b));
  if (name === 'win') {
    add(path(...cells.celebrate), 0.16, 0.33);
    add(path(restCell.won, cells.celebrate[0] + 1), 0.42, 0.54);
    add(path(cells.celebrate[0] + 1, restCell.won), 0.56, 0.67);
    sequence.push([1, restCell.won]);
  } else if (name === 'cast') {
    add(path(...cells.draw), 0.14, fireAt - 0.035);
    add(path(...cells.release), fireAt + 0.045, 0.41);
    add([...path(...cells.recover), 0], 0.445, 0.82);
    // Additional groups fire from the same loaded cel. Stretch the hold
    // alone so anticipation and recoil keep their original speed.
    if (hold) return sequence.map(([t, c]) => [(t * shotTime + (t > fireAt ? hold : 0)) / (shotTime + hold), c]);
  } else if (name === 'hurt' || name === 'out') {
    add(path(...cells.hit), 0.14, 0.32);
    if (name === 'out') add(path(...cells.fall), 0.4, 0.85);
    else add(toNeutral(cells.hit[1]), 0.39, 0.93);
  } else {
    const range = name === 'guard' ? cells.guard : cells.celebrate;
    add(path(...range), 0.145, 0.36);
    add(toNeutral(range[1]), 0.54, 0.86);
  }
  return sequence;
}
