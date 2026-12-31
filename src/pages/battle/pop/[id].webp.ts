// Each card's cutout (public/ex/media/<id>/pop.webp), at the size the 3D battle's ability bar and its announcement print it. The card
// page's own cutouts are three to eight times the weight.
import type { APIRoute } from 'astro';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { byId } from '../../../lib/cards';

export const prerender = true;
export const getStaticPaths = () => Object.keys(byId).map((id) => ({ params: { id } }));
export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? '';
  if (!(id in byId)) return new Response(null, { status: 404 });
  // the newest cards ship their cutout only at half size and smaller
  const at = (/** full size, or half */ f: string) => path.join(process.cwd(), 'public/ex/media', id, f), full = at('pop.webp');
  const cut = await sharp(existsSync(full) ? full : at('pop@0.5x.webp')).trim().resize(460, 230, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78, alphaQuality: 80 }).toBuffer();
  return new Response(new Uint8Array(cut), { headers: { 'content-type': 'image/webp' } });
};
