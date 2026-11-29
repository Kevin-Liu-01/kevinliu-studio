import type { Metadata } from 'next';
import { about } from '../../../../site/prose';
import { metadata } from '../../../../frame/seo';
import type { LangParams } from '../../../../site/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return metadata(about((await params).lang).seo);
}

export default async function Page({ params }: LangParams) {
  return about((await params).lang).main;
}
