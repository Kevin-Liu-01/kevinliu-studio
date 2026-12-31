import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'How two colors can make a round ball',
  search: 'Ordered dithering: how two colors make a round ball',
  description: 'Almost every dot in the picture is the wrong shade, and the ball still looks round. Notes on dithering, and on a calendar that drifted.',
  written: '2026-12',
  topics: ['ordered dithering', 'Bayer matrix', 'rounding errors', 'creative coding'],
  cards: ['glyphfield'],
  ground: '#ff6a3d', ink: '#1c0b2e', accent: '#fff3d6',
  art: 'A ball built from pegs of two colors watches one side of itself come apart into loose dots',
  toy: 'A ball lit by a light you can drag, drawn in two colors with a dither pattern you can switch between hard edge, 2 by 2, 4 by 4 and 8 by 8.',
};
