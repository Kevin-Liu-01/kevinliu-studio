import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The gradient dither field guide',
  search: 'Ordered dithering explained: Bayer matrix, canvas and GLSL',
  description: 'Drag a light around a ball drawn in two colors. How a Bayer matrix fakes the shades in between, with the canvas and GLSL code.',
  written: '2026-09',
  topics: ['ordered dithering', 'Bayer matrix', 'shaders', 'canvas', 'creative coding'],
  cards: ['glyphfield'],
  ground: '#ff6a3d', ink: '#1c0b2e', accent: '#fff3d6',
  toy: 'A ball lit by a light you can drag, drawn in two colors with a dither pattern you can switch between hard edge, 2 by 2, 4 by 4 and 8 by 8.',
};
