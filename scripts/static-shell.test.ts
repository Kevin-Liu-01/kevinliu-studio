import test from 'node:test';
import assert from 'node:assert/strict';
import { strip } from './static-shell.ts';

const page = (extra = '') => `<!DOCTYPE html><html lang="en"><head><link rel="stylesheet" href="/_next/static/chunks/a.css"/><link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/b.js"/><script src="/_next/static/chunks/b.js" async=""></script><script defer src="/ex/gallery.js?v=1"></script></head><body><div hidden=""><!--$--><!--/$--></div><main>Hi</main><div hidden="">kept</div><template class="framed"><b>x</b></template><script id="_R_">(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push({"otherChunks":[]});</script><script>(self.__next_f=self.__next_f||[]).push([0])</script><script>self.__next_f.push([1,"x"])</script><script>document.documentElement.dataset.hold = ''</script>${extra}</body></html>`;

test('removes the runtime, its preloads and the RSC data, and keeps everything else', () => {
  const { html, removed } = strip(page());
  assert.deepEqual(removed, { chunk: 1, preload: 1, data: 2, loader: 1, outlet: 1 });
  assert.ok(html.includes('<div hidden="">kept</div>'), 'a hidden div with content stays');
  assert.ok(html.includes('/_next/static/chunks/a.css'), 'Next CSS stays');
  assert.ok(html.includes('/ex/gallery.js?v=1'), "the rounds' scripts stay");
  assert.ok(html.includes("dataset.hold = ''"), 'the page\'s own inline scripts stay');
  assert.ok(html.includes('<template class="framed"><b>x</b></template>'), 'templates stay intact');
  assert.ok(!html.includes('__next_f') && !html.includes('chunks/b.js') && !html.includes('TURBOPACK'));
});

test('fails when the page has no runtime in the known shape (a Next upgrade changed it)', () => {
  assert.throws(() => strip('<!DOCTYPE html><html><head></head><body>plain</body></html>', 'x.html'), /changed its output/);
});

test('leaves a script that only mentions the runtime in its text', () => {
  const { html } = strip(page('<script>var note = "self.__next_f is Next\'s";</script>'), 'y');
  assert.ok(html.includes('var note'), 'only scripts that start with the runtime are removed');
});
