# linecodesx portfolio

Персональное портфолио Full-Stack разработчика Хачатура. Сайт рассказывает о навыках и опыте, показывает проекты в адаптивных галереях.

Production: [linecodesx.vercel.app](https://linecodesx.vercel.app)

## Возможности

- адаптивный интерфейс для телефонов, планшетов и desktop;
- доступное мобильное меню и навигация по секциям;
- CTA для быстрого перехода к проектам;
- карточки проектов со стеком, ссылками и scroll-snap галереями;
- синхронизированная пагинация изображений;
- модальная галерея с клавиатурным управлением и focus trap;
- поддержка `prefers-reduced-motion`;
- плавная прокрутка Locomotive Scroll с нативными вложенными галереями;
- SEO metadata, JSON-LD и sitemap;
- визуальные и адаптивные тесты Playwright.

## Стек

- Bun 1.4.4;
- Astro 7;
- React 19;
- TypeScript;
- Tailwind CSS 4;
- GSAP;
- Locomotive Scroll;
- Playwright;
- Context7 CLI (`ctx7`).

## Требования

- [Bun](https://bun.sh) 1.4.4 или новее;
- Chromium для запуска Playwright-тестов.

## Установка

```bash
bun install --frozen-lockfile
bunx --bun playwright install chromium
```

Версии зависимостей зафиксированы в `bun.lock`. Настройка `[run] bun = true` в `bunfig.toml` запускает CLI-инструменты и дочерние процессы через Bun.

## Локальная разработка

Dev-сервер следует запускать в background-режиме:

```bash
bun run dev
```

Управление сервером:

```bash
bun run dev:status
bun run dev:logs
bun run dev:stop
```

## Команды

| Команда | Назначение |
| --- | --- |
| `bun run build` | Собрать production-версию в `dist/` |
| `bun run preview` | Локально открыть production-сборку |
| `bun run test:e2e` | Запустить адаптивные и визуальные Playwright-тесты |
| `bun run test:e2e:headed` | Запустить тесты в видимом браузере |
| `bun run test:e2e:report` | Открыть HTML-отчёт Playwright |
| `bunx --bun ctx7 --version` | Проверить установленную версию Context7 CLI |

Playwright проверяет страницу в Chromium на ширинах 320, 390, 768, 1024 и 1440 пикселей. Набор покрывает отсутствие горизонтального переполнения, навигационные якоря, мобильное меню, модальную галерею и полноразмерные снимки страницы.

## Структура проекта

```text
├── public/                 # Изображения и статические файлы
├── src/
│   ├── components/         # React-компоненты интерфейса
│   ├── pages/              # Маршруты Astro
│   ├── sections/           # Секции главной страницы
│   └── styles/             # Глобальные стили и дизайн-токены
├── tests/                  # Playwright-тесты
├── astro.config.mjs
└── playwright.config.ts
```

## Документация

- [Astro](https://docs.astro.build)
- [Playwright](https://playwright.dev/docs/intro)
- [Astro с Bun](https://docs.astro.build/en/recipes/bun/)
