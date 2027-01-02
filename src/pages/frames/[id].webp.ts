import { fighters } from '../../lib/cards';
import { rimFor } from '../../lib/rims';

export const getStaticPaths = () => fighters.map(({ id }) => ({ params: { id } }));
export const GET = async ({ params }: { params: { id: string } }) =>
  new Response(new Uint8Array((await rimFor(params.id)).full), { headers: { 'Content-Type': 'image/webp' } });
