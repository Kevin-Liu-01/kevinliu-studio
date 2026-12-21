// A translated wall's labels and frame names (src/lib/i18n-room.ts; its lens records are records.js), cached by content
// address (vercel.json)
import { galleryShim } from '../../lib/i18n-room';
import { OTHER } from '../../i18n/locales.mjs';
export const getStaticPaths = () => OTHER.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: string } }) => new Response(galleryShim(params.lang), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
