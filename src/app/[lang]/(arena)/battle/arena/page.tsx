import type { Metadata } from 'next';
import { battle } from '../../../../../site/battle';
import { metadata } from '../../../../../frame/seo';
import type { LangParams } from '../../../../../site/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return metadata(battle('arena', (await params).lang).seo);
}

export default async function Battle({ params }: LangParams) {
  return battle('arena', (await params).lang).body;
}
