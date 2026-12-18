// The battle's colours and marks. Each of the engine's seven disciplines (its ring: Infra beats Agent beats Data beats
// Game beats Shader beats Type beats Interface beats Infra) has one hue, a light and a deep stop, and a small mark. The
// scene, the effects and the HUD all read them from here, so a discipline looks the same in a chip, a beam and a burst.

/** @type {Record<string, { hue: string, light: string, deep: string, glow: string, mark: string }>} */
export const DISC = {
  Infra: { hue: '#4d8dff', light: '#a9c8ff', deep: '#1c3a8a', glow: '#6aa3ff', mark: 'M3 4h14v4H3zM3 10h14v4H3zM5 6h.01M5 12h.01' },
  Agent: { hue: '#9a6bff', light: '#d3c2ff', deep: '#3d1f8f', glow: '#b38cff', mark: 'M10 2l2.2 5.8L18 10l-5.8 2.2L10 18l-2.2-5.8L2 10l5.8-2.2z' },
  Data: { hue: '#1fcf8f', light: '#a6f2d4', deep: '#0b5c40', glow: '#3ef0a8', mark: 'M4 4c0-1.1 2.7-2 6-2s6 .9 6 2v12c0 1.1-2.7 2-6 2s-6-.9-6-2zM4 4c0 1.1 2.7 2 6 2s6-.9 6-2M4 10c0 1.1 2.7 2 6 2s6-.9 6-2' },
  Game: { hue: '#ff8a1f', light: '#ffd0a0', deep: '#8a3a00', glow: '#ffa040', mark: 'M6 7h8a4 4 0 010 8H6a4 4 0 010-8zM6 9v4M4 11h4M13 10h.01M15 12h.01' },
  Shader: { hue: '#ff3fae', light: '#ffb5df', deep: '#7d0f52', glow: '#ff6cc4', mark: 'M10 2l7 12H3zM10 2v12M3 14l7-5 7 5' },
  Type: { hue: '#ffcd2e', light: '#fff0a8', deep: '#8a6400', glow: '#ffe066', mark: 'M4 16L10 3l6 13M6.5 11h7' },
  Interface: { hue: '#22d3e6', light: '#a8f2fa', deep: '#06606b', glow: '#4ee8f8', mark: 'M3 3h14v11H3zM3 6h14M7 17h6M10 14v3' },
};
export const RING = ['Infra', 'Agent', 'Data', 'Game', 'Shader', 'Type', 'Interface'];
export const disc = (d) => DISC[d] ?? DISC.Infra;

/** A colour as `rgba()` at an alpha. */
export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
/** A colour mixed toward another by t (0..1), as hex. */
export function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const c = (s) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * t);
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
}

/** The stage themes the Arena picks from by the battle's seed: sky, horizon, floor and the light rig's colours. */
export const THEMES = [
  { id: 'night', name: 'Night Stadium', sky: ['#05070f', '#0b1230', '#23307a'], horizon: '#6f7dff', floor: ['#16203f', '#0a0f22'], line: '#8fa2ff', crowd: ['#ffd35a', '#7ec8ff', '#ff7ab8', '#ffffff'], beam: '#c8d4ff', haze: '#3a4aa8' },
  { id: 'neon', name: 'Neon Circuit', sky: ['#07020f', '#1a0630', '#4a0f5e'], horizon: '#ff4fd8', floor: ['#1b0a2e', '#08030f'], line: '#3ef0ff', crowd: ['#3ef0ff', '#ff4fd8', '#b38cff', '#ffffff'], beam: '#ffb3f0', haze: '#7a1f8f' },
  { id: 'dusk', name: 'Dusk Terrace', sky: ['#120a14', '#3d1830', '#c2553a'], horizon: '#ffb057', floor: ['#2a1a1f', '#120a0e'], line: '#ffd2a0', crowd: ['#ffd35a', '#ffb057', '#ffffff', '#ff7a5a'], beam: '#ffe2bd', haze: '#8f3a3a' },
];

/** The engine's status words, as the battle prints them. */
export const STATUS = {
  burn: { name: 'Burn', short: 'BRN', hue: '#ff6a2b' },
  poison: { name: 'Poison', short: 'PSN', hue: '#b25cff' },
  sleep: { name: 'Sleep', short: 'SLP', hue: '#8fa2c8' },
  stun: { name: 'Stun', short: 'STN', hue: '#ffd84a' },
};
export const STAT = { atk: 'Reach', def: 'Proof', spd: 'Pace' };
