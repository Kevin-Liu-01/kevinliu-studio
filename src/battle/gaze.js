import { pitch } from './facing.js';

// Angles on the floor relative to the trainer's own touchline. Negative
// looks into the field, positive looks toward the near edge.
export const bearings = [-110, -88, -66, -44, -22, 0, 22, 44, 66, 88, 110];
export const homeBearing = (layout) => layout === 'wide' ? 22 : layout === 'tall' ? 66 : 44;
// Rest, windup, release, point. Hold the throw itself at eye level so
// the object leaves the original fingertip pixel.
export const looks = [[0, -1], [0, 0], [0, 1], [1, 0], [2, 0], [3, -1], [3, 0], [3, 1]];
export const poses = [[0, 5, 6, 4], [12, 14, 15, 13]];
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const mix = (a, b, t) => a + (b - a) * t;

// Interpolate the actual route, including the lift of a jump or wingbeat.
// Heights steer the eyes, while the floor marks steer the shoulders.
export function focusOn(route, t) {
  // Sidesteps and multi-shot holds have unequal beats. The longer paths
  // are sampled uniformly, and a two-point blend is always local.
  const time = clamp(t, 0, 1);
  const timed = route.length > 2 && route[0].offset === 0 && route.at(-1).offset === 1;
  const i = time * (route.length - 1);
  const end = timed ? route.findIndex((p) => p.offset >= time) : Math.ceil(i);
  const a = route[Math.max(0, end - 1)], b = route[end];
  const blend = !end ? 0 : timed ? (time - a.offset) / (b.offset - a.offset) : i - end + 1;
  return {
    x: mix(a.x, b.x, blend),
    y: mix(a.gazeY ?? a.y, b.gazeY ?? b.y, blend),
    floor: mix(a.floor, b.floor, blend),
  };
}

export function switchFocus(outgoing, incoming, fallen) {
  return incoming.map((point, i) => {
    if (fallen) return point;
    const t = clamp((point.offset - 0.35) / 0.29, 0, 1);
    return focusOn([outgoing[i], point], t * t * (3 - 2 * t));
  });
}

export function sightline(eye, target, rear) {
  const across = (target.x - eye.x) * (rear ? 1 : -1);
  const depth = (target.floor - eye.floor) / Math.sin(pitch);
  const distance = Math.max(eye.height * 0.32, Math.hypot(across, depth));
  const vertical = (target.y - eye.y) / distance;
  return {
    yaw: clamp(Math.atan2(depth, Math.max(across, -Math.abs(depth) * 0.36)) * 180 / Math.PI, -110, 110),
    pitch: vertical < -0.07 ? -1 : vertical > 0.21 ? 1 : 0,
  };
}

export function watchPath(eye, rear, route, duration) {
  const count = Math.ceil(duration / 20);
  const keys = [];
  const home = eye.home ?? sightline(eye, route[0], rear).yaw;
  let yaw = home;
  for (let i = 0; i <= count; i++) {
    const offset = i / count;
    const look = sightline(eye, focusOn(route, offset + 35 / duration), rear);
    // Anticipate with the eyes. A short, rate-limited pivot keeps the torso
    // from snapping when a fighter passes close to the trainer.
    const remaining = (1 - offset) * duration;
    const weight = clamp(Math.min(offset * duration / 70, (remaining - 38) / 125), 0, 1);
    const target = mix(home, look.yaw, weight);
    // Leave enough steps to come home before the tracking layer fades.
    const limit = (count - i) * 15;
    yaw = clamp(yaw + clamp((target - yaw) * 0.52, -15, 15), home - limit, home + limit);
    const column = Math.round((yaw - bearings[0]) / (bearings[1] - bearings[0]));
    const tilt = i && remaining > 65 ? look.pitch : 0;
    if (keys.at(-1)?.column !== column || keys.at(-1)?.pitch !== tilt)
      keys.push({ offset, column, pitch: tilt });
  }
  return keys;
}

// The existing gesture supplies the arm timing and fades. Turn only the
// visible pose, stepping between complete drawings on the same action clock.
export function watchFrames(keys, path, rear) {
  const offsets = new Set([...keys, ...path].map((key) => key.offset));
  return [...offsets].sort((a, b) => a - b).map((offset) => {
    const key = keys.findLast((k) => k.offset <= offset);
    const { column, pitch } = path.findLast((k) => k.offset <= offset);
    const pose = poses[Number(rear)].indexOf(key.cell);
    const nod = pose === 1 || pose === 2 ? 0 : pitch;
    const row = Number(rear) * looks.length + looks.findIndex(([p, n]) => p === pose && n === nod);
    return {
      offset,
      easing: 'step-end',
      backgroundPosition: `${(100 * column) / (bearings.length - 1)}% ${(100 * row) / (2 * looks.length - 1)}%`,
    };
  });
}

export function watch(el, rear, duration, animate, keys, { box, route }) {
  const rect = el.getBoundingClientRect();
  const layout = el.closest('.side').querySelector('.figure').dataset.layout;
  const eye = {
    height: rect.height,
    home: (rear ? -1 : 1) * homeBearing(layout),
    x: rect.left - box.left + rect.width / 2,
    y: rect.top - box.top + rect.height * 0.24,
    floor: rect.top - box.top + rect.height * 0.91,
  };
  const path = watchPath(eye, rear, route, duration);
  const layer = document.createElement('div');
  layer.className = 'tracking';
  layer.style.visibility = 'hidden';
  el.append(layer);
  const art = new Image();
  art.src = el.dataset.gaze;
  for (const frames of keys) {
    const pose = document.createElement('b');
    layer.append(pose);
    pose.style.backgroundImage = `url("${art.src}")`;
    pose.style.backgroundSize = `${bearings.length * 100}% ${looks.length * 200}%`;
    animate(pose, watchFrames(frames, path, rear), duration, 'linear');
    animate(pose, frames.map(({ offset, opacity, easing }) => ({ offset, opacity, easing })), duration, 'linear');
  }
  // Keep the normal gesture if the second sheet is still on the wire.
  const fade = [0, 0.07, 0.91, 1].map((offset, i) => ({ offset, opacity: i === 1 || i === 2 ? 1 : 0 }));
  const motion = animate(layer, fade, duration, 'linear');
  const base = animate(el.firstElementChild, [{ opacity: 1 }, { opacity: 1 }], duration, 'linear');
  const clear = () => layer.remove();
  if (!motion) return clear();
  motion.finished.then(clear, clear);
  art.decode().then(() => {
    if (!layer.isConnected) return;
    layer.style.visibility = '';
    base.effect.setKeyframes(fade.map(({ offset, opacity }) => ({ offset, opacity: 1 - opacity })));
  }, clear);
}
