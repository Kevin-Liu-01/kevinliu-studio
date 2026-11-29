// Vercel Web Analytics and Speed Insights: no cookies, so no banner. Neither loads when the visitor sends Do Not Track
// or Global Privacy Control, and neither loads off the production host (previews and local builds stay quiet). A
// prerendered page counts only once the visitor opens it. The two scripts are the ones Vercel serves at /_vercel/.
const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
const dnt = nav.doNotTrack === '1' || (window as { doNotTrack?: string }).doNotTrack === '1' || nav.msDoNotTrack === '1' || nav.globalPrivacyControl === true;
const add = (src: string) => { const s = document.createElement('script'); s.defer = true; s.src = src; document.head.append(s); };
const go = () => {
  (window as { va?: unknown }).va ??= function (...a: unknown[]) { ((window as unknown as { vaq: unknown[] }).vaq ??= []).push(a); };
  add('/_vercel/insights/script.js');
  add('/_vercel/speed-insights/script.js');
};
if (!dnt && /(^|\.)kevinliu\.studio$/.test(location.hostname)) {
  if ((document as Document & { prerendering?: boolean }).prerendering) document.addEventListener('prerenderingchange', go, { once: true });
  else go();
}
