# Almog Dadush — концепт сайта

Одностраничный концепт для мастера по выпрямлению волос (Петах-Тиква), на иврите (RTL).

- Сайт: https://almog.kikkey.com (резерв: https://almog-cvs.pages.dev)
- Стек: Astro (статическая сборка), GSAP + ScrollTrigger + SplitText, Lenis, OGL (WebGL-шёлк только в первом экране и финальном CTA).
- Страница закрыта от индексации (`noindex` в `src/layouts/Base.astro`, `public/robots.txt`, `public/_headers`), потому что это концепт.

## Команды

```bash
npm install
npm run dev       # локально, http://localhost:4321
npm run build     # сборка в dist/
npm run preview   # просмотр сборки
```

## Где что лежит

- Все тексты: `src/data/content.ts` (услуги, академия, FAQ, отзывы, контакты, WhatsApp).
- Фото: `src/assets/photos/`. Сейчас там AI-заглушки. Чтобы поставить настоящие снимки, положите файл с тем же именем, и сборка сама сделает AVIF/WebP нужных размеров:
  - `hero.jpg`: портрет в арке на первом экране (вертикальный, 3:4)
  - `pair1-before.jpg` / `pair1-after.jpg`, `pair2-before.jpg` / `pair2-after.jpg`: пары «до/после» (вертикальные, одинаковый ракурс)
  - `svc-straight.jpg`, `svc-keratin.jpg`, `svc-extensions.jpg`: карточки услуг
  - `academy-studio.jpg`, `academy-hands.jpg`: блок академии
  - `look-1.jpg` … `look-6.jpg`: лукбук и лента Instagram
- Отзывы в `content.ts` — честные заглушки, их надо заменить реальными цитатами клиенток.
- Секции: `src/components/*.astro`. Анимации: `src/scripts/modules/*.ts`, шейдер: `src/scripts/silk*.{ts,js}`.

## Деплой (Cloudflare Pages, проект `almog`)

```bash
npm run build
CLOUDFLARE_ACCOUNT_ID=<id аккаунта> npx wrangler pages deploy dist --project-name almog --branch main
```

Домен `almog.kikkey.com` подключён к проекту через проксируемый CNAME на `almog-cvs.pages.dev`.

## Заметки

- WebGL-шёлк запускается только при аппаратном GPU. Если браузер рендерит программно (SwiftShader, llvmpipe, лабораторные замеры), остаётся CSS-фон. Чтобы принудительно включить шейдер, добавьте `?silk=force` к адресу.
- `prefers-reduced-motion` уважается: без плавного скролла, без параллакса, тексты сразу видны.
