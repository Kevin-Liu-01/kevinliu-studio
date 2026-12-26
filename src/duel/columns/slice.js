// The slice's six cards and, for each move, the pose its art takes and the film that fills the room. Poses are the card
// room's own cut-outs (/ex/media/<id>/alt/<pose>/pop), films the rounds' own footage of the feature. `at` is the second
// the film starts on, so its best moment lands with the hit.
export const YOU = ['elo', 'bday-land', 'claude-of-tanks'];
export const FOE = ['jarhead', 'princeton-td', 'powerlifting'];
const M = '/battle/r3/media-moves', B = '/battle/r3/broadcast/media';
const m = (pose, film, at = 0, wash = false) => ({ pose, film, at, wash }); // wash: pale footage takes the card's colour
export const SHOW = {
  'claude-of-tanks': [m('sabot', `${M}/claude-of-tanks/cot-sabot-round-oct-toned.mp4`, 1.4), m('a-firing', `${M}/claude-of-tanks/cot-killcam-xray-oct.mp4`, 1.2), m('charge', `${M}/claude-of-tanks/cot-one-spec-oct.mp4`, 1), m('platoon', `${M}/claude-of-tanks/cot-column-fire-oct.mp4`, 1)],
  'bday-land': [m('toss', `${M}/bday-land/bday-999-love-clean.mp4`, 1.5), m(null, `${M}/bday-land/bday-whack-a-gnome.mp4`, 1), m('leave-a-card', `${M}/bday-land/bday-leave-a-card-clean.mp4`, 1), m('cake', `${M}/bday-land/light-a-candle.webp`)],
  elo: [m('update', `${M}/elo/elo-blind-pair.mp4`, 0, true), m('tally', `${M}/elo/elo-replay-played.mp4`, 0, true), m(null, `${M}/elo/mcp-server.webp`, 0, true), m('update', `${M}/elo/elo-change-vote.mp4`, 0, true)],
  jarhead: [m('slam', `${B}/jarhead/loop.mp4`), m(null, `${B}/jarhead/loop.mp4`, 1), m(null, `${B}/jarhead/loop.mp4`, 2), m('flight', `${B}/jarhead/loop.mp4`, 1.5)],
  'princeton-td': [m('ex3d-mortar', `${M}/princeton-td/ptd-missile-battery-clean.mp4`, 0.8), m('nassau-rev', `${M}/princeton-td/ptd-wave-schedule.mp4`, 2), m('final', `${M}/princeton-td/ptd-offscreen-layers.mp4`), m('boss-dive', `${M}/princeton-td/ptd-boss-wave-clean.mp4`, 1)],
  powerlifting: [m(null, `${B}/powerlifting/loop.mp4`, 0.4), m('crossfire', `${B}/powerlifting/loop.mp4`), m('volley', `${B}/powerlifting/loop.mp4`, 1.5), m('b-final', '/battle/r3/media/powerlifting/six-colorways.mp4', 3)],
};
export const poseSrc = (id, pose) => `/ex/media/${id}/${pose ? `alt/${pose}/` : ''}pop.webp`;
