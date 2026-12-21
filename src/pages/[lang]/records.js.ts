// A translated wall's lens records (src/lib/i18n-room.ts recordsJs), run by its shim after the page has loaded and
// cached by content address (vercel.json)
import { fighters } from '../../lib/cards';
import { recordsJs } from '../../lib/i18n-room';
import { OTHER } from '../../i18n/locales.mjs';
export const getStaticPaths = () => OTHER.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: string } }) => new Response(recordsJs(params.lang, fighters), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
