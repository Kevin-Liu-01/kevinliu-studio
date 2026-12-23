// Keep the art, the muzzle projections and the melee contact points in the
// same coordinate system. The original landscape files live at the root.
export const view = (side, layout = 'wide') => (layout === 'wide' ? side : side + '-' + layout);
export const folder = (layout = 'wide', side = 'rival') =>
  (layout === 'wide' ? '' : layout + '/') + (side === 'player' ? 'rear/' : '');

// The board can be almost square on a landscape display with a side panel.
// Match the mat's container breakpoints and the arena's portrait formation.
export function projection(mode, portrait, aspect) {
  if (mode === 'mat') return aspect < 1.13 ? 'mat' : aspect < 1.54 ? 'tall' : 'diagonal';
  return portrait ? 'tall' : aspect < 1.24 ? 'diagonal' : 'wide';
}

// Where a fighter looks, as degrees between the screen's horizontal and its
// line to the opponent on the floor. On a wide board the pair stands almost
// level. On a tall one the rival waits further up the same floor. Within the
// few degrees the eye allows, both turn a little towards the viewer, so your
// own fighter keeps the near side of its face in sight.
export const bearing = {
  wide: { player: 18, rival: 30 },
  diagonal: { player: 39, rival: 44 },
  tall: { player: 64, rival: 66 },
  mat: { player: 76, rival: 76 },
};
// The painted floors look down about this far. The rings use its sine.
export const pitch = 0.31;

export const elevation = (layout) => (layout === 'mat' ? 0.41 : pitch);
export function facing(id, side, layout = 'wide') {
  // A gear seen edge on is only a bar, so it opens further.
  const angle = Math.max(bearing[layout][side], id === 'loop' ? 36 : 0);
  return ((side === 'player' ? -angle : angle) * Math.PI) / 180;
}
