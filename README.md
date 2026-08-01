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
- SEO metadata, JSON-LD и sitemap;
- визуальные и адаптивные тесты Playwright.

## Стек

- Astro 7;
- React 19;
- TypeScript;
- Tailwind CSS 4;
- GSAP;
- Playwright;
- Context7 CLI (`ctx7`).

## Требования

- Node.js 22.12 или новее;
- npm;
- Chromium для запуска Playwright-тестов.

## Установка

```bash
npm install
npx playwright install chromium
```

## Локальная разработка

Dev-сервер следует запускать в background-режиме:

```bash
npx astro dev --background
```

Управление сервером:

```bash
npx astro dev status
npx astro dev logs
npx astro dev stop
```

## Команды

| Команда | Назначение |
| --- | --- |
| `npm run build` | Собрать production-версию в `dist/` |
| `npm run preview` | Локально открыть production-сборку |
| `npm run test:e2e` | Запустить адаптивные и визуальные Playwright-тесты |
| `npm run test:e2e:headed` | Запустить тесты в видимом браузере |
| `npm run test:e2e:report` | Открыть HTML-отчёт Playwright |
| `npx ctx7 --version` | Проверить установленную версию Context7 CLI |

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
