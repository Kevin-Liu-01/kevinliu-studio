import type { ReactNode } from 'react';
import { Frame } from '../../../../../frame/Frame';
import { cardPage } from '../../../../../site/card';
import { cardParams, type CardParams } from '../../../../../site/params';

export { viewport } from '../../../../../frame/viewport';
export const dynamicParams = false;
export const generateStaticParams = cardParams;

export default async function CardLayout({ params, children }: CardParams & { children: ReactNode }) {
  const { lang, id } = await params;
  const c = await cardPage(id, lang);
  return <Frame path={c.seo.path} room cardStyle={c.cardStyle} html={{ 'data-card': c.f.id }} head={c.head}>{children}</Frame>;
}
