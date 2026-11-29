import type { Metadata } from 'next';
import { notFound } from '../../../../site/prose';
import { metadata } from '../../../../frame/seo';
import type { LangParams } from '../../../../site/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return metadata(notFound((await params).lang).seo);
}

export default async function Page({ params }: LangParams) {
  return notFound((await params).lang).main;
}
