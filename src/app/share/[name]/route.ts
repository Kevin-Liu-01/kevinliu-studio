// The generated share images (src/lib/share.ts), written once at build as /share/<name>.jpg
import { SHARES, renderShare } from '../../../lib/share';
import { text } from '../../../site/text';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SHARES).map((name) => ({ name: `${name}.jpg` }));
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  return text(new Uint8Array(await renderShare((await params).name.replace(/\.jpg$/, ''))), 'image/jpeg');
}
