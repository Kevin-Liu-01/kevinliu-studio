import type { Post } from '../posts';
export const POST: Omit<Post, 'id'> = {
  title: 'The AI look is a pile of defaults',
  search: 'Why AI-generated websites all look the same, and the fix',
  description: 'Purple gradient, sparkle, three cards, fake logos. Take the defaults off one by one and watch a page turn into a real product.',
  written: '2026-09',
  topics: ['AI-generated websites', 'web design', 'landing pages', 'design criticism', 'AI coding agents'],
  cards: ['claude-of-tanks'],
  ground: '#6d3bf5', ink: '#ffffff', accent: '#d6ff3f',
  toy: 'A landing page made of seven AI defaults, under a slop meter at 100 percent. Each one you fix is replaced by the real product, until the page is a full picture of the game Claude of Tanks with its name and one button.',
};
