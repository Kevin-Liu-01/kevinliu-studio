// A translated wall's frame names (src/lib/i18n-room.ts frameNamesJs), cached by content address (the shim names it)
import { frameNamesJs } from '../../lib/i18n-room';
import { OTHER } from '../../i18n/locales.mjs';
export const getStaticPaths = () => OTHER.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: string } }) => new Response(frameNamesJs(params.lang), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
