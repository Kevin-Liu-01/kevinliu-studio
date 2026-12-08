// /about's binder pictures (src/lib/share.ts thumbs), written once at build as /share/pocket/<id>.webp and <id>@0.5x.webp
import { thumbs, renderThumb } from '../../../lib/share';
export const getStaticPaths = () => thumbs().map((name) => ({ params: { name } }));
export const GET = async ({ params }: { params: { name: string } }) => new Response(new Uint8Array(await renderThumb(params.name)), { headers: { 'Content-Type': 'image/webp' } });
