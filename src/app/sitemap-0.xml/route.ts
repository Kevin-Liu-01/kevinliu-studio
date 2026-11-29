import { urlset } from '../../site/sitemap';
import { text, XML } from '../../site/text';

export const dynamic = 'force-static';
export const GET = () => text(urlset(), XML);
