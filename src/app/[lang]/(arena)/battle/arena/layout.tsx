import type { ReactNode } from 'react';
import { battle } from '../../../../../site/battle';
import { langs, type LangParams } from '../../../../../site/params';

export { battleViewport as viewport } from '../../../../../frame/viewport';
export const dynamicParams = false;
export const generateStaticParams = langs;

// the battle prints its own document: r4/play's page with <base> at its folder, no site header or footer
export default async function BattleLayout({ params, children }: LangParams & { children: ReactNode }) {
  const b = battle('arena', (await params).lang);
  return <html {...b.htmlProps}><head>{b.head}</head><body>{children}</body></html>;
}
