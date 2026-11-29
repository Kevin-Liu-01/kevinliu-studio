import type { Metadata } from 'next';
import { cardPage } from '../../../../../site/card';
import { metadata } from '../../../../../frame/seo';
import type { CardParams } from '../../../../../site/params';

export async function generateMetadata({ params }: CardParams): Promise<Metadata> {
  const { lang, id } = await params;
  return metadata((await cardPage(id, lang)).seo);
}

export default async function Card({ params }: CardParams) {
  const { lang, id } = await params;
  return (await cardPage(id, lang)).main;
}
