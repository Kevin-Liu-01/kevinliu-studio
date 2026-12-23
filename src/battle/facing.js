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
