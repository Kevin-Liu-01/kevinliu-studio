// The 3D printing of every card, for the wall's own scripts (src/lib/full.ts).
import type { APIRoute } from 'astro';
import { prints } from '../lib/prints';

export const prerender = true;
export const GET: APIRoute = () => new Response(prints, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
