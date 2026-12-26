import { wallPreview } from '../../lib/rims';
export const GET = async () => new Response(await wallPreview(), { headers: { 'Content-Type': 'text/css' } });
