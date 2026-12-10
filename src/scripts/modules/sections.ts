// Section-specific motion and interactions.
import { gsap, ScrollTrigger, reduce, finePointer, isDesktop, lockScroll, scrollToTarget, lenis, clamp } from '../core';
import { revealMask } from './reveals';
import { goTo } from './ui';

/* ---------- hero: recedes as the cream page slides over it ---------- */
export function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const frame = hero?.querySelector<HTMLElement>('[data-hero-frame]');
  const cover = document.querySelector<HTMLElement>('.intro__cover');
  if (!hero || !frame || !cover || reduce) return;

  gsap.to(frame, {
    scale: 0.9,
    yPercent: -6,
    opacity: 0.25,
    ease: 'none',
    scrollTrigger: { trigger: cover, start: 'top bottom', end: 'top top', scrub: true },
  });

  if (finePointer) {
    const arch = hero.querySelector<HTMLElement>('[data-hero-arch]');
    if (arch) {
      const xTo = gsap.quickTo(arch, 'x', { duration: 1.4, ease: 'power3' });
      const yTo = gsap.quickTo(arch, 'y', { duration: 1.4, ease: 'power3' });
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width - 0.5) * -18);
        yTo(((e.clientY - r.top) / r.height - 0.5) * -12);
      });
      hero.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    }
  }
}

/* ---------- manifesto: words fill in as you read ---------- */
export function initManifesto() {
  const text = document.querySelector<HTMLElement>('[data-words]');
  if (!text || reduce) return;
  const words = text.querySelectorAll<HTMLElement>('.mani__w');
  gsap.to(words, {
    color: getComputedStyle(text).color,
    ease: 'none',
    stagger: 0.12,
    scrollTrigger: { trigger: text, start: 'top 82%', end: 'bottom 52%', scrub: 0.6 },
  });
  const badge = document.querySelector<HTMLElement>('[data-badge]');
  if (badge) {
    gsap.fromTo(
      badge,
      { rotate: -40 },
      { rotate: 80, ease: 'none', scrollTrigger: { trigger: badge, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  }
}

/* ---------- before / after ---------- */
export function initBeforeAfter() {
  const stage = document.querySelector<HTMLElement>('[data-ba]');
  if (!stage) return;
  const range = stage.querySelector<HTMLInputElement>('[data-ba-range]')!;
  const panes = Array.from(stage.querySelectorAll<HTMLElement>('[data-ba-pane]'));
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ba-tab]'));
  const state = { p: 50 };
  let hint: gsap.core.Timeline | null = null;
  let touched = false;

  const render = () => {
    stage.style.setProperty('--p', state.p.toFixed(2));
    stage.classList.toggle('hide-after', state.p < 14);
    stage.classList.toggle('hide-before', state.p > 86);
  };
  const follow = reduce
    ? (v: number) => {
        state.p = v;
        render();
      }
    : gsap.quickTo(state, 'p', { duration: 0.6, ease: 'power3.out', onUpdate: render });

  const valueText = (v: number) => `אחרי ${Math.round(v)}%, לפני ${100 - Math.round(v)}%`;
  const setTarget = (v: number, fromRange = false) => {
    const val = clamp(v, 0, 100);
    if (!fromRange) range.value = String(Math.round(val));
    range.setAttribute('aria-valuetext', valueText(val));
    follow(val);
  };
  const interact = () => {
    if (touched) return;
    touched = true;
    hint?.kill();
    hint = null;
  };
  const pos = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };

  let down = false;
  let dragging = false;
  let sx = 0;
  let sy = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    down = true;
    sx = e.clientX;
    sy = e.clientY;
    if (e.pointerType === 'mouse') {
      dragging = true;
      interact();
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
      setTarget(pos(e));
      e.preventDefault();
    }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!down) return;
    if (!dragging) {
      const dx = Math.abs(e.clientX - sx);
      const dy = Math.abs(e.clientY - sy);
      if (dx > 6 && dx > dy) {
        dragging = true;
        interact();
        try {
          stage.setPointerCapture(e.pointerId);
        } catch {
          /* pointer already released */
        }
        stage.classList.add('is-dragging');
      } else return;
    }
    setTarget(pos(e));
  });
  const end = (e: PointerEvent) => {
    if (down && !dragging && e.type === 'pointerup' && Math.abs(e.clientX - sx) < 6 && Math.abs(e.clientY - sy) < 6) {
      interact();
      setTarget(pos(e));
    }
    down = false;
    dragging = false;
    stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('lostpointercapture', (e) => {
    // Touch pointers start out implicitly captured by the touched child; moving the capture to the stage
    // fires this event on that child and it bubbles here. Only the stage's own capture ending is the end.
    if (e.target !== stage) return;
    dragging = false;
    down = false;
    stage.classList.remove('is-dragging');
  });
  // Once a finger drag has started, keep the browser from turning it into a page scroll midway.
  stage.addEventListener(
    'touchmove',
    (e) => {
      if (dragging && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  range.addEventListener('input', () => {
    interact();
    setTarget(Number(range.value), true);
  });

  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      const id = tab.dataset.baTab;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      panes.forEach((p) => p.classList.toggle('is-active', p.dataset.baPane === id));
      if (!reduce) {
        const from = state.p;
        gsap.timeline()
          .to(state, { p: clamp(from - 14, 8, 92), duration: 0.5, ease: 'power2.inOut', onUpdate: render })
          .to(state, { p: from, duration: 0.9, ease: 'expo.out', onUpdate: render });
      }
    }),
  );

  render();
  if (reduce) return;
  // An invitation to touch: the divider breathes once when the photo comes into view.
  ScrollTrigger.create({
    trigger: stage,
    start: 'top 65%',
    once: true,
    onEnter: () => {
      if (touched) return;
      hint = gsap
        .timeline({ delay: 0.5, defaults: { onUpdate: render } })
        .to(state, { p: 30, duration: 0.9, ease: 'power2.inOut' })
        .to(state, { p: 68, duration: 1.1, ease: 'power2.inOut' })
        .to(state, { p: 50, duration: 1, ease: 'expo.out' });
    },
  });
}

/* ---------- services: cards open into a full-screen story ---------- */
export function initServices() {
  const openers = document.querySelectorAll<HTMLButtonElement>('[data-svc-open]');
  if (!openers.length) return;
  type Ctx = { dlg: HTMLDialogElement; btn: HTMLButtonElement; cardMedia: HTMLElement };
  let current: Ctx | null = null;
  let busy = false;

  const parts = (dlg: HTMLDialogElement) => ({
    media: dlg.querySelector<HTMLElement>('[data-sd-media]')!,
    bg: dlg.querySelector<HTMLElement>('[data-sd-bg]')!,
    items: dlg.querySelectorAll<HTMLElement>('[data-sd-item]'),
    close: dlg.querySelector<HTMLElement>('[data-sd-close]')!,
  });

  function open(btn: HTMLButtonElement) {
    if (busy || current) return;
    const id = btn.dataset.svcOpen;
    const dlg = document.querySelector<HTMLDialogElement>(`[data-svc-dialog="${id}"]`);
    const card = btn.closest<HTMLElement>('[data-svc]');
    const cardMedia = card?.querySelector<HTMLElement>('[data-svc-media]');
    if (!dlg || !cardMedia) return;
    const { media, bg, items, close } = parts(dlg);

    // Instant placeholder: the card's already-loaded frame sits under the high-res photo.
    const cardImg = cardMedia.querySelector('img');
    if (cardImg && cardImg.currentSrc && !media.querySelector('.sd__ph')) {
      const ph = document.createElement('img');
      ph.className = 'sd__ph';
      ph.alt = '';
      ph.src = cardImg.currentSrc;
      media.prepend(ph);
    }

    current = { dlg, btn, cardMedia };
    dlg.showModal();
    lockScroll(true);
    if (reduce) return;

    busy = true;
    const from = cardMedia.getBoundingClientRect();
    const to = media.getBoundingClientRect();
    cardMedia.style.visibility = 'hidden';
    gsap
      .timeline({ onComplete: () => void (busy = false) })
      .fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0)
      .fromTo(
        media,
        { top: from.top, left: from.left, width: from.width, height: from.height, borderRadius: 18 },
        {
          top: to.top,
          left: to.left,
          width: to.width,
          height: to.height,
          borderRadius: 0,
          duration: 1.15,
          ease: 'expo.inOut',
          clearProps: 'top,left,width,height,borderRadius',
        },
        0,
      )
      .fromTo(items, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, 0.55)
      .fromTo(close, { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.9, ease: 'expo.out' }, 0.7);
  }

  function close(after?: () => void) {
    if (!current || busy) return;
    const { dlg, btn, cardMedia } = current;
    const { media, bg, items, close: closeBtn } = parts(dlg);
    const done = () => {
      dlg.close();
      cardMedia.style.visibility = '';
      gsap.set([media, bg, closeBtn, ...Array.from(items)], { clearProps: 'all' });
      current = null;
      busy = false;
      lockScroll(false);
      if (after) after();
      else btn.focus({ preventScroll: true });
    };
    if (reduce) return done();
    busy = true;
    const from = media.getBoundingClientRect();
    const to = cardMedia.getBoundingClientRect();
    const onScreen = to.bottom > 0 && to.top < window.innerHeight;
    const tl = gsap.timeline({ onComplete: done });
    tl.to(items, { y: 24, opacity: 0, duration: 0.35, stagger: 0.03, ease: 'power2.in' }, 0).to(
      closeBtn,
      { scale: 0, duration: 0.4, ease: 'power2.in' },
      0,
    );
    if (onScreen) {
      tl.fromTo(
        media,
        { top: from.top, left: from.left, width: from.width, height: from.height },
        { top: to.top, left: to.left, width: to.width, height: to.height, borderRadius: 18, duration: 0.95, ease: 'expo.inOut' },
        0.1,
      );
    } else {
      tl.to(media, { opacity: 0, duration: 0.5 }, 0.1);
    }
    tl.to(bg, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, onScreen ? 0.45 : 0.2);
  }

  openers.forEach((btn) => btn.addEventListener('click', () => open(btn)));
  document.querySelectorAll<HTMLDialogElement>('[data-svc-dialog]').forEach((dlg) => {
    dlg.querySelector('[data-sd-close]')?.addEventListener('click', () => close());
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });
    dlg.querySelectorAll<HTMLAnchorElement>('[data-sd-anchor]').forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const hash = a.getAttribute('href') || '#academy';
        const target = document.querySelector<HTMLElement>(hash);
        close(() => {
          if (target) goTo(hash, target);
        });
      }),
    );
  });

  // Mobile swipe row: progress line
  const list = document.querySelector<HTMLElement>('[data-svc-list]');
  const bar = document.querySelector<HTMLElement>('[data-svc-progress]');
  if (list && bar) {
    const update = () => {
      const max = list.scrollWidth - list.clientWidth;
      const p = max > 0 ? Math.abs(list.scrollLeft) / max : 0;
      bar.style.transform = `translateX(${-p * 300}%)`;
    };
    list.addEventListener('scroll', update, { passive: true });
    update();
  }
}

/* ---------- academy: the panel opens to full bleed ---------- */
export function initAcademy() {
  const panel = document.querySelector<HTMLElement>('[data-acad-panel]');
  if (!panel || reduce) return;
  const mm = gsap.matchMedia();
  mm.add({ desktop: '(min-width: 981px)', mobile: '(max-width: 980px)' }, (ctx) => {
    const desktop = ctx.conditions?.desktop;
    gsap.fromTo(
      panel,
      { '--acad-x': desktop ? '5vw' : '3.5vw', '--acad-r': desktop ? '3rem' : '1.75rem' },
      {
        '--acad-x': '0vw',
        '--acad-r': '0rem',
        ease: 'none',
        scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 12%', scrub: true },
      },
    );
  });
  const latin = panel.querySelector<HTMLElement>('[data-acad-latin]');
  if (latin) {
    gsap.fromTo(
      latin,
      { xPercent: 0 },
      { xPercent: -9, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'center top', scrub: true } },
    );
  }
}

/* ---------- lookbook: a pinned horizontal gallery on desktop ---------- */
export function initLookbook() {
  const section = document.querySelector<HTMLElement>('[data-look]');
  if (!section || reduce) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 981px)', () => {
    const track = section.querySelector<HTMLElement>('[data-look-track]')!;
    const bar = section.querySelector<HTMLElement>('[data-look-bar]');
    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-look-item]'));
    const medias = items.map((it) => it.querySelector<HTMLElement>('[data-look-media]')!);
    const imgs = items.map((it) => it.querySelector<HTMLElement>('img'));
    const revealed = items.map(() => false);
    let boxes: { left: number; width: number }[] = [];
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const measure = () => {
      const x = Number(gsap.getProperty(track, 'x')) || 0;
      boxes = items.map((it) => {
        const r = it.getBoundingClientRect();
        return { left: r.left - x, width: r.width };
      });
    };
    const frame = () => {
      const x = Number(gsap.getProperty(track, 'x')) || 0;
      const vw = window.innerWidth;
      boxes.forEach((b, i) => {
        const left = b.left + x;
        const center = left + b.width / 2;
        const img = imgs[i];
        if (img) img.style.transform = `translate3d(${((center - vw / 2) / vw) * -9}%,0,0)`;
        if (!revealed[i] && left < vw * 0.96 && left + b.width > vw * 0.04) {
          revealed[i] = true;
          revealMask(medias[i]);
        }
      });
    };

    gsap.to(track, {
      x: () => dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${dist()}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onRefresh: () => {
          measure();
          frame();
        },
        onUpdate: (self) => {
          if (bar) bar.style.transform = `scaleX(${self.progress})`;
        },
      },
      onUpdate: frame,
    });

    ScrollTrigger.create({ trigger: section, start: 'top 75%', once: true, onEnter: frame });

    return () => {
      imgs.forEach((img) => img && (img.style.transform = ''));
      medias.forEach((m) => gsap.set(m, { clipPath: 'inset(0% 0% 0% 0%)' }));
    };
  });
}

/* ---------- instagram ribbon: endless, nudged by scroll velocity ---------- */
export function initMarquee() {
  const track = document.querySelector<HTMLElement>('[data-marquee]');
  if (!track || reduce) return;
  const set = track.firstElementChild as HTMLElement | null;
  if (!set) return;
  let w = set.offsetWidth;
  let x = 0;
  let boost = 0;
  let visible = false;
  new ResizeObserver(() => (w = set.offsetWidth)).observe(set);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px 0px' }).observe(track);

  let hover = 0;
  let hoverTarget = 1;
  const ribbon = track.parentElement;
  ribbon?.addEventListener('pointerenter', () => (hoverTarget = 0.25));
  ribbon?.addEventListener('pointerleave', () => (hoverTarget = 1));

  gsap.ticker.add((_t, dt) => {
    if (!visible || !w) return;
    const v = lenis ? lenis.velocity : 0;
    boost += (v * 0.9 - boost) * 0.08;
    hover += (hoverTarget - hover) * 0.06;
    x += (0.045 * dt * hover + boost) * 1;
    x = ((x % w) + w) % w;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
}

/* ---------- testimonials ---------- */
export function initTestimonials() {
  const stage = document.querySelector<HTMLElement>('[data-tst]');
  if (!stage) return;
  const items = Array.from(stage.querySelectorAll<HTMLElement>('[data-tst-item]'));
  const cur = stage.querySelector<HTMLElement>('[data-tst-cur]');
  let i = 0;
  const go = (n: number) => {
    i = (n + items.length) % items.length;
    items.forEach((it, k) => {
      const on = k === i;
      it.classList.toggle('is-active', on);
      if (on) it.removeAttribute('aria-hidden');
      else it.setAttribute('aria-hidden', 'true');
    });
    if (cur) cur.textContent = String(i + 1).padStart(2, '0');
  };
  stage.querySelector('[data-tst-prev]')?.addEventListener('click', () => go(i - 1));
  stage.querySelector('[data-tst-next]')?.addEventListener('click', () => go(i + 1));

  let sx = 0;
  let sy = 0;
  let tracking = false;
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button')) return;
    tracking = true;
    sx = e.clientX;
    sy = e.clientY;
  });
  stage.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sy)) go(dx > 0 ? i + 1 : i - 1);
  });
}

/* ---------- FAQ: smooth accordion on native <details> ---------- */
export function initFaq() {
  if (reduce) return;
  document.querySelectorAll<HTMLDetailsElement>('[data-qa]').forEach((d) => {
    const summary = d.querySelector('summary');
    const body = d.querySelector<HTMLElement>('[data-qa-body]');
    if (!summary || !body) return;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      gsap.killTweensOf(body);
      if (d.open && !d.classList.contains('is-closing')) {
        d.classList.add('is-closing');
        gsap.fromTo(
          body,
          { height: body.offsetHeight },
          {
            height: 0,
            duration: 0.6,
            ease: 'expo.inOut',
            onComplete: () => {
              d.open = false;
              d.classList.remove('is-closing');
              gsap.set(body, { clearProps: 'height' });
              ScrollTrigger.refresh();
            },
          },
        );
      } else {
        d.classList.remove('is-closing');
        d.open = true;
        d.classList.add('is-opening');
        gsap.fromTo(
          body,
          { height: 0 },
          {
            height: 'auto',
            duration: 0.85,
            ease: 'expo.out',
            onComplete: () => {
              d.classList.remove('is-opening');
              gsap.set(body, { clearProps: 'height' });
              ScrollTrigger.refresh();
            },
          },
        );
      }
    });
  });
}

/* ---------- final CTA: the dark panel opens like an iris ---------- */
export function initFinal() {
  const panel = document.querySelector<HTMLElement>('[data-fin-panel]');
  if (!panel || reduce) return;
  gsap.fromTo(
    panel,
    { '--fin-r': '12%', '--fin-y': '62%' },
    {
      '--fin-r': '78%',
      '--fin-y': '50%',
      ease: 'none',
      scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 5%', scrub: true },
    },
  );
}

export function scrollToHash() {
  if (!location.hash || location.hash.length < 2) return;
  const t = document.querySelector<HTMLElement>(location.hash);
  if (t) setTimeout(() => scrollToTarget(t), 120);
}

export { isDesktop };
