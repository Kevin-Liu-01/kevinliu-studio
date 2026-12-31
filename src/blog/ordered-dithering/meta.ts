import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'Where the error goes',
  search: 'Dithering, leap days and who gets the rounding error',
  description: 'Every dot in a dithered picture is wrong, and the picture is right. Rounding always leaves something over. The question is who gets it.',
  written: '2026-12',
  topics: ['dithering', 'rounding errors', 'project estimates', 'creative coding'],
  cards: ['glyphfield'],
  ground: '#ff6a3d', ink: '#1c0b2e', accent: '#fff3d6',
  toy: 'A ball lit by a light you can drag, drawn in two colors with a dither pattern you can switch between hard edge, 2 by 2, 4 by 4 and 8 by 8.',
};
