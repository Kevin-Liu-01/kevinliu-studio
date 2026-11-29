import { llmsFullTxt } from '../../../lib/twins';
import { langs, type LangParams } from '../../../site/params';
import { text, PLAIN } from '../../../site/text';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = langs;
export async function GET(_: Request, { params }: LangParams) { return text(llmsFullTxt((await params).lang), PLAIN); }
