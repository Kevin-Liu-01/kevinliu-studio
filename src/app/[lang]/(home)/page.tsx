import type { Metadata } from 'next';
import { home } from '../../../site/home';
import { metadata } from '../../../frame/seo';
import type { LangParams } from '../../../site/params';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return metadata((await home((await params).lang)).seo);
}

export default async function Home({ params }: LangParams) {
  return (await home((await params).lang)).main;
}
