import type { ReactNode } from 'react';
import { Frame } from '../../../frame/Frame';
import { notFound } from '../../../site/prose';
import { langs, type LangParams } from '../../../site/params';

export { viewport } from '../../../frame/viewport';
export const dynamicParams = false;
export const generateStaticParams = langs;

export default async function Layout({ params, children }: LangParams & { children: ReactNode }) {
  return <Frame path={notFound((await params).lang).seo.path}>{children}</Frame>;
}
