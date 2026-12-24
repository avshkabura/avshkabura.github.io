// Keep the two original language links working. No cookies, analytics or third-party scripts.
(() => {
  'use strict';
  const root = document.documentElement;
  const readLanguage = () => {
    if (location.hash === '#uk' || location.hash === '#en') return location.hash.slice(1);
    if (location.protocol === 'file:' && location.hash) return root.lang;
    return new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'uk';
  };
  root.lang = readLanguage();

  document.addEventListener('DOMContentLoaded', () => {
    const originalTitle = document.title;
    const controls = Array.from(document.querySelectorAll('[data-en], [data-alt]')).map(node => {
      const attr = node.hasAttribute('data-alt') ? 'alt' : 'aria-label';
      return {node, attr, uk: node.getAttribute(attr), en: node.dataset.alt || node.dataset.en};
    });
    const languages = document.querySelectorAll('.languages a');
    function syncLanguage() {
      const lang = readLanguage();
      root.lang = lang;
      document.title = lang === 'en' ? 'AVESHAPLAY · Indie game studio from Ukraine' : originalTitle;
      for (const item of controls) item.node.setAttribute(item.attr, item[lang]);
      for (const link of languages) {
        if (link.hreflang === lang) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      // Preserve the language when a section link is shared or reloaded.
      if (location.protocol !== 'file:' && ['#en','#uk'].includes(location.hash)) {
        const url = new URL(location.href);
        if (lang === 'en') url.searchParams.set('lang', 'en');
        else url.searchParams.delete('lang');
        if (url.href !== location.href) history.replaceState(history.state, '', url);
      }
    }
    syncLanguage();
    window.addEventListener('hashchange', syncLanguage);
    window.addEventListener('pageshow', syncLanguage);

    const gallery = document.querySelector('.pictures');
    const scenes = Array.from(document.querySelectorAll('input[name="scene"]'));
    let drag;
    gallery.addEventListener('touchstart', event => {
      const point = event.touches[0];
      drag = event.touches.length === 1 ? {x: point.clientX, y: point.clientY} : null;
    }, {passive:true});
    gallery.addEventListener('touchcancel', () => { drag = null; }, {passive:true});
    gallery.addEventListener('touchend', event => {
      const start = drag;
      drag = null;
      if (!start || event.touches.length || event.changedTouches.length !== 1) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - start.x;
      const dy = point.clientY - start.y;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      const index = scenes.findIndex(input => input.checked);
      scenes[(index + (dx < 0 ? 1 : -1) + scenes.length) % scenes.length].click();
    }, {passive:true});
  });
})();
