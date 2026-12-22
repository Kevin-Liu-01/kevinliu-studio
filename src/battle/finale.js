import { moveCamera, victoryPath } from './camera.js';
import { cheer } from './sprites.js';
import { respond, cheerTime } from './trainers.js';
import { gaitOf } from './travel.js';

// Gold and team-coloured foil fan out from the two edges of the stage.
function confetti(frame, start, at) {
  for (let i = 0; i < 24; i++) {
    const fleck = document.createElement('i');
    frame.append(fleck);
    const dir = i % 2 ? 1 : -1;
    const reach = 18 + ((i * 29) % 57);
    const lift = 0.48 + ((i * 17) % 49) / 100;
    const arc = Array.from({ length: 13 }, (_, j) => {
      const t = j / 12;
      const x = dir * reach * (1 - (1 - t) ** 2);
      const y = 4 * t * (t - 1) * lift + t * t * 0.17;
      return {
        transform: `translate(${x}cqw,${y * 100}cqh) rotate(${dir * (270 + i * 19) * t}deg) scaleX(${0.65 + Math.cos(t * 13 + i) * 0.35})`,
        opacity: Math.min(1, t * 8, (1 - t) * 5),
      };
    });
    at(start + (i % 5) * 32, fleck, arc, 890 + (i % 4) * 42);
  }
}

export function finale(board, winner, from, animate, rate) {
  const world = board.querySelector('.world');
  const side = world.querySelector(`.side[data-side="${winner}"]`);
  const other = world.querySelector(`.side:not([data-side="${winner}"])`);
  const trainer = side.querySelector('.trainer');
  const actor = side.querySelector('.actor');
  const fighter = actor.querySelector('.fighter');
  const sprite = fighter.querySelector('.figure');
  const box = board.getBoundingClientRect();
  const camera = victoryPath(box, trainer.getBoundingClientRect(), actor.getBoundingClientRect(), from);
  const cue = camera.duration;
  const duration = cue + cheerTime;
  function at(delay, node, frames, ms, easing = 'linear') {
    const motion = animate(node, frames, ms, easing, 'both');
    if (delay) motion.effect.updateTiming({ delay: delay / rate });
    return motion;
  }

  // The lens stops before either winner starts celebrating.
  const now = at.bind(null, 0);
  moveCamera(world, camera, now, box);
  const fade = [{ opacity: 1 }, { opacity: 0 }];
  at(0, board.querySelector('.score'), fade, 320);
  for (const reserve of side.querySelectorAll('.reserve')) at(0, reserve, fade, 330);
  respond(other.dataset.side, 'lose', now);
  at(260, other, fade, 520, 'ease-in-out');
  const frame = document.createElement('div');
  frame.className = 'victory-frame';
  frame.dataset.side = winner;
  frame.setAttribute('aria-hidden', 'true');
  board.append(frame);
  const curtain = at(
    0,
    frame,
    [{ opacity: 0 }, { opacity: 1, offset: 0.31 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }],
    duration,
  );
  confetti(frame, cue + 240, at);

  const together = at.bind(null, cue);
  respond(winner, 'win', together);
  cheer(sprite, cheerTime, together);
  const gait = gaitOf(sprite.dataset.model);
  const fly = gait === 'fly' || gait === 'float';
  const lift = fly ? 9 : gait === 'drive' || gait === 'roll' ? 1 : 7;
  const hop = (offset, y, scale, angle) => ({
    offset,
    transform: `translateY(${y}%) rotate(${angle}deg) scaleY(${scale})`,
    easing: 'ease-in-out',
  });
  together(
    fighter,
    [
      hop(0, 0, 1, 0),
      hop(0.15, 0, 0.94, 0),
      hop(0.33, -lift, 1.02, -3),
      hop(0.48, 0, fly ? 1 : 0.94, 1),
      hop(0.66, -lift * 0.62, 1.02, 3),
      hop(0.78, 0, 0.98, 0),
      hop(1, 0, 1, 0),
    ],
    cheerTime,
  );
  for (const node of document.querySelectorAll('#moves, .command-row')) {
    at(duration - 280, node, [{}, { opacity: 0 }], 280);
  }

  return {
    finished: curtain.finished.catch(() => {}),
    clear: () => frame.remove(),
    // Read the final composition once, before the command panel changes height.
    capture: () => ({
      height: box.height,
      subjects: [world.querySelector('.sky'), trainer, actor].map((node) => [node, node.getBoundingClientRect()]),
    }),
  };
}

// Start the results at the exact pixel bounds of the held shot. Restore the
// normal wide composition in the new grid without animating layout per frame.
export function revealResults(board, previous, animate) {
  const world = board.querySelector('.world');
  const box = world.getBoundingClientRect();
  const ratio = previous.height / box.height;
  const layout = previous.subjects.map(([node, before]) => [node, before, node.getBoundingClientRect()]);
  const ease = 'cubic-bezier(.4,0,.2,1)';
  // Keep the frame edge and panel touching even on short, landscape screens.
  animate(
    world,
    [
      { transformOrigin: 'top', transform: `scaleY(${ratio})` },
      { transformOrigin: 'top', transform: 'none' },
    ],
    780,
    ease,
  );
  animate(
    board.querySelector('#result'),
    [{ transform: `translateY(${previous.height - box.height}px)` }, { transform: 'none' }],
    780,
    ease,
  );
  for (const [node, before, after] of layout) {
    const x = before.left - after.left;
    const y = (before.top - box.top) / ratio - (after.top - box.top);
    const transform = `translate(${x}px, ${y}px) scale(${before.width / after.width},${before.height / after.height / ratio})`;
    animate(
      node,
      [
        { transform, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ],
      780,
      ease,
    );
  }
  animate(
    board.querySelector('.side:not([data-stance=won])'),
    [{ opacity: 0 }, { opacity: 0, offset: 0.38 }, { opacity: 1 }],
    780,
    'linear',
  );
  animate(
    board.querySelector('#result>div'),
    [
      { opacity: 0, transform: 'translateY(28px) scale(.96)' },
      { opacity: 0, transform: 'translateY(28px) scale(.96)', offset: 0.22 },
      { opacity: 1, transform: 'none' },
    ],
    680,
    'ease-out',
  );
}
