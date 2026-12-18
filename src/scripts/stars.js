// Live GitHub stars in the wall's lens (src/lib/stars.mjs; a card page has its own inline swap, Card.astro STARS_SWAP).
// The page prints the build's count, and this puts the count /api/stars serves (one JSON map, an hour old at most) in
// its place once it arrives, after the page has painted. Nothing waits on it: a failed or slow answer leaves the build's
// count, which is never an empty state. Only a card's reach changes; its ATK rank and deck cost are the battle's and stay
// the rounds' dated snapshot.
// The lens writes each card's record once into a template (gallery.js sheetOf). The record's reach
// (.fig[data-stat="atk"]) prints the build's count from #stars as it is written, and the live count once it is here;
// a record written before the live count came is dropped (globalThis.__sheetDrop, the site's patch to gallery.js) and
// written again at its next lift, and an open lens's record is set in place.
const lang = document.documentElement.lang || 'en';
const fmt = new Intl.NumberFormat(lang);
const DAY = /\((\d{4}-\d\d-\d\d)\)\s*$/;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const count = (s) => Number(String(s).replace(/\D/g, '')); // a printed count back to a number ("1,234", "1.234")

const cfgEl = document.getElementById('stars');
/** @type {{ one: string, many: string, bake: Record<string, [number, string]> } | null} */
const cfg = cfgEl ? JSON.parse(cfgEl.textContent || 'null') : null;
/** card id → [count, day]: the build's, then the live one */
const cur = { ...(cfg?.bake ?? {}) };

// a lens record's reach, as markup.js writes it: <details class="fig" data-stat="atk" style="--n:3"><summary><b>584</b>
// <span class="unit">GitHub stars</span></summary><code>… (2026-12-18)</code></details>
const FIG = /(<details class="fig" data-stat="atk" style="--n:)\d+("><summary><b>)([^<]*)(<\/b> <span class="unit">)([^<]*)(<\/span><\/summary><code>)([^<]*)(<\/code>)/;
const fixSheet = (html, id) => {
  const c = cur[id];
  if (!c || !cfg) return html;
  return html.replace(FIG, (all, a, b, num, d, unit, e, code, g) => {
    const v = fmt.format(c[0]), was = count(num);
    const u = (was === 1) === (c[0] === 1) ? unit : esc(c[0] === 1 ? cfg.one : cfg.many);
    return `${a}${v.length}${b}${v}${d}${u}${e}${c[1] ? code.replace(DAY, `(${c[1]})`) : code}${g}`;
  });
};
const fixFig = (fig, id) => {
  const c = cur[id], b = fig.querySelector('summary > b'), unit = fig.querySelector('.unit'), code = fig.querySelector('code');
  if (!c || !cfg || !b) return;
  const v = fmt.format(c[0]);
  if (unit && (count(b.textContent) === 1) !== (c[0] === 1)) unit.textContent = c[0] === 1 ? cfg.one : cfg.many;
  b.textContent = v;
  fig.style.setProperty('--n', String(v.length));
  if (code && c[1]) code.textContent = (code.textContent || '').replace(DAY, `(${c[1]})`);
};

const lens = () => {
  const M = globalThis.MARKUP;
  if (!cfg || !M || M.__stars) return;
  const sheet = M.sheet;
  M.sheet = function (f, m) { return fixSheet(sheet.call(this, f, m), f && f.id); };
  M.__stars = true;
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lens, { once: true });
else lens();

const paint = (stars, at) => {
  if (!cfg) return;
  const open = /\/cards\/([\w-]+)$/.exec(location.pathname)?.[1];
  for (const [id, n] of Object.entries(stars)) {
    if (!Number.isInteger(n) || !cur[id] || cur[id][0] === n) continue;
    cur[id] = [n, at];
    globalThis.__sheetDrop?.(id);
    if (id === open) for (const fig of document.querySelectorAll('.fig[data-stat="atk"]')) fixFig(fig, id);
  }
};

if (cfg) fetch('/api/stars', { headers: { accept: 'application/json' } })
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => {
    if (!j || typeof j.stars !== 'object' || !/^\d{4}-\d\d-\d\d$/.test(String(j.at))) return;
    // after the frame that shows the build's count
    requestAnimationFrame(() => setTimeout(() => paint(j.stars, j.at)));
  })
  .catch(() => { /* the build's count stands */ });
