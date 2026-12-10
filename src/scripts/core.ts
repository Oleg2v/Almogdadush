// Shared runtime: GSAP + ScrollTrigger + SplitText, Lenis smooth scroll, helpers.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const root = document.documentElement;
export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const desktopQuery = '(min-width: 981px)';
export const isDesktop = () => window.matchMedia(desktopQuery).matches;

export const lenis: Lenis | null = reduce
  ? null
  : new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      stopInertiaOnNavigate: true,
    });

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const getScroll = () => (lenis ? lenis.scroll : window.scrollY);

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

export function scrollToTarget(target: number | Element, offset = 0) {
  if (lenis) {
    // Lenis subtracts the root's scroll-padding-top (kept for native focus scrolling) from element targets.
    // The header hides on the way down, so add it back and let sections land flush with the top edge.
    const pad = typeof target === 'number' ? 0 : parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    lenis.scrollTo(target as number | HTMLElement, { offset: offset + pad, duration: 1.6, easing: easeOutQuart });
    return;
  }
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
}

let locks = 0;
export function lockScroll(on: boolean) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  root.classList.toggle('is-locked', locked);
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  window.dispatchEvent(new CustomEvent('app:lock', { detail: locked }));
}
export const isLocked = () => locks > 0;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export async function safe(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
  } catch (err) {
    // Never let one effect take the page down; content stays visible.
    console.warn(`[${name}]`, err);
    root.classList.add('no-motion');
  }
}

/** Hand the main thread back to the browser (input, paint) before continuing. */
export const yieldToMain = (): Promise<void> =>
  new Promise((resolve) => {
    const s = (window as Window & { scheduler?: { yield?: () => Promise<void> } }).scheduler;
    if (s?.yield) s.yield().then(() => resolve(), () => resolve());
    else setTimeout(resolve, 0);
  });

/** Time-sliced setup: the returned function yields once `budget` ms of work have run since the last yield,
 *  so start-up work is split into short tasks instead of one long one. */
export function slicer(budget = 30) {
  let t = performance.now();
  return async () => {
    if (performance.now() - t < budget) return;
    await yieldToMain();
    t = performance.now();
  };
}
