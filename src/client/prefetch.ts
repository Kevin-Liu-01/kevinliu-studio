// The next pages (the header's links, a card page's pager: a[data-prefetch-later]) are prefetched when they are in
// view, but only once this page has loaded, at idle, so on a slow line they never share it with this page's pictures.
const later = () => (self.requestIdleCallback ?? setTimeout)(() => {
  const done = new Set<string>();
  const seen = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      const href = (e.target as HTMLAnchorElement).href;
      if (done.has(href) || href === location.href) continue;
      done.add(href);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = href;
      document.head.append(link);
    }
  });
  for (const a of document.querySelectorAll('a[data-prefetch-later]')) seen.observe(a);
});
if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
