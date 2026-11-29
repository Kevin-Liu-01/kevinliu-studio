import type { Metadata } from 'next';
import { battle } from '../../../../site/battle';
import { metadata } from '../../../../frame/seo';
import type { LangParams } from '../../../../site/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return metadata(battle('mat', (await params).lang).seo);
}

export default async function Battle({ params }: LangParams) {
  return battle('mat', (await params).lang).body;
}
