// The footer: where else Kevin is. In the Machine view the same box holds those links as addresses, the files an agent
// starts from, and behind one line (its status, type and size) the commands that fetch this page and its whole twin.
import { SOCIAL, EMAIL, SITE } from '../lib/site';
import { TWINS, twinOf } from '../lib/twins';
import { entry } from '../lib/checked.ts';
import { L, split } from '../i18n';
import { Lang } from './Lang';

const bare = (u: string) => u.replace(/^https?:\/\//, '');

export function Footer({ path }: { path: string }) {
  const l = L(split(path).code);
  const twin = twinOf(path);
  const md = twin ? entry(TWINS, path, 'twin')() : '';
  const cmds = [`curl -s ${SITE}${l.p('/llms.txt')}`, `curl -s ${SITE}${l.p('/llms-full.txt')}`, ...(twin ? [`curl -s -H "Accept: text/markdown" ${SITE}${path}`] : [])];
  return (
    <footer className="foot">
      <nav aria-label={l.t('frame.elsewhere')}>
        {SOCIAL.map((s) => <a key={s.url} href={s.url} rel="me">{s.name}</a>)}
        <a href={`mailto:${EMAIL}`}>{l.t('frame.email')}</a>
        <a href={l.p('/cards')}>{l.t('frame.cards')}</a>
        {twin && <a href={twin} type="text/markdown">{l.t('frame.markdown')}</a>}
        <a href={l.p('/llms.txt')}>llms.txt</a>
        <button type="button" className="tomachine" data-mode-go="machine">{l.t('frame.machine')}</button>
        <Lang path={path} where="foot" />
      </nav>
      <div className="mx fm">
        <nav aria-label={l.t('frame.elsewhere')}>
          {SOCIAL.map((s) => <a key={s.url} href={s.url} rel="me">{bare(s.url)}</a>)}
          <a href={`mailto:${EMAIL}`}>mailto:{EMAIL}</a>
          <a href={l.p('/cards')}>{l.p('/cards')}</a>
          {twin && <a href={twin} type="text/markdown">{twin}</a>}
          <a href={l.p('/llms.txt')}>{l.p('/llms.txt')}</a>
          <a href={l.p('/llms-full.txt')}>{l.p('/llms-full.txt')}</a>
          <a href="/sitemap-index.xml">/sitemap-index.xml</a>
          <button type="button" className="tohuman" data-mode-go="human">{l.t('frame.human')}</button>
          <details>
            <summary>{twin ? `200 · text/markdown · ${Buffer.byteLength(md).toLocaleString('en-US')} B` : `404 · ${l.t('frame.noTwin')}`}</summary>
            <pre className="cmds">{cmds.map((c) => `$ ${c}`).join('\n')}</pre>
            {twin && <pre className="twin">{md}</pre>}
          </details>
        </nav>
      </div>
    </footer>
  );
}
