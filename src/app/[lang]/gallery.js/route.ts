// A translated wall's lens sheets and labels (src/lib/i18n-room.ts), cached by content address (vercel.json)
import { fighters } from '../../../lib/cards';
import { galleryShim } from '../../../lib/i18n-room';
import { OTHER } from '../../../i18n/locales.mjs';
import type { LangParams } from '../../../site/params';
import { text, JS } from '../../../site/text';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => OTHER.map((lang) => ({ lang }));
export async function GET(_: Request, { params }: LangParams) { return text(galleryShim((await params).lang, fighters), JS); }
