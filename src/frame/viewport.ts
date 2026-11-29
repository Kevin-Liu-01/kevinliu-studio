// Each page group's viewport (Next's viewport export): the site's, with its theme colors, and the battle's.
import type { Viewport } from 'next';

// the battle page keeps the rounds' viewport only (no theme colors: the battle paints its own frame)
export const battleViewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#e9e4dc' }, { media: '(prefers-color-scheme: dark)', color: '#1d1a17' }],
};
