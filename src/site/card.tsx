// One card's page: the card on its stand, its record, numbers, trait, moves and related cards, and the pager. Moved
// from the Astro view (Card.astro) with its words unchanged; the (card) layout prints the frame around it.
import type { ReactNode } from 'react';
import { swap } from '../lib/patch';
import { KEY, SOUND_WANTED } from '../lib/state.mjs';
import { fighters, card, FRAMED, M, factLines, hueOf, repoOf, relatedOf, teamFor } from '../lib/cards';
import { cardPath, answerIn, ruleIn, host } from '../lib/twins';
import { moveHtml, roomIn } from '../lib/i18n-room';
import { L } from '../i18n';
import { graph, page, work } from '../lib/schema';
import { cardRecord, cardLabel, recordHtml, cardBlocks, mdHtml, BX, esc } from '../lib/machine';
import { asciiArt } from '../lib/ascii';
import { SITE } from '../lib/site';
import { versioned } from '../lib/assets';
import { nth, entry } from '../lib/checked.ts';
import { jsonLd, type Seo } from '../frame/seo';

const html = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } });

export async function cardPage(id: string, code: string) {
  const f = fighters.find((x) => x.id === id);
  if (!f) throw new Error(`card page: no card ${id}`);

  const l = L(code);
  const i = fighters.indexOf(f);
  const prev = nth(fighters, (i + fighters.length - 1) % fighters.length, 'card');
  const next = nth(fighters, (i + 1) % fighters.length, 'card');
  const answer = answerIn(f, code);
  const hue = hueOf(f);
  const repo = repoOf(f);
  const related = relatedOf(f);
  const team = teamFor(f.id);
  const pinned = f.pinned;
  const jsonld = graph(
    page({ path: cardPath(f, code), type: 'ItemPage', name: f.title, description: answer, image: `${SITE}/og/${f.id}.jpg`, crumbs: [[l.t('cards.title'), l.p('/cards')], [f.title, cardPath(f, code)]], mainEntity: { '@id': `${SITE}${cardPath(f, code)}#work` }, code }),
    work(f, code),
  );
  const discIcon = (d: string) => M.icon(d.toLowerCase());
  // the Machine view's forms of this page: the card's whole record on the stand, the twin block by block in the info
  // column (its headings are the human headings, marked by machine.css, so each heading keeps one text)
  const tw = cardBlocks(f, code);
  const art = await asciiArt(f.id, 48);
  const facts = factLines(f);
  // the card style this card prints in (markup.js writes data-card-style on a styled card), so Base links that
  // style's sheet and no other
  const cardStyle = (card(f).match(/\sdata-card-style="([\w-]+)"/) ?? [])[1] ?? null;
  // "Numbers pinned at <sha>, <date>.": the sentence in the language around the commit's link
  const pinLine = pinned ? l.t('card.pinnedOn', { sha: '\u0000', date: pinned.date }).split('\u0000') : [];
  const CARD_SOUND = String.raw`/* the card's own sound, on the visitor's press (docs/sound.md): the player, its manifest and this card's cues are fetched at the first press of the card while sound is wanted, or when the header's key turns sound on, never before; in the Machine view the card is not shown, so only the key works */(function(){var d=document.documentElement,id=d.dataset.card,key=document.getElementById('sound'),card=document.querySelector('.cardpage .stand .card'),src=document.currentScript.dataset.player,K=${JSON.stringify(KEY.sound)},S=null,loading=null;if(!key||!card||!id)return;function pref(){return ${SOUND_WANTED}}function show(on){key.setAttribute('aria-pressed',String(on))}function boot(ev){if(!loading)loading=import(src).then(function(m){return m.default.init({manifest:new URL('/sound/manifest.gallery.json',location.origin).href,page:'gallery',groups:['sig:'+id]})}).then(function(p){S=self.Sound=p;show(S.enabled);S.on('change',show);S.unlock(ev);return S}).catch(function(){loading=null;return null});return loading}function lift(){S.play('card.lift',{waitMs:900});S.play('lift',{card:id,waitMs:900})}card.addEventListener('pointerdown',function(e){if(e.button)return;if(S)lift();else if(pref())boot(e).then(function(s){if(s)lift()})});key.addEventListener('click',function(e){var on=!(S?S.enabled:pref());if(S)S.setEnabled(on);else{show(on);try{localStorage.setItem(K,on?'on':'off')}catch(x){}}if(on)boot(e).then(function(s){if(s)s.play('ui.sound.on',{force:true,waitMs:900})})});function fresh(){if(!S)show(pref())}addEventListener('storage',function(e){if(e.key===K)fresh()});addEventListener('pageshow',function(e){if(e.persisted)fresh()})})()`;
  const seo: Seo = { title: f.title, description: answer, path: cardPath(f, code), og: f.id, imageAlt: l.t('card.imageAlt', { title: f.title, answer }) };
  const head: ReactNode = <script {...html(M.ARRIVE)} />;
  const main: ReactNode = (
    <>
      <script type="application/ld+json" {...html(jsonLd(jsonld)!)} />
      <main className="cardpage" id="main" style={{ '--hue-e': hue.energy ?? '#c9c2b8', '--hue-d': hue.deep ?? '#3a332c' } as React.CSSProperties}>
        <div className="stand" {...html(roomIn(swap(card(f, { id: `c-${f.id}`, focusable: false, ladder: false }), '<img class="poster" ', '<img class="poster" fetchpriority="high" ', `Card ${f.id} poster`), code) + recordHtml(f.title, cardRecord(f, { full: true, code }), { label: cardLabel(f), art, cols: 48, color: hue.energy }))} />
        <script {...html(FRAMED)} />
        <script data-player={versioned('/sound/sound.js')} {...html(CARD_SOUND)} />
        <article className="info">
          <div className="sw hw"><h1>{f.title}</h1><p className="mx" aria-hidden="true" {...html(mdHtml(`# ${f.title}`))} /></div>
          <p className="cp-what sw"><span className="hx">{answer}</span><span className="mx">{answer}</span></p>
          <p className="cp-disc sw"><span className="hx">{f.disciplines.map((d) => <span key={d} {...html(discIcon(d) + esc(l.disc(d)))} />)}</span><span className="mx" {...html(mdHtml(tw.line))} /></p>
          <p className="cp-go sw">
            <span className="hx">
              {f.url && <a className="press" href={f.url} rel="noopener" {...html(`${M.icon('visit')}<span>${esc(l.t('card.open', { host: host(f.url) }))}</span>`)} />}
              {repo && <a className="press" href={repo} rel="noopener"><span>{l.t('card.source')}</span></a>}
              {team && <a className="press" href={`${l.p('/battle')}#team=${team.join(',')}`}><span>{l.t('card.battle')}</span></a>}
            </span>
            <span className="mx" {...html(mdHtml(tw.links))} />
          </p>
          <div className="sw hw"><h2>{l.t('card.numbers')}</h2><p className="mx" aria-hidden="true" {...html(mdHtml(`## ${l.t('card.numbers')}`))} /></div>
          <ul className="cp-facts sl">
            {facts.map((x) => { const fact = entry(f.facts, x.key, `${f.id} fact`); return <li key={x.key}><b>{l.num(fact.value)}</b><span>{l.unit(fact.value, fact.unit ?? '')}</span><code>{x.receipt}</code></li>; })}
            <li className="mx" {...html(BX + mdHtml(tw.facts.join('\n')))} />
          </ul>
          {f.trait && <><div className="sw hw"><h2>{l.t('card.trait')}</h2><p className="mx" aria-hidden="true" {...html(mdHtml(`## ${l.t('card.trait')}`))} /></div><div className="cp-trait sw"><div className="hx"><p><b>{f.trait.name}</b> {ruleIn(f, code)}</p><code>{f.trait.receipt}</code></div><p className="mx" {...html(BX + mdHtml(tw.trait!))} /></div></>}
          <div className="sw hw"><h2>{l.t('card.moves')}</h2><p className="mx" aria-hidden="true" {...html(mdHtml(`## ${l.t('card.moves')}`))} /></div>
          <ol className="cp-moves sl">
            {f.moves.map((mv, j) => <li key={mv.name}><p {...html(moveHtml(f, j, code))} /><code>{mv.receipt}</code></li>)}
            <li className="mx" {...html(BX + mdHtml(tw.moves.join('\n')))} />
          </ol>
          <div className="sw hw"><h2>{l.t('card.related')}</h2><p className="mx" aria-hidden="true" {...html(mdHtml(`## ${l.t('card.related')}`))} /></div>
          <ul className="cp-related sl">
            {related.map((g) => <li key={g.id}><a href={cardPath(g, code)}><b>{g.title}</b><span>{g.disciplines.map((d) => l.disc(d)).join(', ')}</span></a></li>)}
            <li className="mx" {...html(BX + mdHtml(tw.related.join('\n')))} />
          </ul>
          {pinned && <p className="cp-pin sw"><span className="hx">{pinLine[0]}{repo ? <a href={`${repo}/commit/${pinned.sha}`} rel="noopener">{pinned.sha}</a> : pinned.sha}{pinLine[1]}</span>{tw.pinned && <span className="mx" {...html(mdHtml(tw.pinned))} />}</p>}
        </article>
      </main>
      <nav className="pager" aria-label={l.t('card.pager')}>
        <a href={cardPath(prev, code)} rel="prev" data-prefetch-later="" className="sw"><span className="hx" {...html(M.icon('prev') + esc(prev.title))} /><span className="mx">{cardPath(prev, code)}</span></a>
        <a href={cardPath(next, code)} rel="next" data-prefetch-later="" className="sw"><span className="hx" {...html(esc(next.title) + M.icon('next'))} /><span className="mx">{cardPath(next, code)}</span></a>
      </nav>
    </>
  );
  return { f, seo, head, main, cardStyle };
}
