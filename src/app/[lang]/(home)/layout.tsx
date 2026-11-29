import type { ReactNode } from 'react';
import { Frame } from '../../../frame/Frame';
import { home } from '../../../site/home';
import { langs, type LangParams } from '../../../site/params';

export { viewport } from '../../../frame/viewport';
export const dynamicParams = false;
export const generateStaticParams = langs;

export default async function HomeLayout({ params, children }: LangParams & { children: ReactNode }) {
  const { lang } = await params;
  const h = await home(lang);
  return <Frame path={h.seo.path} room heavy main="gallery" scripts={h.scripts} head={h.head} overlay={h.overlay}>{children}</Frame>;
}
