// The translated page is a source of text, never a replacement document.
// Only the site's versioned dictionaries are requested as scripts. They
// prepare data on their own tag without changing the active language.
function dictionary(src, signal) {
  if (!src) return;
  if (!/^\/[a-z]{2}\/(gallery|records|battle-strings)\.js\?v=[a-f0-9]+$/.test(src)) throw Error('Unknown dictionary');
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    const done = () => {
      tag.remove();
      signal.removeEventListener('abort', done);
      if (tag.localeData) resolve(tag.localeData);
      else reject(Error('Missing dictionary'));
    };
    tag.dataset.prepare = '';
    tag.src = src;
    tag.onload = tag.onerror = done;
    signal.addEventListener('abort', done, { once: true });
    document.head.append(tag);
  });
}

// Keep the base face and the card rim atlas in #kface installed throughout.
// Decode only new subsets before changing text. Each has its own unicode range.
const installed = new Set();
async function fonts(page) {
  const css = page.getElementById('kface')?.textContent;
  if (!css) return [];
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const current = document.getElementById('kface').textContent;
  const faces = [];
  for (const rule of sheet.cssRules) {
    if (!(rule instanceof CSSFontFaceRule)) continue;
    const src = rule.style.getPropertyValue('src');
    const file = src.match(/\/fonts\/[^"')]+/)?.[0];
    if (!file || current.includes(file) || installed.has(file)) continue;
    const face = new FontFace('Katagami Round', src, { weight: '100 900', unicodeRange: rule.style.unicodeRange });
    faces.push(face.load().then(() => [file, face]));
  }
  return Promise.all(faces);
}

const attributes = [
  'aria-label', 'aria-description', 'aria-selected', 'title', 'alt', 'placeholder', 'data-tip',
  'data-pause', 'data-visit', 'data-frame-label', 'data-art-label', 'data-numbers', 'data-moves',
  'data-print-src', 'data-home', 'data-battle', 'data-classic', 'data-words', 'data-title-mat', 'data-title-arena', 'data-unavailable', 'data-health',
  'data-name', 'data-of', 'data-subject', 'data-in', 'data-done', 'data-n', 'data-d',
];
function labels(el, source) {
  for (const name of attributes) {
    if (name === 'aria-label' && el.id === 'inspect' && !el.hidden) continue;
    const value = source.getAttribute(name);
    if (value !== null && el.getAttribute(name) !== value) el.setAttribute(name, value);
  }
  if (source.matches('a[href]') && !source.matches('#inspect a')) {
    const href = source.getAttribute('href');
    if (el.getAttribute('href') !== href) el.setAttribute('href', href);
  }
  if (source.matches('a[hreflang]')) {
    if (source.hasAttribute('aria-current')) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  }
  if (source.matches('input[type=radio]')) el.value = source.value;
  if (source.id === 'book-name') el.style.setProperty('--ems', source.style.getPropertyValue('--ems'));
}

// The live tree also contains canvas layers, hover plates, video controls,
// a team's well pictures and animated counters. Visit the server's elements
// in order and leave runtime-only siblings and interaction state alone.
function translate(el, source) {
  if (!el || !source) return;
  if (source.nodeType === 1) {
    if (source.matches('script,style,svg,canvas,[data-live],[data-roll],.lpos,.gauge .n,.readout')) return;
    labels(el, source);
    if (source.matches('.card[data-id]')) {
      for (const selector of ['.band', '.what', '.sr[id]']) {
        const a = el.querySelector(selector), b = source.querySelector(selector);
        if (!a || !b) continue;
        a.style.setProperty('--copy', b.style.getPropertyValue('--copy'));
        translate(a, b);
      }
      return;
    }
    if (source.matches('.tr,.md,.what p,.about p.sw > .hx,.kl-twin,.mx:not(:has([data-live]))')) {
      el.replaceChildren(...Array.from(source.childNodes, n => document.importNode(n, true)));
      return;
    }
    if (source.matches('template')) return translate(el.content, source.content);
    // Some languages place the budget before its animated number. Remove
    // the old surrounding words, preserving the number and its roll.
    if (source.matches('.gauge')) {
      const counter = el.querySelector('[data-roll]');
      counter?.previousSibling?.remove();
      counter?.nextSibling?.remove();
    }
  }
  let cursor = el.firstChild;
  for (const child of source.childNodes) {
    if (child.nodeType === 3) {
      if (!child.data.trim()) continue;
      while (cursor && cursor.nodeType === 3 && !cursor.data.trim()) cursor = cursor.nextSibling;
      if (cursor?.nodeType === 3) {
        if (cursor.data !== child.data) cursor.data = child.data;
        cursor = cursor.nextSibling;
      } else el.insertBefore(child.cloneNode(), cursor);
      continue;
    }
    if (child.nodeType !== 1) continue;
    const key = child.classList[0];
    let match = cursor;
    while (match && (match.nodeName !== child.nodeName ||
      (child.id ? match.id !== child.id : key && !match.classList.contains(key)))) match = match.nextSibling;
    if (!match) continue;
    translate(match, child);
    cursor = match.nextSibling;
  }
}

// Both battles keep their field and draw their own words again: the pixel one (#app) and the 3D one (.duel).
const battleIn = page => page.querySelector('#app, main.duel');

function content(page) {
  for (const s of ['.skip', 'header.top', '#behind > footer', 'nav.pager', '#main', '.kl-twin', '#film-bar']) {
    const nodes = document.querySelectorAll(s);
    page.querySelectorAll(s).forEach((source, i) => translate(nodes[i], source));
  }
  if (page.getElementById('app')) {
    for (const s of ['#app', '#board', '#console', '#sheet', '#error', '#location', '[data-cloth]']) {
      const nodes = document.querySelectorAll(s);
      page.querySelectorAll(s).forEach((source, i) => labels(nodes[i], source));
    }
    for (const s of ['#close', '.actions']) translate(document.querySelector(s), page.querySelector(s));
  }
  // the 3D battle's own lines, which its scripts read again (duel/words.js)
  const lines = page.getElementById('duel-words');
  if (lines) document.getElementById('duel-words').textContent = lines.textContent;
  if (page.getElementById('gallery')) {
    const wall = document.querySelector('.wall');
    labels(wall, page.querySelector('.wall'));
    // A reordered wall is keyed by project, independent of printed order.
    for (const card of page.querySelectorAll('.wall .card[id]')) {
      translate(document.getElementById(card.id)?.parentElement, card.parentElement);
    }
    for (const s of ['.wall .tile', '.wall .rectile', '.dock', '#inspect', '#stars']) {
      const current = document.querySelector(s), next = page.querySelector(s);
      if (s === '#stars') current.textContent = next.textContent;
      else translate(current, next);
    }
    const menu = document.querySelector('#inspect #lang-menu');
    if (menu) translate(menu, page.getElementById('lang-menu'));
  }
  const skip = document.querySelector('a.skip[data-to]');
  if (skip) skip.href = location.pathname + location.search + '#' + skip.dataset.to;
}

function head(page) {
  document.title = page.title;
  for (const selector of ['meta[name=description]', 'meta[name=battle]', 'meta[property]', 'meta[name^="twitter:"]',
    'link[rel=canonical]', 'link[type="text/markdown"]', 'script[type="application/ld+json"]']) {
    const nodes = document.head.querySelectorAll(selector);
    page.head.querySelectorAll(selector).forEach((next, i) => nodes[i]?.replaceWith(document.importNode(next, true)));
  }
  const current = document.getElementById('card-copy'), next = page.getElementById('card-copy');
  if (current && !next) current.remove();
  if (next && !current) document.querySelector('link[href^="/ex/card.css"]').after(document.importNode(next, true));
}

// A shorter translation near the bottom would make the browser clamp
// scrollTop. Reserve only the missing distance until it scrolls out of view.
const cleanup = new Map();
function restore(el, left, top) {
  const viewport = el === document.scrollingElement;
  const scroller = viewport ? window : el;
  cleanup.get(el)?.();
  if (top) {
    const short = top + el.clientHeight - el.scrollHeight;
    if (short > 0) {
      const host = viewport ? document.body : el;
      const original = host.style.paddingBottom;
      const remove = () => {
        host.style.paddingBottom = original;
        scroller.removeEventListener('scroll', moved);
        cleanup.delete(el);
      };
      const moved = () => { if (el.scrollTop <= top - short) remove(); };
      // Allow a line of slack for subpixel rounding and a final text wrap.
      host.style.paddingBottom = parseFloat(getComputedStyle(host).paddingBottom) + short + 8 + 'px';
      scroller.addEventListener('scroll', moved, { passive: true });
      cleanup.set(el, remove);
    }
  }
  scroller.scrollTo({ left, top, behavior: 'instant' });
}

export async function change(path, lang, signal) {
  const response = await fetch(path, { signal, headers: { Accept: 'text/html' } });
  if (!response.ok) throw Error(String(response.status));
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  signal.throwIfAborted();
  if (page.documentElement.lang !== lang || page.querySelector('main')?.id !== document.querySelector('main')?.id)
    throw Error('Unexpected language page');
  const src = name => page.querySelector(`script[src*="/${name}.js?"]:not([src^="/ex/"])`)?.getAttribute('src');
  const [faces, gallery, records, battle] = await Promise.all([
    fonts(page), dictionary(src('gallery'), signal), dictionary(page.querySelector('meta[name=records]')?.content, signal),
    dictionary(src('battle-strings'), signal),
  ]);
  signal.throwIfAborted();
  if (battleIn(page)) {
    const waits = [];
    document.dispatchEvent(new CustomEvent('site:prints', { detail: { prints: battle?.CARD_PRINTS ?? null, waits } }));
    await Promise.all(waits);
    signal.throwIfAborted();
  }

  // Snapshot at commit, not when the request started. A visitor may have
  // kept scrolling, stepped to another card or finished a turn meanwhile.
  const root = document.documentElement;
  const scrolls = [document.scrollingElement, ...document.querySelectorAll('#inspect,.sheet-body,.swatches,.arts,#contents')];
  const positions = scrolls.map(el => [el, el.scrollLeft, el.scrollTop]);
  const pathNow = document.querySelector('#gallery') && history.state?.card
    ? path.replace(/\/$/, '') + '/cards/' + history.state.card : path;
  history.replaceState(history.state, '', pathNow + location.search + location.hash);
  for (const [file, face] of faces) {
    document.fonts.add(face);
    installed.add(file);
  }
  root.lang = lang;
  head(page);
  globalThis.__klDispose?.();
  gallery?.(records);
  if (battleIn(page)) {
    globalThis.BATTLE_STRINGS = battle?.BATTLE_STRINGS;
    globalThis.CARD_PRINTS = battle?.CARD_PRINTS;
  }
  content(page);
  document.dispatchEvent(new CustomEvent('site:language', { detail: { translate } }));
  globalThis.Gallery?.relabel(translate);
  if (root.dataset.mode === 'machine') window.fit?.();
  for (const [el, left, top] of positions) {
    if (el === document.scrollingElement || left || top) restore(el, left, top);
  }
}
