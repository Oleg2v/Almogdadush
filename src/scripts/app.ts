// Entry point. Everything here is progressive: without JS the page is complete and readable.
import { ScrollTrigger, reduce, getScroll, safe, slicer } from './core';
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

// Order matters for ScrollTrigger (the lookbook pin must exist before the triggers below it are measured).
const steps: Array<[string, () => void | Promise<void>]> = [
  ['anchors', initAnchors],
  ['menu', initMenu],
  ['a11y', initA11yDialog],
  ['hero', initHero],
  ['manifesto', initManifesto],
  ['before-after', initBeforeAfter],
  ['services', initServices],
  ['academy', initAcademy],
  ['lookbook', initLookbook],
  ['marquee', initMarquee],
  ['testimonials', initTestimonials],
  ['faq', initFaq],
  ['final', initFinal],
  ['reveals', initReveals],
  ['header', initHeader],
  ['sticky', initStickyCta],
  ['cursor', initCursor],
  ['magnetic', initMagnetic],
];

// Set-up runs in short slices so the first interaction is never stuck behind one long task.
const booted = (async () => {
  const tick = slicer(30);
  for (const [name, fn] of steps) {
    await safe(name, fn);
    await tick();
  }
})();

document.fonts?.ready.then(() => booted.then(() => ScrollTrigger.refresh()));
window.addEventListener('load', () =>
  booted.then(() => {
    ScrollTrigger.refresh();
    scrollToHash();
  }),
);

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
