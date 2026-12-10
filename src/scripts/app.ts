// Entry point. Everything here is progressive: without JS the page is complete and readable.
import { ScrollTrigger, reduce, getScroll, safe } from './core';
import { initAnchors, initHeader, initMenu, initStickyCta, initCursor, initMagnetic, initA11yDialog } from './modules/ui';
import { initReveals } from './modules/reveals';
import {
  initHero,
  initManifesto,
  initBeforeAfter,
  initServices,
  initAcademy,
  initLookbook,
  initMarquee,
  initTestimonials,
  initFaq,
  initFinal,
  scrollToHash,
} from './modules/sections';

declare global {
  interface Window {
    __appReady?: boolean;
  }
}

window.__appReady = true;

safe('anchors', initAnchors);
safe('menu', initMenu);
safe('a11y', initA11yDialog);
safe('hero', initHero);
safe('manifesto', initManifesto);
safe('before-after', initBeforeAfter);
safe('services', initServices);
safe('academy', initAcademy);
safe('lookbook', initLookbook);
safe('marquee', initMarquee);
safe('testimonials', initTestimonials);
safe('faq', initFaq);
safe('final', initFinal);
safe('reveals', initReveals);
safe('header', initHeader);
safe('sticky', initStickyCta);
safe('cursor', initCursor);
safe('magnetic', initMagnetic);

document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
  scrollToHash();
});

// WebGL silk: loaded after the page is interactive, never on data-saver connections.
const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
if (!conn?.saveData) {
  const start = () =>
    import('./silk')
      .then((m) => m.initSilk({ reduce, getScroll }))
      .catch((err) => console.warn('[silk]', err));
  const idle = (fn: () => void) =>
    'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 1800 }) : setTimeout(fn, 400);
  if (document.readyState === 'complete') idle(start);
  else window.addEventListener('load', () => idle(start), { once: true });
}
