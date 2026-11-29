// The language key: the same page in every language, as plain links in a disclosure that opens over the page, so
// nothing moves. In the header (800 px and wider) its face is the two-letter code; below that the footer holds it and
// its face names the language. The header key's accessible name starts with its visible code (WCAG 2.5.3).
import { L, LOCALES, lp, split } from '../i18n';

export function Lang({ path, where }: { path: string; where: 'head' | 'foot' }) {
  const { code, path: base } = split(path);
  const l = L(code);
  const pageIn = (c: string) => (base === '/404' ? lp(c, '/') : lp(c, base));
  const label = where === 'head' ? `${l.code.toUpperCase()}, ${l.t('frame.language')}: ${l.name}` : `${l.t('frame.language')}: ${l.name}`;
  return (
    <details className={`lang in-${where}`}>
      <summary className={where === 'head' ? 'press icon' : undefined} aria-label={label}><span aria-hidden="true">{where === 'head' ? l.code.toUpperCase() : l.name}</span></summary>
      <ul>{LOCALES.map((x) => <li key={x.code}><a href={pageIn(x.code)} hrefLang={x.lang} lang={x.lang} aria-current={x.code === l.code ? 'true' : undefined}>{x.name}</a></li>)}</ul>
    </details>
  );
}
