// Each piece is drawn on the same 24px grid. Keep the solid outline
// and reflected edge at small sizes without loading a sheet or a font.
const pieces = {
  overclock: {
    tint: '#ff784a',
    paths: [
      ['#28304e', 'M6 1h3v3h2V1h2v3h2V1h3v3h2v2h3v3h-3v2h3v2h-3v2h3v3h-3v2h-2v3h-3v-3h-2v3h-2v-3H9v3H6v-3H4v-2H1v-3h3v-2H1v-2h3V9H1V6h3V4h2z'],
      ['#ffb72e', 'M7 2h1v2H7zm5 0h1v2h-1zm4 0h1v2h-1zM2 7h2v1H2zm0 5h2v1H2zm0 4h2v1H2zM20 7h2v1h-2zm0 5h2v1h-2zm0 4h2v1h-2zM7 20h1v2H7zm5 0h1v2h-1zm4 0h1v2h-1z'],
      ['#bb3234', 'M5 5h14v14H5z'], ['#ff7044', 'M5 5h13v12H5z'],
      ['#ffb061', 'M5 5h12v1H6v10H5z'], ['#662342', 'M7 7h10v10H7z'],
      ['#ffcd3e', 'M12 7h3l-2 4h3l-6 7 1-5H8z'], ['#fff9d3', 'M12 7h2l-4 6H8z'],
    ],
  },
  firewall: {
    tint: '#4b94ff',
    paths: [
      ['#152c58', 'M10 1h4v1h3v1h3v1h2v9h-1v3h-2v2h-2v2h-2v1h-2v2h-2v-2H9v-1H7v-2H5v-2H3v-3H2V4h2V3h3V2h3z'],
      ['#79b9eb', 'M10 3h4v1h4v1h2v8h-1v2h-2v2h-2v2h-2v1h-2v-1H9v-2H7v-2H5v-2H4V5h3V4h3z'],
      ['#e2f9ff', 'M10 3h4v1h4v1h2v1H6v7H4V5h3V4h3z'],
      ['#1a4dc2', 'M10 5h4v1h4v7h-1v2h-2v2h-2v1h-2v-1H9v-2H7v-2H6V6h4z'],
      ['#378eff', 'M10 5h2v13h-1v-1H9v-2H7v-2H6V6h4z'],
      ['#9feeff', 'M11 8h2v2h3v2h-3v3h-2v-3H8v-2h3z'], ['#fff', 'M11 8h1v4H8v-2h3z'],
    ],
  },
  'turbo-mode': {
    tint: '#f2b52f',
    paths: [
      ['#ee6037', 'M4 13h6v6H8v2H5v1H1v-4h1v-3h2z'], ['#ffda34', 'M5 14h4v4H7v1H5v1H3v-3h2z'],
      ['#32274c', 'M2 10h2V8h5V6h2V4h3V2h3V1h6v6h-1v3h-2v3h-2v2h-2v5h-2v2h-3v-4H8v-2H6v-3H2z'],
      ['#fa5848', 'M4 11h1V9h5l-2 3H4zm8 6 3-3v5h-1v1h-2zM17 3h5v4z'],
      ['#eda336', 'M7 12h1v-2h2V8h2V6h2V5h2V3h2l3 3v2h-2v3h-2v2h-2v2h-2v1h-3z'],
      ['#fff197', 'M7 12h1v-2h2V8h2V6h2V5h2V3h2v2L9 14z'],
      ['#32274c', 'M13 6h4v1h1v4h-1v1h-4v-1h-1V7h1z'], ['#59dfff', 'M14 7h2v1h1v2h-1v1h-2v-1h-1V8h1z'],
      ['#fff', 'M14 7h2v2h-2zM5 16h2v2H5z'],
    ],
  },
  'code-snippet': {
    tint: '#34c6ae',
    paths: [
      ['#192942', 'M3 3h18v1h2v15h-2v2H3v-1H1V4h2z'],
      ['#329f9e', 'M3 5h18v14H3z'], ['#9ff1d7', 'M3 5h18v3H4v10H3z'],
      ['#113750', 'M5 8h14v9H5zM5 6h1v1H5zm2 0h1v1H7zm2 0h1v1H9z'],
      ['#46ffc5', 'M7 9h2v1h1v1h2v3h-2v1H9v1H7v-2h1v-1h2v-1H8v-1H7zm5 5h5v2h-5z'],
      ['#fff', 'M3 5h14v1H3zm4 4h2v1H7z'],
    ],
  },
  'api-key': {
    tint: '#ffb22b',
    paths: [
      ['#472943', 'M13 1h7v2h2v2h1v7h-2v2h-2v1h-6v2h-2v3H8v3H1v-7h2v-2h2v-2h2v-2h2V5h2V3h2z'],
      ['#c57029', 'M13 3h7v2h1v7h-2v1h-7v2H9v3H6v3H3v-5h2v-2h2v-2h2v-2h2V5h2z'],
      ['#ffca32', 'M13 3h7v2h1v5h-2v2h-6l-9 9H3v-5h2v-2h2v-2h2v-2h2V5h2z'],
      ['#713835', 'M15 5h4v4h-4z'], ['#fff6a3', 'M13 3h6v1h-5v2h-2v3h-1V5h2zM3 16h2v-2h2v-2h2v-2h2l-8 8zM15 9h4v1h-4z'],
      ['#fff', 'M5 2h1v2h2v1H6v2H5V5H3V4h2z'],
    ],
  },
  'server-patch': {
    tint: '#48c073',
    paths: [
      ['#1a2848', 'M5 2h13v2h2v16H1V6h2V4h2z'],
      ['#93aacd', 'M6 3h11v2h1v1H3V5h3zM3 8h15v4H3zm0 6h15v4H3z'],
      ['#e7f5ff', 'M6 3h9v1H6zM3 8h15v1H3zm0 6h11v1H3z'],
      ['#30446b', 'M5 9h6v2H5zm0 6h6v2H5z'], ['#66ffaf', 'M14 9h2v2h-2z'],
      ['#133748', 'M15 10h5v4h4v5h-4v4h-5v-4h-4v-5h4z'],
      ['#1aba66', 'M16 11h3v4h4v3h-4v4h-3v-4h-4v-3h4z'], ['#acffb0', 'M16 11h3v1h-2v4h-5v-1h4z'],
    ],
  },
  'system-restore': {
    tint: '#fe658a',
    paths: [
      ['#542240', 'M4 3h6v2h4V3h6v2h2v2h1v6h-2v2h-2v2h-2v2h-2v2h-2v1h-2v-1H9v-2H7v-2H5v-2H3v-2H1V7h1V5h2z'],
      ['#cb235c', 'M4 5h6v1h1v1h2V6h1V5h6v2h1v6h-2v2h-2v2h-2v2h-2v1h-2v-1H9v-2H7v-2H5v-2H3V7h1z'],
      ['#ff5276', 'M4 5h6v1h1v1h2V6h1V5h5v6h-2v2h-2v2h-2v2H9v-1H7v-2H5v-2H3V7h1z'],
      ['#ffadb5', 'M5 6h4v1H6v2H4V7h1zm10 0h3v1h-3z'],
      ['#fff', 'M5 6h3v1H6v1H5zm6 3h2v2h3v2h-3v3h-2v-3H8v-2h3z'],
    ],
  },
  debugger: {
    tint: '#68b6fc',
    paths: [
      ['#192b4c', 'M6 1h8v1h2v2h2v2h1v8h-1v1h1v1h2v2h2v4h-1v1h-4v-2h-2v-2h-1v-1h-1v1H6v-1H4v-2H2v-2H1V6h1V4h2V2h2z'],
      ['#4a81c7', 'M6 3h8v1h2v2h1v8h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2z'],
      ['#b8efff', 'M6 4h8v2h2v7h-2v2H6v-2H4V6h2z'],
      ['#202846', 'M7 5h1v1h4V5h1v2h-1v1h2v1h1v1h-1v2h1v1h-2v1H7v-1H5v-1h1v-2H5V9h1V8h2V7H7z'],
      ['#ff5347', 'M7 9h2v4H7zm4 0h2v4h-2z'], ['#ffba43', 'M16 17h2v1h1v1h2v2h-2v-1h-1v-1h-2z'],
      ['#fff', 'M6 3h7v1H6v2H4v4H3V6h1V4h2z'],
    ],
  },
  rollback: {
    tint: '#ab82ff',
    paths: [
      ['#302449', 'M4 1h16v4h-1v4h-2v2h-2v2h2v2h2v4h1v4H4v-4h1v-4h2v-2h2v-2H7V9H5V5H4z'],
      ['#9870ed', 'M5 2h14v2H5zm0 18h14v2H5z'],
      ['#d8baff', 'M5 2h11v1H5zm0 18h11v1H5z'],
      ['#d6f2ff', 'M7 5h10v4h-2v2h-2v2h2v2h2v4H7v-4h2v-2h2v-2H9V9H7z'],
      ['#ff9c33', 'M8 7h8v2h-2v1h-1v2h-2v-2h-1V9H8zm3 6h2v1h-2zm0 2h2v1h2v1h1v2H8v-2h1v-1h2z'],
      ['#fff', 'M7 5h1v4H7zm0 10h1v4H7zM9 7h4v1H9z'],
    ],
  },
};

export function kitArt(id) {
  if (!Object.hasOwn(pieces, id)) return '';
  const { paths } = pieces[id];
  return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${paths
    .map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('')}</svg>`;
}
export const kitTint = (id) => pieces[id].tint;
