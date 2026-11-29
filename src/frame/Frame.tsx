// The one page frame, rendered by each page group's root layout (src/app/[lang]/(*)/layout.tsx). A room page (home, a
// card) prints cards: it serves the card system's sheets from /ex/ and sets <base href="/ex/"> so every relative path
// the rounds' code writes (media/, posters/, borders/) resolves as authored. Every link this site writes is absolute
// for that reason. The page's own words, title and JSON-LD come from the page; this frame is the same for every page.
import type { ReactNode } from 'react';
import type { Viewport } from 'next';
import { neuTokens, masks, sprite, roundSheets } from '../lib/cards';
import { versioned } from '../lib/assets';
import { L, split } from '../i18n';
import { FACES } from '../i18n/faces';
import { Header } from './Header';
import { Footer } from './Footer';
import { Raw } from './raw';
import { BOOT, MODE_SWITCH, RELEASE, SKIP } from './inline';
import '../styles/site.css';
import '../styles/machine.css';

export interface FrameProps {
  path: string; // the page's path in its language (/, /es/about, /cards/elo)
  room?: boolean;
  scripts?: string[]; // classic scripts under /ex/, in order (defer)
  html?: Record<string, string>;
  main?: string; // the id the skip link lands on
  heavy?: boolean; // gives back its GPU memory and pictures when it leaves on a touch screen (inline.ts RELEASE)
  cardStyle?: string | null; // the one card style this page prints, null for none; left out, every style's sheet (the wall)
  head?: ReactNode; // the page's own parse-time scripts and metas, after the frame's
  overlay?: ReactNode; // the room's layers over the page (the wall's world canvas, stage and inspect)
  children: ReactNode;
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#e9e4dc' }, { media: '(prefers-color-scheme: dark)', color: '#1d1a17' }],
};

export function Frame({ path, room = false, scripts = [], html = {}, main = 'main', heavy = false, cardStyle, head, overlay, children }: FrameProps) {
  const l = L(split(path).code);
  // One face for every page, preloaded first and cached for a year. It blocks text rather than swapping (the cards'
  // titles are fitted to its advances at build), and the fallback is Arial scaled to its width and line.
  const FONT = versioned('/fonts/katagami-sans-site.woff2');
  const MONO = versioned('/fonts/katagami-mono-site.woff2');
  const fontFace = [
    `@font-face{font-family:"Katagami Sans";src:url(${FONT}) format("woff2");font-weight:100 900;font-display:block}`,
    '@font-face{font-family:"Katagami Sans Fallback";src:local("Arial"),local("ArialMT");font-weight:100 600;size-adjust:106.9%;ascent-override:90.6%;descent-override:22.6%;line-gap-override:0%}',
    '@font-face{font-family:"Katagami Sans Fallback";src:local("Arial Bold"),local("Arial-BoldMT");font-weight:601 900;size-adjust:102%;ascent-override:95%;descent-override:23.6%;line-gap-override:0%}',
    `@font-face{font-family:"Katagami Mono";src:url(${MONO}) format("woff2");font-weight:100 700;font-display:block}`,
  ].join('');
  // a translated page adds the faces its language prints beyond that subset: accented Latin for every language, and the
  // page's own CJK face, each for its unicode-range only; the page's own is preloaded beside the site face
  const faces = l.en ? [] : Object.values(FACES).filter((f) => f.range && (f.locales.length > 1 || f.locales.includes(l.code)));
  const extFaces = faces.map((f) => `@font-face{font-family:"Katagami Sans";src:url(${versioned(f.file)}) format("woff2");font-weight:100 900;font-display:block;unicode-range:${f.range}}`).join('');
  const preloads = faces.filter((f) => f.locales.includes(l.code)).map((f) => versioned(f.file));
  // the round page's other sheets (a card style's, Breakout): every style's on the wall, and on a page that names its
  // card's style (a card page) only that one's
  const sheets = room ? roundSheets.filter((s) => !['ui.css', 'card.css', 'rituals.css'].includes(s.href) && (!s.style || cardStyle === undefined || (!!cardStyle && s.href.startsWith(`styles/${cardStyle}/`)))) : [];
  return (
    <html lang={l.lang} data-mode="human" data-mono={MONO} {...html}>
      <head>
        {room && <base href="/ex/" />}
        <link rel="preload" href={FONT} as="font" type="font/woff2" crossOrigin="" />
        {preloads.map((href) => <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="" />)}
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        {heavy && <script dangerouslySetInnerHTML={{ __html: RELEASE }} />}
        <style id="kface" dangerouslySetInnerHTML={{ __html: `${fontFace}${extFaces}\n${neuTokens}:root{--mask-win:${masks.win}}` }} />
        <link rel="stylesheet" href={versioned('/ex/ui.css')} />
        {room && <link rel="stylesheet" href={versioned('/ex/card.css')} />}
        {/* only a page that runs the rituals takes their sheet: it opts the page into cross-document View Transitions */}
        {scripts.includes('rituals.js') && <link rel="stylesheet" href={versioned('/ex/rituals.css')} />}
        {sheets.map((s) => <link key={s.href} rel="stylesheet" href={versioned(`/ex/${s.href}`)} {...(s.style ? { 'data-card-style-sheet': '' } : {})} />)}
        {scripts.map((s) => <script key={s} defer src={versioned(`/ex/${s}`)} />)}
        {head}
        <script type="module" src={versioned('/js/analytics.js')} />
        <script type="module" src={versioned('/js/signature.js')} />
        <script type="module" src={versioned('/js/prefetch.js')} />
      </head>
      <body>
        <a className="skip" href={`${path}#${main}`} data-to={main}>{l.t('frame.skip')}</a>
        <script dangerouslySetInnerHTML={{ __html: SKIP }} />
        {/* on a phone the header has no room for the Human and Machine switch, so the footer holds it; these give a
           keyboard the other view at the second stop, and show only while focused (machine.css) */}
        <button type="button" className="skip skipmode" data-mode-go="machine">{l.t('frame.machineView')}</button>
        <button type="button" className="skip skipmode" data-mode-go="human">{l.t('frame.humanView')}</button>
        <div className="human">
          <div id="behind">
            <Header path={path} />
            {children}
            <Footer path={path} />
          </div>
          {overlay}
        </div>
        <Raw html={sprite} />
        <script dangerouslySetInnerHTML={{ __html: MODE_SWITCH }} />
      </body>
    </html>
  );
}
