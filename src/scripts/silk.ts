// WebGL silk-hair field (OGL). One renderer, one canvas, moved between hosts:
// the hero at the top of the page and the final call-to-action at the bottom.
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import { gsap } from 'gsap';
import { vertex, fragment, palettes } from './silk-shader.js';

type HostCfg = { angle: number; zoom: number; sheen: number };
const CFG: Record<string, HostCfg> = {
  hero: { angle: -0.14, zoom: 1.0, sheen: 0.36 },
  cta: { angle: 0.24, zoom: 1.3, sheen: 0.48 },
};

type Opts = { reduce: boolean; getScroll: () => number };

export function initSilk({ reduce, getScroll }: Opts) {
  const hosts = Array.from(document.querySelectorAll<HTMLElement>('[data-silk-host]'));
  if (!hosts.length) return;

  const coarse = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 981;
  let dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.5);

  // Software-rendered WebGL (no usable GPU: blocklisted drivers, lab/headless browsers) would block the main
  // thread on every frame. The CSS gradient under the canvas is the designed fallback, so the shader only runs
  // on real hardware. `?silk=force` overrides the check (used for headless screenshots).
  const force = /[?&]silk=force\b/.test(location.search);
  const attrs: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: !force,
  };
  const canvas = document.createElement('canvas');
  const probe = (canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs)) as WebGLRenderingContext | null;
  if (!probe) return;
  if (!force) {
    let name = String(probe.getParameter(probe.RENDERER) || '');
    if (/webkit/i.test(name)) {
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      if (ext) name = String(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    }
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) {
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }
  }

  let renderer: Renderer;
  try {
    // OGL picks up the context already created on this canvas.
    renderer = new Renderer({ canvas, dpr, alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  } catch {
    return;
  }
  const gl = renderer.gl;
  if (!gl) return;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');

  const pal = palettes.espresso;
  const uniforms = {
    uTime: { value: 0 },
    uRes: { value: [1, 1] },
    uMouse: { value: [0.5, 0.4] },
    uVel: { value: [0, 0] },
    uHover: { value: 0 },
    uFine: { value: 240 },
    uFrizz: { value: reduce ? 0 : 1 },
    uIntro: { value: reduce ? 1 : 0 },
    uAngle: { value: CFG.hero.angle },
    uZoom: { value: CFG.hero.zoom },
    uSheen: { value: CFG.hero.sheen },
    uScroll: { value: 0 },
    uSeed: { value: 3.17 },
    uBase: { value: pal.base },
    uMid: { value: pal.mid },
    uGold: { value: pal.gold },
    uHot: { value: pal.hot },
  };
  const program = new Program(gl, { vertex, fragment, uniforms });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  let active: HTMLElement | null = null;
  let running = false;
  let dead = false;
  let introPlayed = reduce;
  let time = 7.3;
  const visible = new Map<HTMLElement, boolean>();
  const heroHost = hosts.find((h) => h.dataset.silkHost === 'hero') || null;

  const render = () => {
    if (!dead) renderer.render({ scene: mesh });
  };

  const resize = () => {
    if (!active || dead) return;
    const w = Math.max(1, active.clientWidth);
    const h = Math.max(1, active.clientHeight);
    renderer.dpr = dpr;
    renderer.setSize(w, h);
    uniforms.uRes.value = [w * dpr, h * dpr];
    uniforms.uFine.value = (h * uniforms.uZoom.value) / 3.2;
    if (!running) render();
  };
  const ro = new ResizeObserver(resize);

  const attach = (host: HTMLElement) => {
    const cfg = CFG[host.dataset.silkHost || 'hero'] || CFG.hero;
    uniforms.uAngle.value = cfg.angle;
    uniforms.uZoom.value = cfg.zoom;
    uniforms.uSheen.value = cfg.sheen;
    host.appendChild(canvas);
    ro.disconnect();
    ro.observe(host);
    resize();
    render();
    requestAnimationFrame(() => canvas.classList.add('is-live'));
    if (!introPlayed) {
      introPlayed = true;
      gsap.to(uniforms.uIntro, { value: 1, duration: 1.8, ease: 'power2.out' });
      gsap.to(uniforms.uFrizz, { value: 0, duration: 3.2, delay: 0.25, ease: 'power3.inOut' });
    }
  };

  const heroCovered = () => !!heroHost && getScroll() > heroHost.offsetHeight - 2;

  const pick = () => {
    if (dead) return;
    let next: HTMLElement | null = null;
    for (const h of hosts) {
      if (!visible.get(h)) continue;
      if (h === heroHost && heroCovered()) continue;
      next = h;
    }
    if (next !== active) {
      active = next;
      if (active) attach(active);
    }
    const shouldRun = !!active && !document.hidden && !reduce;
    if (shouldRun && !running) {
      running = true;
      gsap.ticker.add(frame);
    } else if (!shouldRun && running) {
      running = false;
      gsap.ticker.remove(frame);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => visible.set(e.target as HTMLElement, e.isIntersecting));
      pick();
    },
    { rootMargin: '5% 0px' },
  );
  hosts.forEach((h) => io.observe(h));
  document.addEventListener('visibilitychange', pick);
  window.addEventListener('scroll', pick, { passive: true });

  // Pointer: combs the strands and lifts the shine. Without a mouse the light drifts on its own.
  const m = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4, vx: 0, vy: 0, h: 0, th: 0, last: -10 };
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!active || e.pointerType !== 'mouse') return;
      const r = active.getBoundingClientRect();
      m.tx = (e.clientX - r.left) / r.width;
      m.ty = (e.clientY - r.top) / r.height;
      m.th = m.tx >= 0 && m.tx <= 1 && m.ty >= 0 && m.ty <= 1 ? 1 : 0;
      m.last = time;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => (m.th = 0));

  let frames = 0;
  let acc = 0;
  let degraded = false;

  function frame(_t: number, dtMs: number) {
    const dt = Math.min(dtMs, 64) / 1000;
    time += dt;

    if (time - m.last > 2.5) {
      // idle drift
      m.tx = 0.5 + 0.3 * Math.sin(time * 0.23);
      m.ty = 0.42 + 0.18 * Math.sin(time * 0.17 + 1.1);
      m.th = 0.55;
    }
    const k = 1 - Math.exp(-dt * 5);
    const px = m.x;
    const py = m.y;
    m.x += (m.tx - m.x) * k;
    m.y += (m.ty - m.y) * k;
    const ivx = (m.x - px) / Math.max(dt, 1e-3);
    const ivy = (m.y - py) / Math.max(dt, 1e-3);
    m.vx += (ivx - m.vx) * 0.15;
    m.vy += (ivy - m.vy) * 0.15;
    m.h += (m.th - m.h) * (1 - Math.exp(-dt * 2.5));

    uniforms.uTime.value = time;
    uniforms.uMouse.value = [m.x, m.y];
    uniforms.uVel.value = [Math.max(-0.06, Math.min(0.06, m.vx * 0.025)), Math.max(-0.06, Math.min(0.06, m.vy * 0.025))];
    uniforms.uHover.value = m.h;
    uniforms.uScroll.value =
      active === heroHost && heroHost ? Math.min(1, Math.max(0, getScroll() / heroHost.offsetHeight)) : 0.12;
    render();

    // adaptive resolution for slower devices
    if (!degraded && frames < 120) {
      frames++;
      if (frames > 20) acc += dtMs;
      if (frames === 120 && acc / 100 > 24) {
        degraded = true;
        dpr = Math.max(0.6, dpr * 0.7);
        resize();
      }
    }
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    running = false;
    gsap.ticker.remove(frame);
    canvas.remove();
  });

  pick();
}
