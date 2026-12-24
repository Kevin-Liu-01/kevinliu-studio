// A card page's move pictures. A tap pins one animation at a time, while hover owns it only until the pointer leaves.
import { play, playing, quiet, stop, whenOver } from './move-stage.js';
const list = document.querySelector('.cp-moves');
let held;
function end() {
  held?.setAttribute('aria-pressed', 'false');
  held = undefined;
  stop();
}
const start = (button) => play(button, button.dataset.project, JSON.parse(button.dataset.move));
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) if (!entry.isIntersecting && entry.target === playing()) end();
});
for (const button of list.querySelectorAll('.mv')) {
  observer.observe(button);
  button.onclick = () => {
    if (held === button) return end();
    held?.setAttribute('aria-pressed', 'false');
    start(button);
    held = button;
    button.setAttribute('aria-pressed', 'true');
  };
  button.parentElement.onpointerenter = (e) => {
    if (!held && e.pointerType === 'mouse' && !quiet()) start(button);
  };
  button.parentElement.onpointerleave = () => {
    if (!held && playing() === button) stop();
  };
}
whenOver(end);
