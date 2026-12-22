// These imports are URLs only. Two views of the same move share a single bitmap.
import reset from './moves/reset.webp?url';
const prints = import.meta.glob('./moves/*.webp', { eager: true, query: '?url', import: 'default' });
export const movePrint = (id, key) => prints[`./moves/${id}.${key}.webp`] || reset;
