// One rule for a bare address in text (src/lib/linkify.mjs), used by the Machine view and the battle page's rules. The
// Machine view's copy took CJK text after an address into the link (the battle page's fix in 3a607bf had not reached it),
// and both took a trailing escaped quote or angle bracket. Generated: an address (any language's site path, a port, a
// query with &, a percent escape, a fragment, a trailing slash) between text on either side (CJK and full-width
// punctuation, brackets, a sentence's stop, quotes, nothing); escaped, linkified, it has one anchor, its href is the
// address, and with the anchor's tags taken out the text is what went in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { linkify } from '../src/lib/linkify.mjs';
import { property, array, pick, map, record, bool, string } from './lib/prop.mjs';

const esc = (/** @type {string} */ s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SEGMENT = pick(['cards', 'elo', 'es', 'ja', 'zh', 'ko', 'battle', 'arena', 'about', 'cards.md', 'llms-full.txt', '%E7%AB%9E', 'a_b', '~k', 'v1.2', 'claude-of-tanks']);
const URL_ = map(record({
  scheme: pick(['https', 'http']), host: pick(['www.kevinliu.studio', 'kevinliu.studio', 'github.com', 'localhost:4321', 'x.test:8443']),
  path: array(SEGMENT, { max: 4 }), slash: bool(), query: pick(['', '?q=1', '?q=1&lang=ja', '?v=9259f237a4', '?a=b%20c']), hash: pick(['', '#top', '#l-12']),
}), ({ scheme, host, path, slash, query, hash }) => `${scheme}://${host}${path.length ? `/${path.join('/')}` : ''}${slash ? '/' : ''}${query}${hash}`);
const LEFT = pick(['', ' ', '\n', '(', '（', '「', '见', '：', 'see ', '— ', '"', '<', '- ', '1. ']);
const RIGHT = pick(['', ' ', '\n', '.', ',', ';', ':', '!', '?', ')', '。', '、', '（', '）', '」', '에서', '竞技场', '.\n', '...', '"', '>', ' (', '. Next']);

property('an address between any text is one link to that address, and the text around it is unchanged', record({ l: LEFT, u: URL_, r: RIGHT }), ({ l, u, r }) => {
  const input = esc(l + u + r), out = linkify(input, ' rel="noopener"');
  const anchors = [...out.matchAll(/<a href="([^"]*)" rel="noopener">/g)];
  assert.equal(anchors.length, 1, out);
  assert.equal(anchors[0]?.[1], esc(u));
  assert.equal(out.replace(/<a href="[^"]*" rel="noopener">|<\/a>/g, ''), input);
}, { runs: 5000 });

property('text with no address is left as it is', string('ahtps:/ .,()（）。见\n&<>"wx', { max: 40 }), (s) => {
  if (/https?:\/\//.test(s)) return;
  assert.equal(linkify(esc(s)), esc(s));
}, { runs: 2000 });

test('an address already in an anchor, or two in a row, links once each', () => {
  assert.equal(linkify('<a href="https://x.test/a">https://x.test/a</a>'), '<a href="https://x.test/a">https://x.test/a</a>');
  assert.equal(linkify('https://a.test https://b.test/'), '<a href="https://a.test">https://a.test</a> <a href="https://b.test/">https://b.test/</a>');
  assert.equal(linkify('在https://www.kevinliu.studio/zh/battle/classic竞技场。'), '在<a href="https://www.kevinliu.studio/zh/battle/classic">https://www.kevinliu.studio/zh/battle/classic</a>竞技场。');
  assert.equal(linkify('&lt;https://www.kevinliu.studio/cards/elo.md&gt;'), '&lt;<a href="https://www.kevinliu.studio/cards/elo.md">https://www.kevinliu.studio/cards/elo.md</a>&gt;');
});
