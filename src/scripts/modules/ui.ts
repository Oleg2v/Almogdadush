// Chrome of the page: anchors, header, mobile menu, sticky WhatsApp bar, cursor, magnetic buttons,
// accessibility-statement dialog.
import { gsap, ScrollTrigger, root, reduce, finePointer, isDesktop, lockScroll, isLocked, scrollToTarget, getScroll } from '../core';

const headerEl = () => document.querySelector<HTMLElement>('[data-header]');

/* ---------- in-page anchors (smooth, focus-managed) ---------- */
export function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.closest('dialog')) return;
    const hash = a.getAttribute('href') || '';
    if (hash.length < 2) return;
    const target = hash === '#top' ? document.body : document.querySelector<HTMLElement>(hash);
    if (!target) return;
    e.preventDefault();
    goTo(hash, target);
  });
}

export function goTo(hash: string, target: HTMLElement) {
  if (hash === '#top') scrollToTarget(0);
  else scrollToTarget(target, 0);
  history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash);
  const focusEl = hash === '#top' ? document.getElementById('main') : target;
  if (focusEl) {
    if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
    focusEl.focus({ preventScroll: true });
  }
}

/* ---------- header: hide on scroll down, tone per section ---------- */
export function initHeader() {
  const hdr = headerEl();
  if (!hdr) return;

  // Scrolled / hidden state comes from the real scroll position on scroll events. (A ScrollTrigger callback
  // would also run while ScrollTrigger.refresh() briefly rewinds the page to measure, and drop the state.)
  let lastY = window.scrollY;
  let queued = false;
  const apply = () => {
    queued = false;
    const y = window.scrollY;
    hdr.classList.toggle('is-scrolled', y > 40);
    if (!hdr.classList.contains('is-open')) {
      if (y < 160) hdr.classList.remove('is-hidden');
      else if (y > lastY + 2) hdr.classList.add('is-hidden');
      else if (y < lastY - 2) hdr.classList.remove('is-hidden');
    }
    lastY = y;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(apply);
    },
    { passive: true },
  );
  apply();

  const zones = Array.from(document.querySelectorAll<HTMLElement>('[data-tone-zone]'));
  const mid = () => Math.round(hdr.querySelector<HTMLElement>('.hdr__bar')!.offsetHeight / 2);
  const triggers: ScrollTrigger[] = [];
  zones.forEach((el) =>
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: () => `top ${mid()}px`,
        end: () => `bottom ${mid()}px`,
        onToggle: update,
        onRefresh: update,
      }),
    ),
  );
  function update() {
    let tone = 'light';
    triggers.forEach((t, i) => {
      if (t.isActive) tone = zones[i].dataset.toneZone || tone;
    });
    if (hdr!.dataset.tone !== tone) hdr!.dataset.tone = tone;
  }
  update();
}

/* ---------- mobile menu ---------- */
export function initMenu() {
  const hdr = headerEl();
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const label = document.querySelector<HTMLElement>('[data-menu-label]');
  if (!hdr || !btn || !menu) return;
  const items = menu.querySelectorAll<HTMLElement>('.menu__item, .menu__foot');
  let open = false;

  function setOpen(v: boolean, restoreFocus = true) {
    if (v === open) return;
    open = v;
    btn!.setAttribute('aria-expanded', String(v));
    if (label) label.textContent = v ? 'סגירת תפריט' : 'פתיחת תפריט';
    hdr!.classList.toggle('is-open', v);
    gsap.killTweensOf([menu, items]);
    if (v) {
      hdr!.classList.remove('is-hidden');
      menu!.hidden = false;
      lockScroll(true);
      gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? 0 : 0.9, ease: 'expo.inOut' });
      gsap.fromTo(
        items,
        { y: reduce ? 0 : 48, opacity: 0 },
        { y: 0, opacity: 1, duration: reduce ? 0.01 : 1, stagger: 0.06, delay: reduce ? 0 : 0.3, ease: 'expo.out' },
      );
      requestAnimationFrame(() => menu!.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }));
    } else {
      lockScroll(false);
      gsap.to(menu, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: reduce ? 0 : 0.7,
        ease: 'expo.inOut',
        onComplete: () => {
          menu!.hidden = true;
        },
      });
      if (restoreFocus) btn!.focus({ preventScroll: true });
    }
  }

  btn.addEventListener('click', () => setOpen(!open));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false, false)));
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'Tab') {
      const f = Array.from(hdr!.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
        (el) => el.offsetParent !== null || el === btn,
      );
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', (e) => {
    if (e.matches && open) setOpen(false, false);
  });
}

/* ---------- sticky WhatsApp bar (mobile) ---------- */
export function initStickyCta() {
  const bar = document.querySelector<HTMLElement>('[data-sticky-cta]');
  const link = bar?.querySelector<HTMLAnchorElement>('a');
  const end = document.getElementById('contact');
  if (!bar || !link) return;
  let shown = false;
  const set = (v: boolean) => {
    if (v === shown) return;
    shown = v;
    bar.classList.toggle('is-visible', v);
    if (v) {
      link.removeAttribute('tabindex');
      link.removeAttribute('aria-hidden');
    } else {
      link.setAttribute('tabindex', '-1');
      link.setAttribute('aria-hidden', 'true');
    }
  };
  const update = () => {
    if (isDesktop()) return set(false);
    const y = getScroll();
    const afterHero = y > window.innerHeight * 0.8;
    const nearEnd = end ? end.getBoundingClientRect().top < window.innerHeight * 0.85 : false;
    set(afterHero && !nearEnd && !isLocked());
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
  window.addEventListener('app:lock', update);
  update();
}

/* ---------- cursor label (desktop, fine pointer only) ---------- */
export function initCursor() {
  if (!finePointer || reduce) return;
  const el = document.querySelector<HTMLElement>('[data-cursor-el]');
  const label = el?.querySelector<HTMLElement>('[data-cursor-label]');
  if (!el || !label) return;
  root.classList.add('has-cursor');
  const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
  let current: HTMLElement | null = null;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      xTo(e.clientX);
      yTo(e.clientY);
    },
    { passive: true },
  );
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]') || null;
    if (t === current) return;
    current = t;
    if (t) {
      label.textContent = t.dataset.cursor || '';
      el.classList.add('is-on');
    } else {
      el.classList.remove('is-on');
    }
  });
  document.addEventListener('pointerleave', () => {
    current = null;
    el.classList.remove('is-on');
  });
}

/* ---------- magnetic buttons ---------- */
export function initMagnetic() {
  if (!finePointer || reduce) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic || '') || 0.22;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

/* ---------- accessibility statement dialog ---------- */
export function initA11yDialog() {
  const dlg = document.querySelector<HTMLDialogElement>('[data-a11y]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-a11y-open]');
  if (!dlg || !openBtn) return;
  openBtn.addEventListener('click', () => {
    dlg.showModal();
    lockScroll(true);
  });
  dlg.querySelector('[data-a11y-close]')?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('close', () => lockScroll(false));
}
