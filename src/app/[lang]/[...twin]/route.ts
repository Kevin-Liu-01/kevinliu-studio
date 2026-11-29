// Every page's Markdown twin, in every language, from one registry: TWINS (src/lib/twins.ts) maps a page's path to its
// twin, and twinPath names the file (/index.md, /es/index.md, /cards/elo.md).
import { TWINS, twinPath } from '../../../lib/twins';
import { entry } from '../../../lib/checked.ts';
import { split } from '../../../i18n/locales.mjs';
import { text, MD } from '../../../site/text';

export const dynamic = 'force-static';
export const dynamicParams = false;
type Params = { params: Promise<{ lang: string; twin: string[] }> };

// the twin's file under its language: /es/cards/elo.md is lang es, twin [cards, elo.md]; English is lang en
export const generateStaticParams = () => Object.keys(TWINS).map((path) => {
  const file = twinPath(path);
  const code = split(path).code ?? 'en';
  const rest = code === 'en' ? file : file.slice(code.length + 1);
  return { lang: code, twin: rest.slice(1).split('/') };
});

export async function GET(_: Request, { params }: Params) {
  const { lang, twin } = await params;
  const file = `${lang === 'en' ? '' : `/${lang}`}/${twin.join('/')}`;
  const path = Object.keys(TWINS).find((p) => twinPath(p) === file);
  if (!path) throw new Error(`twin: no page for ${file}`);
  return text(entry(TWINS, path, 'twin')(), MD);
}
