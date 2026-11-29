// The wall: 26 cards, the deck and the pack, the dock, and the room's layers over them. Moved from the Astro view
// (Home.astro) with its words unchanged; the (home) layout prints the frame with this page's head and overlay.
import type { ReactNode } from 'react';
import { swap } from '../lib/patch';
import { KEY, SOUND_WANTED } from '../lib/state.mjs';
import { fighters, rules, card, M, env, battleRoster, hueOf, roundScripts, FRAMED } from '../lib/cards';
import { cardPath, descriptionIn, homeTitleIn, homeDescriptionIn } from '../lib/twins';
import { roomIn, galleryShim, shimHash } from '../lib/i18n-room';
import { L } from '../i18n';
import { cardRecord, cardLabel, recordHtml, deckRecord, packRecord, BX } from '../lib/machine';
import { asciiArt } from '../lib/ascii';
import { versioned } from '../lib/assets';
import { graph, page, cardListIn } from '../lib/schema';
import { SITE, NAME } from '../lib/site';
import { jsonLd, type Seo } from '../frame/seo';
import { Raw } from '../frame/raw';

const GOLINK = String.raw`/* each card's plain link to its page stays a real link until the gallery's scripts have booted; once the card is the lens's button the link leaves the tab order and the accessibility tree, so no card is announced twice */addEventListener("DOMContentLoaded",function(){if(self.Gallery)document.querySelectorAll(".wall a.golink").forEach(function(a){a.tabIndex=-1;a.setAttribute("aria-hidden","true")})})`;
const FAR = String.raw`/* a card more than a screen away drops its filters (the cracks' glow, the symbols' shadows, a cost 4 card's colour): WebKit keeps a device-size buffer for every filtered box it has painted, about 190 MB for the 26 cards on an iPhone. It takes them back a screen before it shows (site.css, docs/performance.md) */if("IntersectionObserver"in self){var far=new IntersectionObserver(function(es){es.forEach(function(e){e.target.toggleAttribute("data-far",!e.isIntersecting)})},{rootMargin:"100% 0px"});document.querySelectorAll(".wall > .pocket").forEach(function(p){far.observe(p)})}`;
const LIVE = String.raw`/* the Machine view's live parts: each well names the card it holds and the pack and Play the seed, as gallery.js's __table has them (the state the battle address carries, #team=a,b,c&rival=x,y,z&seed=N). They follow the dock's own changes */(function(){var d=document.querySelector('.dock');if(!d)return;function fill(){var t=self.__table;if(!t)return;var ws=d.querySelectorAll('.well');ws.forEach(function(w){var m=w.querySelector('[data-live="slot"]'),side=w.closest('.rival')?t.rival:t.you;if(m)m.textContent=side[+w.dataset.slot]||''});document.querySelectorAll('[data-live="seed"]').forEach(function(s){s.textContent=(s.closest('.play')?'seed=':'')+t.seed})}addEventListener('load',fill);if('MutationObserver'in self)new MutationObserver(fill).observe(d,{subtree:true,attributes:true,attributeFilter:['aria-label','data-state']})})()`;

export async function home(code: string) {

  const l = L(code);
  const cardList = cardListIn(code);
  const DESCRIPTION = descriptionIn(code);

  const ART_RATIO = 88 / 63;
  // The wall's first screen on a desktop (two rows of up to seven, the widest the gallery sets) loads with the page
  // and its first poster first; the cards below wait until the page has loaded, then fetch at idle (the script under
  // the wall), so the first screen never shares the line with pictures nobody can see yet, and no lens, pack or dock
  // ever opens on a hole. A touch screen's first screen is one column, about a card and a half: only the first
  // TOUCH_FIRST cards load with the page there, and the rest stay lazy, so a phone fetches and decodes only the cards
  // it has scrolled to (docs/performance.md, Memory). Cards TOUCH_FIRST + 1 to FIRST_SCREEN print lazy and the script
  // right under the wall (EAGER) makes them eager again on a fine pointer while the page is still parsing.
  const FIRST_SCREEN = 14;
  const TOUCH_FIRST = 2;
  const EAGER = `if(!matchMedia("(pointer: coarse)").matches)document.querySelectorAll('.wall > .pocket:nth-child(-n+${FIRST_SCREEN}) img[loading="lazy"]').forEach(function(i){i.loading="eager"})`;
  const lazy = (html: string) => swap(html, /<img (?!loading=)/, '<img loading="lazy" ', 'Home lazy pictures', 'some');
  // the Machine view's art: each card's subject as text, 40 characters wide (lib/ascii.ts)
  const arts = await Promise.all(fighters.map((f) => asciiArt(f.id, 40)));
  const wall = fighters.map((f, i) => {
    const c = card(f);
    const html = i === 0 ? swap(c, '<img class="poster" ', '<img class="poster" fetchpriority="high" ', 'Home first poster') : i < TOUCH_FIRST ? c : lazy(c);
    // the card is the lens's button once gallery.js has booted; until then (no scripts, or a round script that failed to
    // load) its page is a plain link beside it, which the script under the wall takes out of the tab order afterwards
    return `<li class="pocket" data-far data-skip style="--n:${i}">${roomIn(html, code)}<a class="sr golink" href="${cardPath(f, code)}">${f.title}</a>${recordHtml(f.title, cardRecord(f, { code }), { label: cardLabel(f), art: arts[i], color: hueOf(f).energy })}</li>`;
  }).join('\n');
  // The Machine view's forms of the deck, the pack and the dock, nested in the real controls: where the deck goes, what
  // the pack fills, and the team, rival and seed the dock holds (filled from gallery.js's __table by the script below)
  const deck = swap(roomIn(M.deck(), code), /<\/a>\s*$/, `${recordHtml(l.t('home.previousSite'), deckRecord(), { links: false })}</a>`, 'Home deck record');
  const pack = swap(roomIn(M.pack(fighters, ART_RATIO, env), code), /<\/button>\s*$/, `${recordHtml(l.t('home.openPack'), packRecord(code), { links: false })}</button>`, 'Home pack record');
  let dock = roomIn(M.dock([], [], fighters, rules, env) as string, code);
  dock = swap(dock, /<span class="hold"><\/span>/, `$&${BX}<span class="mx" data-live="slot"></span>`, 'Home dock wells', rules.team.size * 2);
  dock = swap(dock, /(<nav class="dock"[^>]*>)/, `$1${BX}`, 'Home dock frame');
  dock = swap(dock, /(<button type="button" class="play"[^>]*>)/, `$1<span class="mx" aria-hidden="true"><span>[ ${l.p('/battle')} ]</span><span data-live="seed"></span></span>`, 'Home Play record');
  const roster = battleRoster ? `${Object.entries(battleRoster.cost).map(([id, c]) => `${id}:${c}`).join(' ')} budget:${battleRoster.budget}` : null;
  const jsonld = graph(page({ path: l.p('/'), type: 'CollectionPage', name: NAME, description: DESCRIPTION, image: `${SITE}/og/home.jpg`, mainEntity: { '@id': cardList['@id'] }, code }), cardList);
  // a translated wall's lens and labels (src/lib/i18n-room.ts), one cached file between markup.js and gallery.js
  const shim = l.en ? null : `${l.p('/gallery.js')}?v=${shimHash(galleryShim(code, fighters))}`;
  // the wall's sound player (boot.gallery.js and sound.js, 19 KB) loads after the first screen (Kevin, 2026-11-28): at idle
  // once the page has loaded, or at the visitor's first press or key if that comes sooner. Until it runs, the wall makes no
  // sound (gallery.js and rituals.js call it through globalThis.Sound) and the header's key saves the choice itself, which
  // the player reads when it starts (docs/sound.md)
  const SOUND_BOOT = String.raw`(function(src){var done=0,K=${JSON.stringify(KEY.sound)};function go(){if(done)return;done=1;removeEventListener("pointerdown",go,true);removeEventListener("keydown",go,true);var e=document.createElement("script");e.type="module";e.src=src;document.head.appendChild(e)}addEventListener("pointerdown",go,true);addEventListener("keydown",go,true);function idle(){(self.requestIdleCallback||setTimeout)(go)}if(document.readyState==="complete")idle();else addEventListener("load",idle,{once:true});addEventListener("click",function(e){var key=document.getElementById("sound");if(self.Sound||!key||!key.contains(e.target))return;var on=key.getAttribute("aria-pressed")!=="true";key.setAttribute("aria-pressed",String(on));try{localStorage.setItem(K,on?"on":"off")}catch(x){}},true)})(document.currentScript.dataset.src)`;
  const HOLD = String.raw`/* the page shows once the pictures of the cards on screen are decoded (1 s at most), so it paints whole instead of card by card; every pocket is printed far and skipped (data-far, data-skip, site.css), and the ones on screen are let near here, before the first frame; once the page shows, an observer lets the cards eight screens ahead be laid out (data-skip), farther than the browser starts a lazy picture on a slow connection, so every card's pictures start loading where they did before the skip; in the Machine view no picture shows, so it waits on none and fetches none ahead; the cards below load unseen, and the rest fetch at idle once the page has loaded (on a touch screen they stay lazy and load as they near the screen, so a phone holds only the pictures it has shown). On a touch screen that idle instead loads the wall's posters into the page's image cache in wall order, two at a time and never under Save-Data (detached pictures, never drawn, so never decoded): a visitor scrolling fast on a slow line finds each card's poster there and only its subject left to load, and the pack's fan, which prints the same files, is there when it opens. Before 11-13 the fan fetched them all ahead of the first card; now they come after the page has loaded. At that idle one silent context is made and closed: the browser's first AudioContext waits on its audio service starting (seconds on a busy phone), and the sound kit makes its own in the visitor's first press, so that press no longer pays for it. Nothing plays and nothing is fetched (docs/sound.md) */(function(d){var vh=innerHeight,imgs=[],mx=d.dataset.mode==="machine";if(!mx)document.querySelectorAll(".wall > .pocket").forEach(function(p){var r=p.getBoundingClientRect();if(r.top<vh&&r.bottom>0){p.removeAttribute("data-far");p.removeAttribute("data-skip");p.querySelectorAll("img").forEach(function(i){imgs.push(i.decode().catch(function(){}))})}});Promise.race([Promise.all(imgs),new Promise(function(r){setTimeout(r,1000)})]).then(function(){delete d.dataset.hold;if("IntersectionObserver"in self){var sk=new IntersectionObserver(function(es){es.forEach(function(e){e.target.toggleAttribute("data-skip",!e.isIntersecting)})},{rootMargin:"800% 0px"});document.querySelectorAll(".wall > .pocket").forEach(function(p){sk.observe(p)})}});addEventListener("load",function(){(self.requestIdleCallback||setTimeout)(function(){if(!mx&&!matchMedia("(pointer: coarse)").matches)document.querySelectorAll('img[loading="lazy"]').forEach(function(i){i.loading="eager"});else if(!mx&&!(navigator.connection&&navigator.connection.saveData)){var q=[];document.querySelectorAll(".wall > .pocket").forEach(function(p){var i=p.querySelector("img.poster[loading=lazy]");if(!i||!i.srcset)return;var w=p.getBoundingClientRect().width*(devicePixelRatio||1),c=i.srcset.split(",").map(function(s){s=s.trim().split(/\s+/);return[s[0],parseFloat(s[1])]}).sort(function(a,b){return a[1]-b[1]});q.push(new URL((c.find(function(x){return x[1]>=w})||c[c.length-1])[0],document.baseURI).href)});var keep=[],go=function(){var u=q.shift();if(!u)return;var m=new Image();m.onload=m.onerror=go;m.src=u;keep.push(m)};go();go()}try{var C=self.AudioContext||self.webkitAudioContext;if(C&&${SOUND_WANTED})new C().close()}catch(e){}})},{once:true})})(document.documentElement)`;
  const seo: Seo = { title: NAME, fullTitle: homeTitleIn(code), description: homeDescriptionIn(code), path: l.p('/'), og: 'home', imageAlt: l.t('home.imageAlt', { name: NAME, n: fighters.length }) };
  const head: ReactNode = (
    <>
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.hold = ''" }} />
      <script dangerouslySetInnerHTML={{ __html: M.ARRIVE }} />
      <meta name="battle" content={l.p('/battle')} />
      {shim && <script defer src={shim} />}
      {roster && <meta name="battle-roster" content={roster} />}
      <script data-src={versioned('/sound/boot.gallery.js')} dangerouslySetInnerHTML={{ __html: SOUND_BOOT }} />
      <script defer src={versioned('/ex/gallery.js')} />
    </>
  );
  const main: ReactNode = (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jsonld)! }} />
      <main className="gallery" id="gallery">
        <ul className="wall" aria-label={l.t('home.wall')} dangerouslySetInnerHTML={{ __html: `${wall}\n<li class="pocket tile" data-far>${deck}</li>\n<li class="pocket tile" data-far>${pack}</li>` }} />
        <script dangerouslySetInnerHTML={{ __html: FRAMED }} />
        <script dangerouslySetInnerHTML={{ __html: EAGER }} />
        <script dangerouslySetInnerHTML={{ __html: GOLINK }} />
        <script dangerouslySetInnerHTML={{ __html: HOLD }} />
        <script dangerouslySetInnerHTML={{ __html: FAR }} />
      </main>
      <Raw html={dock} />
      <script dangerouslySetInnerHTML={{ __html: LIVE }} />
    </>
  );
  const overlay: ReactNode = (
    <>
      <canvas id="world" aria-hidden="true" />
      <div className="stage" id="stage" aria-hidden="true" />
      <Raw html={roomIn(M.inspect(), code)} />
      <p className="sr" role="status" id="status" />
    </>
  );
  return { seo, head, main, overlay, scripts: roundScripts.filter((x) => x !== 'gallery.js') };
}
