// The prose pages: /about, /cards and the 404. Moved from the Astro views (About.astro, Cards.astro, NotFound.astro)
// with their words unchanged; each page's layout prints the frame around it.
import { Fragment, type ReactNode } from 'react';
import { fighters, repoOf, logoOf, cardIds, byCard } from '../lib/cards';
import { brandOf, inlineLogo, markPair } from '../lib/brands';
import { cardPath, cardsLead, host, cardsRows, whatIn, qaOf, aboutParts, aboutProjects, bioIn } from '../lib/twins';
import { mdHtml } from '../lib/machine';
import { graph, page, cardListIn, website } from '../lib/schema';
import { SITE, NAME, ABOUT, ABOUT_NO_LOGO, ABOUT_INK_FIGURE, ABOUT_LOGO_PAIR, SOCIAL, EMAIL, person } from '../lib/site';
import { L, localeOf } from '../i18n';
import { nth } from '../lib/checked.ts';
import { jsonLd, type Seo } from '../frame/seo';

const html = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } });
const Ld = ({ nodes }: { nodes: object[] }) => <script type="application/ld+json" {...html(jsonLd(nodes)!)} />;
// a heading in the Machine view is its twin line laid over the heading's own box, so the page keeps its one h1
const Heading = ({ level, text, md }: { level: 1 | 2; text: string; md: string }) => (
  <div className="sw hw">{level === 1 ? <h1>{text}</h1> : <h2>{text}</h2>}<p className="mx" aria-hidden="true" {...html(mdHtml(md))} /></div>
);

// /about's links whose host has a mark (lib/brands.ts): the mark on its tile, then the underlined text; the mark and
// the first word never part at a line end, and the rest of the name wraps as text
function Link({ href, text, me }: { href: string; text: string; me?: boolean }) {
  const mark = brandOf(href);
  const rel = me ? 'me' : undefined;
  if (!mark) return <a href={href} rel={rel}>{text}</a>;
  const m = /^(\S+)(.*)$/s.exec(text)!;
  return <a className="pl" href={href} rel={rel}><span className="nw"><span className="plogo" {...html(mark)} /><span className="pt">{m[1]}</span></span>{m[2] && <span className="pt">{m[2]}</span>}</a>;
}

export function about(code: string) {
  const l = L(code);
  const BIO = bioIn(code);
  const QA = qaOf(code);
  const tw = aboutParts(code);
  const runsOf = (i: number) => nth(tw.paras, i, 'about paragraph').split(/(\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((x) => { const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x); return m ? ([nth(m, 1), nth(m, 2)] as const) : x; });
  const sep = localeOf(code).gloss;
  const findMe = l.t('about.elsewhere').split(/(\{x\}|\{github\}|\{linkedin\}|\{email\})/);
  const social = (n: string) => SOCIAL.find((s) => s.name === n)!;
  const H = { projects: `## ${l.t('about.projects')}`, questions: `## ${l.t('about.questions')}` };
  const elsewhere = [...SOCIAL.filter((s) => ['X', 'GitHub', 'LinkedIn'].includes(s.name)).map((s) => tw.social[s.name]), tw.email].join('\n');
  const first = (t: string) => nth(t.split(' '), 0), rest = (t: string) => t.slice(first(t).length);
  const noLogo = cardIds(ABOUT_NO_LOGO, 'site.ts ABOUT_NO_LOGO');
  const inkFigure = cardIds(ABOUT_INK_FIGURE, 'site.ts ABOUT_INK_FIGURE');
  const logos = Object.fromEntries(aboutProjects.map((f) => [f.id, noLogo.includes(f.id) ? null : logoOf(f)]));
  const pairs = Object.fromEntries(Object.entries(byCard(ABOUT_LOGO_PAIR, 'site.ts ABOUT_LOGO_PAIR')).map(([id, files]) => [id, markPair(files)]));
  const heading = l.t('about.heading', { name: NAME });
  const jsonld = [website, person, ...page({ path: l.p('/about'), type: 'ProfilePage', name: heading, description: BIO, image: `${SITE}/share/about.jpg`, crumbs: [[l.t('about.title'), l.p('/about')]], mainEntity: { '@id': person['@id'] }, code })];
  const X = <a href={social('X').url} rel="me" aria-label="X"><span className="sym">𝕏</span></a>;
  const seo: Seo = { title: l.t('about.title'), fullTitle: heading, description: BIO, path: l.p('/about'), type: 'profile', share: 'about', imageAlt: l.t('about.imageAlt', { name: NAME }) };
  const main: ReactNode = (
    <>
      <Ld nodes={jsonld} />
      <main className="prose" id="main">
        <Heading level={1} text={heading} md={`# ${tw.heading}`} />
        {ABOUT.map((_, i) => (
          <p key={i} className={i === 0 ? 'lede sw' : 'sw'}><span className="hx">{runsOf(i).map((r, k) => (typeof r === 'string' ? r : <Link key={k} href={r[1]} text={r[0]} />))}</span><span className="mx" {...html(mdHtml(nth(tw.paras, i, 'about paragraph')))} /></p>
        ))}
        {l.en
          ? <p className="sw"><span className="hx">Find me on {X}, <Link href={social('GitHub').url} text="GitHub" me />, and <Link href={social('LinkedIn').url} text="LinkedIn" me />, or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</span><span className="mx" {...html(mdHtml(elsewhere))} /></p>
          : <p className="sw"><span className="hx">{findMe.map((x, k) => x === '{email}' ? <a key={k} href={`mailto:${EMAIL}`}>{EMAIL}</a> : x === '{x}' ? <Fragment key={k}>{X}</Fragment> : x === '{github}' ? <Link key={k} href={social('GitHub').url} text="GitHub" me /> : x === '{linkedin}' ? <Link key={k} href={social('LinkedIn').url} text="LinkedIn" me /> : x)}</span><span className="mx" {...html(mdHtml(elsewhere))} /></p>}
        <Heading level={2} text={l.t('about.projects')} md={H.projects} />
        <ul className="projects">
          {aboutProjects.map((f, i) => {
            const g = logos[f.id];
            const pair = pairs[f.id];
            const name = pair
              ? <><span className="nw"><span className="plogo wide" {...html(pair)} /><span className="pt">{first(f.title)}</span></span>{rest(f.title) && <span className="pt">{rest(f.title)}</span>}</>
              : g
                ? <><span className="nw"><span className={['plogo', g.ground && 'on', g.fill && 'fill', g.ink && 'ink'].filter(Boolean).join(' ')} style={g.ground ? ({ '--lg': g.ground } as React.CSSProperties) : undefined} {...(inkFigure.includes(f.id) ? html(inlineLogo(g.src)) : {})}>{inkFigure.includes(f.id) ? null : <img src={g.src} alt="" width="16" height="16" draggable="false" />}</span><span className="pt">{first(f.title)}</span></span>{rest(f.title) && <span className="pt">{rest(f.title)}</span>}</>
                : <span className="pt">{f.title}</span>;
            return <li key={f.id} className="sw"><span className="hx"><a className="pl" href={cardPath(f, code)}>{name}</a>{sep}{whatIn(f, code)}</span><span className="mx" {...html(mdHtml(nth(tw.projects, i, 'about project')))} /></li>;
          })}
        </ul>
        <Heading level={2} text={l.t('about.questions')} md={H.questions} />
        <dl>
          {/* each question and answer is one paragraph of the twin, "**question** answer", split across its dt and dd */}
          {QA.map(([q, a], i) => { const qa = nth(tw.questions, i, 'about question'); return <Fragment key={i}><dt className="sw"><span className="hx">{q}</span><span className="mx" {...html(mdHtml(qa.slice(0, qa.indexOf('** ') + 2)))} /></dt><dd className="sw"><span className="hx">{a}</span><span className="mx" {...html(mdHtml(qa.slice(qa.indexOf('** ') + 3)))} /></dd></Fragment>; })}
        </dl>
      </main>
    </>
  );
  return { seo, main };
}

// Every card as a plain index: its page, its live site and its public source, one row each
export function cards(code: string) {
  const l = L(code);
  const lead = cardsLead(code);
  const cardList = cardListIn(code);
  const title = l.t('cards.title');
  const rows = cardsRows(code);
  const jsonld = graph(page({ path: l.p('/cards'), type: 'CollectionPage', name: l.t('cards.pageName', { name: NAME }), description: lead, image: `${SITE}/share/cards.jpg`, crumbs: [[title, l.p('/cards')]], mainEntity: { '@id': cardList['@id'] }, code }), cardList);
  const seo: Seo = { title, description: lead, path: l.p('/cards'), share: 'cards', imageAlt: l.t('cards.imageAlt', { n: fighters.length, name: NAME }) };
  const main: ReactNode = (
    <>
      <Ld nodes={jsonld} />
      <main className="prose" id="main">
        <Heading level={1} text={title} md={`# ${title}`} />
        <p className="lede sw"><span className="hx">{lead}</span><span className="mx">{lead}</span></p>
        <ol className="index">
          {fighters.map((f, i) => {
            const repo = repoOf(f);
            return <li key={f.id} className="sw"><span className="hx"><a className="t" href={cardPath(f, code)}>{f.title}</a><span className="y">{f.year}</span><span className="w">{whatIn(f, code)}</span>
              <span className="go">{f.url && <a href={f.url} rel="noopener">{host(f.url)}</a>}{repo && <a href={repo} rel="noopener">{l.t('cards.source')}</a>}</span></span><span className="mx" {...html(mdHtml(nth(rows, i, 'cards row')))} /></li>;
          })}
        </ol>
      </main>
    </>
  );
  return { seo, main };
}

export function notFound(code: string) {
  const l = L(code);
  const to = l.p('/cards');
  // "[Every card](/cards)": the sentence in the language, its one link in place
  const [before, text, after] = l.t('notFound.body', { cards: to }).split(/\[([^\]]+)\]\([^)]+\)/);
  const [mBefore, mAfter] = l.t('notFound.machine', { cards: '\u0000' }).split('\u0000');
  const seo: Seo = { title: l.t('notFound.title'), description: l.t('notFound.description'), path: l.p('/404'), share: '404', imageAlt: l.t('notFound.title'), noindex: true };
  const main: ReactNode = (
    <>
      <Ld nodes={graph()} />
      <main className="prose" id="main">
        <div className="sw hw"><h1>{l.t('notFound.title')}</h1><p className="mx" aria-hidden="true"># {l.t('notFound.title')}</p></div>
        <p className="sw"><span className="hx">{before}<a href={to}>{text}</a>{after}</span><span className="mx">{mBefore}<a href={to}>{to}</a>{mAfter}</span></p>
      </main>
    </>
  );
  return { seo, main };
}
