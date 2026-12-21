// Lines on the table, figures on the controls. One stroke weight at 24 units.
const paths = {
  crest: 'M2 2l5 2 12 13-2 2L4 7zM14 20l6-6m-2 4 4 4M14 8l3-4 5-2-2 5-4 4M9 14l-3 4m-2-4 6 6m-4-2-4 4M12 1v4m-2-2h4',
  mat: 'M9 3h11v16H9zM6 6 2 8l4 13 10-1M14.5 7l2.5 4-2.5 4-2.5-4z',
  arena: 'M3 10h18v9H3zM1 19h22M7 19v-5m10 5v5-10m-5 5v-5M2 10V6l10 2 10-2v4M12 7V1l5 2-5 1',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  replay: 'M3 4v6h6M3 10a9 9 0 1 1 1 7M11 9l4 3-4 3z',
  log: 'M4 18V4a2 2 0 0 1 2-2h14v16H6a2 2 0 1 0 0 4h14m-1-4v4M8 7h8m-8 4h6',
  leave: 'M11 4H4v16h7m-1-8h12m-5-5 5 5-5 5',
  close: 'M5 5l14 14M19 5 5 19',
  guard: 'M12 2C10 4 6 5 3 5c0 9 2 13 9 17 7-4 9-8 9-17-3 0-7-1-9-3zM12 6v11',
  switch: 'M2 8h18l-5-5m7 13H4l5 5',
  kit: 'M3 7h18v14H3zM8 7V3h8v4M12 11v6m-3-3h6',
  auto: 'M5 5a10 10 0 0 1 16 5l1 3-5-2M19 19A10 10 0 0 1 3 14l-1-3 5 2M10 8l6 4-6 4z',
  star: 'M12 0Q13 11 24 12 13 13 12 24 11 13 0 12 11 11 12 0Z',
  atk: 'M4 20 9 15m-5-2 7 7m-3-6L17 3l5-1-1 5-11 9',
  spd: 'M14 1 4 14h7l-1 9 10-13h-7z',
  aim: 'M12 2v5m0 10v5M2 12h5m10 0h5m-2 0a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-9 0h2',
  pp: 'M5 6v12m7-15v18m7-15v12',
  tower: 'M4 2h4v4h2V2h4v4h2V2h4v7l-3 3 2 10H5l2-10-3-3zm3 10h10m-5 10v-5',
  fast: 'M2 6l7 6-7 6m10-12 7 6-7 6',
  info: 'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M12 11v6m0-10v.1',
  Game: 'M8 6h8q4 0 5 6l1 6q0 4-6-2H8q-6 6-6 2l1-6q1-6 5-6M8 9v5m-2-2h4m7-2v.1m-2 2v.1',
  Shader: 'M12 2l10 18H2zM12 2v13l10 5M2 20l10-5',
  Type: 'M4 20 12 3l8 17m-13-5h10',
  Data: 'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
  Agent: 'M12 2q1 9 10 10-9 1-10 10-1-9-10-10Q11 11 12 2z',
  Infra: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h1M7 17h1',
  Interface: 'M2 4h20v14H2zM2 9h20M9 21h6M7 6.5h.1',
};
export function icon(name) {
  return `<svg class="ic i-${name}" aria-hidden="true" viewBox="0 0 24 24" fill="${name === 'star' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${paths[name] || paths.star}"/></svg>`;
}

// The large move engravings read by silhouette, even on a narrow command key.
const sigils = {
  dart: 'M6 50 33 13l24-7-7 24L14 57l12-18z M30 35 49 14 35 32z M5 38l18-22L5 31z M26 59l22-18-15 18z',
  aim: 'M29 1h6l-2 23h-2zM29 63h6l-2-23h-2zM1 29v6l23-2v-2zM63 29v6l-23-2v-2zM32 8a24 24 0 1 0 0 48 24 24 0 1 0 0-48m0 4a20 20 0 1 0 0 40 20 20 0 1 0 0-40M32 26l6 6-6 6-6-6z',
  ward: 'M32 3 56 13Q56 44 32 61 8 45 8 13z M32 9 13 16Q14 42 32 54 51 41 51 16zM32 13l4 14 10 3-10 4-4 14-4-14-10-4 10-3z',
  volley: 'M3 42 23 12 36 6l-5 13zM6 58l29-34 14-9-7 15zM20 61l26-25 14-6-8 13z',
  blade: 'M11 34 30 53l-6 1-6-6-9 12-6-6 12-9-6-6zM18 35 48 7l11-4-3 13-28 29z M25 36l29-27-26 30z',
  pulse: 'M36 0 8 36h19l-3 28 32-39H38l7-23z M7 24l9-15 6 1z M44 55l12-15-6 17z',
  bloom:
    'M32 0Q34 28 60 32 34 35 32 64 29 36 4 32 29 29 32 0M9 41l8-6 5 4L6 52z M43 22l14-13-4 12-5 5z M13 12l11 11-6 3z M43 42l8-4 3 17z',
};
export function sigil(key) {
  return `<svg aria-hidden="true" class="sigil" viewBox="0 0 64 64" fill="currentColor" fill-rule="evenodd"><path d="${sigils[key]}"/></svg>`;
}

// Four-colour print. The plate sits behind the cutout with a fine
// halftone and highlights that catch the light as the card tilts.
export const plate = `<svg class="plate-art" viewBox="0 0 260 218" preserveAspectRatio="none" aria-hidden="true" fill="white">
 <circle cx="130" cy="128" r="89" opacity=".25"/>
 <circle cx="130" cy="128" r="96" stroke="white" stroke-width="1.5" stroke-dasharray="2 4" fill="none" opacity=".8"/>
 <path opacity=".32" d="M0 112 64 137 12 90 116 140 79 200H0ZM260 124 227 137 260 108V73L148 170 224 192 260 182Z"/>
 <path opacity=".45" d="M0 177Q48 165 65 185T115 179Q145 202 178 185T260 175V218H0Z"/>
 <path d="M17 76Q27 76 28 63Q29 75 39 76Q29 77 28 88Q27 78 17 76M191 36Q200 35 201 24Q202 35 211 36Q202 37 201 47Q200 37 191 36M213 54Q228 53 229 36Q230 53 245 54Q230 55 229 72Q228 55 213 54"/>
</svg>`;
