// The 3D battle's cards, trainers and icons, as one module (lib/duel.ts).
import type { APIRoute } from 'astro';
import { castJs } from '../../lib/duel';

export const prerender = true;
export const GET: APIRoute = () => new Response(castJs, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
