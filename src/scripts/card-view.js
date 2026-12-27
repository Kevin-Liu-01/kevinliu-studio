// Restore before the browser sees the lazy grid images. Keep native card links,
// including on touch, and use the same discipline filter for either view.
(() => {
  const page = document.querySelector('.cards-page');
  const views = page.querySelector('.card-views');
  const names = page.querySelector('.tl-key input');
  const key = 'kl:view:cards';
  function select(timeline) {
    page.toggleAttribute('data-timeline', timeline);
    for (const button of views.children) {
      button.setAttribute('aria-pressed', String((button.getAttribute('aria-controls') === 'timeline') === timeline));
    }
  }
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify([page.hasAttribute('data-timeline'), names.checked]));
    } catch {}
  }
  try {
    const [timeline, labeled] = JSON.parse(sessionStorage.getItem(key) || '[]');
    names.checked = labeled === true;
    select(timeline === true);
  } catch {}
  views.hidden = false;
  views.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    select(button.getAttribute('aria-controls') === 'timeline');
    save();
  });
  names.addEventListener('change', save);
})();
