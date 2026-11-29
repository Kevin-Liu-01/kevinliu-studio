import type { Metadata } from 'next';
import { cards } from '../../../../site/prose';
import { metadata } from '../../../../frame/seo';
import type { LangParams } from '../../../../site/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return metadata(cards((await params).lang).seo);
}

export default async function Page({ params }: LangParams) {
  return cards((await params).lang).main;
}
