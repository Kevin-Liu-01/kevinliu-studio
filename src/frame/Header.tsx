// The site's one header, on the wall's rails (ui.css header.top). Home names the page with the h1; elsewhere the name
// is the way home and each page's own h1 sits in its content.
import { KL_PATH, M } from '../lib/cards';
import { L, split } from '../i18n';
import { PRERENDER_NEXT } from '../lib/device.mjs';
import { Lang } from './Lang';
import { KEYS_AT_PARSE, LANG_CLOSE } from './inline';

const SOUND_ICONS = '<span class="swapi"><svg class="i off" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5h3.6L11 5.6c.6-.5 1.5-.1 1.5.7v11.4c0 .8-.9 1.2-1.5.7l-4.4-3.9H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Zm13.3.2 1.7 1.7 1.7-1.7a1 1 0 1 1 1.4 1.4L19.4 12.8l1.7 1.7a1 1 0 1 1-1.4 1.4L18 14.2l-1.7 1.7a1 1 0 1 1-1.4-1.4l1.7-1.7-1.7-1.7a1 1 0 1 1 1.4-1.4Z"/></svg><svg class="i on" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5h3.6L11 5.6c.6-.5 1.5-.1 1.5.7v11.4c0 .8-.9 1.2-1.5.7l-4.4-3.9H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Zm12.8-1.9a1 1 0 0 1 1.4.1 6.6 6.6 0 0 1 0 8.6 1 1 0 1 1-1.5-1.3 4.6 4.6 0 0 0 0-6 1 1 0 0 1 .1-1.4Zm3-2.6a1 1 0 0 1 1.4 0 10.4 10.4 0 0 1 0 14 1 1 0 1 1-1.4-1.4 8.4 8.4 0 0 0 0-11.2 1 1 0 0 1 0-1.4Z"/></svg></span><span class="mx" aria-hidden="true">snd</span>';

export function Header({ path }: { path: string }) {
  const { code, path: base } = split(path);
  const l = L(code);
  const home = base === '/';
  // a card page has the sound key too: pressing its card plays the card's own sound
  const card = /^\/cards\/[\w-]+$/.test(base);
  const NAV = [{ href: l.p('/battle'), label: l.t('frame.battle') }, { href: l.p('/about'), label: l.t('frame.about') }];
  const current = (href: string) => path.startsWith(href) && (path === href || path[href.length] === '/');
  return (
    <header className="top site">
      <a className="brand" href={l.p('/')} aria-label={l.t('frame.brand')} {...(home ? {} : { 'data-prefetch-later': '' })}>
        <svg className="kl" viewBox="8 5 80 80" aria-hidden="true"><path fill="currentColor" d={KL_PATH} /></svg>
        <span className="mx kl-mx" aria-hidden="true">{home ? '#' : '/'}</span>
        {/* in the Machine view the name is laid over its own box in the terminal face, so the header never moves */}
        <div className="sw hw nm">{home ? <h1>Kevin Liu</h1> : <span className="name">Kevin Liu</span>}<span className="mx" aria-hidden="true">Kevin Liu</span></div>
      </a>
      <nav className="links" aria-label={l.t('frame.site')}>
        {NAV.map((n) => <a key={n.href} className="sw" href={n.href} aria-current={current(n.href) ? 'page' : undefined} data-prefetch-later=""><span className="hx">{n.label}</span><span className="mx">{n.href}</span></a>)}
      </nav>
      <Lang path={path} where="head" />
      <div className="seg" role="group" aria-label={l.t('frame.view')} style={{ '--i': 0 } as React.CSSProperties}>
        {/* each half names the type it asks for: every address answers text/markdown with its twin (vercel.json) */}
        {[['human', 'text/html'], ['machine', 'text/markdown']].map(([v, t], i) => <button key={v} type="button" data-mode-set={v} aria-pressed={i === 0 ? 'true' : 'false'} dangerouslySetInnerHTML={{ __html: `${M.weights(l.t(`frame.${v}`))}<span class="mx">${t}</span>` }} />)}
      </div>
      {(home || card) && <button type="button" className="press icon" id="sound" aria-pressed="false" aria-label={l.t('frame.sound')} dangerouslySetInnerHTML={{ __html: SOUND_ICONS }} />}
      {home && <button type="button" className="press icon" id="pause" aria-pressed="false" aria-label={l.t('frame.pause')} dangerouslySetInnerHTML={{ __html: `<span class="swapi">${M.icon('pause', 'off')}${M.icon('play', 'on')}</span><span class="mx" aria-hidden="true"><span class="off">||</span><span class="on">&gt;</span></span>` }} />}
      {/* the wall's sound and pause keys keep their room on every other page, so the links never move between pages */}
      {card && <span className="press icon spacer" aria-hidden="true" />}
      {!home && !card && <><span className="press icon spacer" aria-hidden="true" /><span className="press icon spacer" aria-hidden="true" /></>}
      <script dangerouslySetInnerHTML={{ __html: PRERENDER_NEXT }} />
      <script dangerouslySetInnerHTML={{ __html: LANG_CLOSE }} />
      <script dangerouslySetInnerHTML={{ __html: KEYS_AT_PARSE }} />
    </header>
  );
}
