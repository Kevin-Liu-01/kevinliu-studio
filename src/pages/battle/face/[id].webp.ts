// Each card's whole face, cut out of its share image (public/og/<id>.jpg has the whole card in its middle, lib/share.ts), for the 3D
// battle's plates, sheets, thrown cards and the Mat. A tenth of the share image's weight, and always cut from the one the site ships.
import type { APIRoute } from 'astro';
import path from 'node:path';
import sharp from 'sharp';
import { byId } from '../../../lib/cards';

export const prerender = true;
export const getStaticPaths = () => Object.keys(byId).map((id) => ({ params: { id } }));
export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? '';
  if (!(id in byId)) return new Response(null, { status: 404 });
  const cut = await sharp(path.join(process.cwd(), 'public/og', `${id}.jpg`)).extract({ left: 402, top: 42, width: 396, height: 553 }).webp({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(cut), { headers: { 'content-type': 'image/webp' } });
};
