// Scroll reveals: masked line splits for headings, soft rise for copy, curtain reveal for images,
// and gentle parallax.
import { gsap, ScrollTrigger, SplitText, reduce, isDesktop, slicer } from '../core';

export async function initReveals() {
  if (reduce) return;
  const tick = slicer(30);

  // Line splitting measures layout per heading; slice it so start-up never blocks input for long.
  for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-split]'))) {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: 'visible' });
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.5,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
    await tick();
  }

  const ups = gsap.utils.toArray<HTMLElement>('[data-reveal="up"]');
  ScrollTrigger.batch(ups, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });

  const fades = gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]');
  ScrollTrigger.batch(fades, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, duration: 1.4, ease: 'power2.out', stagger: 0.08 }),
  });

  await tick();

  // Curtain reveal for photos. The desktop lookbook reveals its own frames as they slide in.
  gsap.utils.toArray<HTMLElement>('[data-reveal="mask"]').forEach((el) => {
    if (isDesktop() && el.closest('[data-look]')) return;
    revealMask(el, { scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  await tick();

  // Parallax for elements with data-speed (fraction of their own height).
  gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
    const speed = parseFloat(el.dataset.speed || '0');
    gsap.to(el, {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Inner-image drift for oversized frames.
  gsap.utils.toArray<HTMLElement>('.acad__parallax').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -5 },
      {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: { trigger: img.closest('figure') || img, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}

export function revealMask(el: HTMLElement, vars: gsap.TweenVars = {}) {
  const pic = el.querySelector('picture');
  const tl = gsap.timeline(vars);
  tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0);
  if (pic) tl.fromTo(pic, { scale: 1.22 }, { scale: 1, duration: 2, ease: 'expo.out', clearProps: 'transform' }, 0.1);
  return tl;
}
