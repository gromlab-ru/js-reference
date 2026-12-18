# JS Reference

Скилы для ИИ-агентов с правилами написания кода и разработки приложений. Они закрепляют единые соглашения, помогают
выбирать решения и проверять результат.

Стайлгайды языка и разметки можно использовать в разных проектах. Для клиентских React SPA выбирай
`react-development`, для Next.js App Router и SSR — `nextjs-reference`. Прежний `react-reference`
с демонстрационным приложением доступен отдельно.

## Скилы

| Скил | Назначение |
| --- | --- |
| [ts-styleguide](#ts-styleguide) | Написание и ревью TypeScript |
| [jsdoc-styleguide](#jsdoc-styleguide) | Написание и проверка JSDoc в TypeScript |
| [tsx-styleguide](#tsx-styleguide) | Написание и ревью React-компонентов в TSX |
| [postcss-styleguide](#postcss-styleguide) | Написание и ревью CSS и CSS Modules |
| [html-styleguide](#html-styleguide) | Написание и ревью HTML |
| [react-development](#react-development) | Разработка и ревью клиентских React SPA на TypeScript по правилам команды |
| [react-reference](#react-reference) | Разработка клиентских React SPA на TypeScript и демонстрационное приложение |
| [nextjs-reference](#nextjs-reference) | Разработка Next.js App Router с SSR |
| [skill-authoring](#skill-authoring) | Создание, изменение и ревью скиллов |

В зависимостях перечислены другие скилы. Команды установки включают сам скил и все его зависимости.

## ts-styleguide

[Стандарт TypeScript](skills/ts-styleguide/SKILL.md) для `.ts`, `.mts` и `.cts`: типы, сигнатуры, исполняемый код,
проверки значений и публичные точки входа. На правила можно ссылаться по номеру. Линтер и форматтер не обязательны.

Для проверок значений в разделе 27 используется `ts-extras@3`. Это зависимость приложения, а не скилл.

### Зависимости

Для работы с JSDoc — `jsdoc-styleguide`.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill ts-styleguide jsdoc-styleguide
```

## jsdoc-styleguide

[Правила JSDoc](skills/jsdoc-styleguide/SKILL.md) для констант, функций, объектов, интерфейсов, перечислений,
классов и объявлений `type` в TypeScript, а также для React-компонентов и хуков.
В [карте проверок](skills/jsdoc-styleguide/reference/checks/biome.md#карта-проверок) указано, что проверяется автоматически.
[Профиль Biome](packages/biome-jsdoc/README.md) поставляется отдельным npm-пакетом `@gromlab/biome-jsdoc`.
В скилле есть [пример подключения](skills/jsdoc-styleguide/assets/biome/biome.example.json), но нет исходников плагина.
[Плейграунд](playground/jsdoc-lint/README.md) содержит примеры замечаний и тесты.

### Зависимости

Нет.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill jsdoc-styleguide
```

## Выпуск npm-пакета

Исходники `@gromlab/biome-jsdoc` находятся в `packages/biome-jsdoc/`. Транспиляции нет: сборка — это `npm pack`
из каталога пакета. [Процесс CI](.github/workflows/publish-biome.yml) сверяет состав архива, устанавливает его
в чистый проект и проверяет `extends` по имени пакета на примерах с нарушениями и без. Архив `.tgz` доступен
в артефакте `biome-jsdoc-package` только после успешных проверок.

**Первый выпуск (`0.1.0`) — вручную.** После слияния в `main` скачай артефакт успешного запуска для нужного коммита
и извлеки из него `.tgz`. Из корня репозитория опубликуй именно скачанный архив, не пересобирая его:

```sh
npm publish ./gromlab-biome-jsdoc-0.1.0.tgz --access public --ignore-scripts --registry=https://registry.npmjs.org/
```

Для этой команды можно использовать локальный `.npmrc` с правом публикации в область `@gromlab`.
Файлы `.npmrc` игнорируются Git; не добавляй токен в репозиторий или в артефакт. После первого выпуска удали или
отзови временный токен, если он больше не нужен.

**Последующие выпуски — из GitHub Actions без npm-токена.** В настройках пакета на npm добавь Trusted Publisher:
GitHub Actions, владелец `gromlab-ru`, репозиторий `js-reference`, файл `publish-biome.yml`, окружение `npm`.
В GitHub настрой окружение `npm` и ограничь создание релизных тегов доверенными участниками.

Измени `version` в `packages/biome-jsdoc/package.json` и влей изменение в `main`. Затем поставь на этот коммит тег `biome-jsdoc-v<версия>` и отправь его в GitHub
(например, `biome-jsdoc-v0.1.1`). Только push такого тега разрешает публикацию. Версия должна совпадать с тегом.
CI сверит SHA-256 и отправит проверенный `.tgz` в npm без повторной упаковки. Pull request, push в `main`, ручной
запуск workflow и тег первого выпуска публикацию не выполняют.

## tsx-styleguide

[Стандарт TSX для React](skills/tsx-styleguide/SKILL.md) определяет, как объявлять компоненты, передавать свойства,
оформлять JSX, отображать состояния и списки, работать с событиями и хуками. Применяй его вместе с обоими скиллами ниже.

### Зависимости

- `ts-styleguide` — общие правила TypeScript и проверки значений.
- `jsdoc-styleguide` — JSDoc в TypeScript и TSX.

### Установка с зависимостями

```bash
npx skills add gromlab-ru/js-reference --skill tsx-styleguide ts-styleguide jsdoc-styleguide
```

## postcss-styleguide

[Стандарт CSS с PostCSS](skills/postcss-styleguide/SKILL.md) для CSS и CSS Modules: оформление, имена классов,
селекторы, модификаторы, переменные, адаптивность и изоляция стилей.

### Зависимости

Нет.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill postcss-styleguide
```

## html-styleguide

[Стандарт HTML](skills/html-styleguide/SKILL.md) для файлов `.html` и разметки в шаблонах: оформление,
выбор элементов, атрибуты, доступность, формы и комментарии. Не применяется к JSX и TSX.

### Зависимости

Нет.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill html-styleguide
```

## react-development

[Разработка клиентских приложений на React](skills/react-development/SKILL.md) — самостоятельный скилл
для браузерных SPA. Помогает выбрать владельца изменения, связать экран с доменными операциями
и проверить поведение приложения. Примеры: [добавить экран](skills/react-development/playbooks/add-screen.md),
[обновить список после сохранения](skills/react-development/playbooks/edit-record.md),
[защитить маршрут](skills/react-development/playbooks/protect-route.md).

`react-reference` не требуется. Выбирай один из двух скиллов для работы над приложением:
их области применения пересекаются.

### Установка с зависимостями

Для кода нужны `ts-styleguide`, `tsx-styleguide`, `jsdoc-styleguide`, `postcss-styleguide` и `html-styleguide`
по типу файла. Для архитектурных границ используй `unit-architecture`, для создания TSX — `template-generation`,
для REST-клиента — `rest-api-codegen-ru`, для SVG-спрайтов — `svg-sprites-ru`.

```bash
npx skills add gromlab-ru/js-reference --skill react-development ts-styleguide jsdoc-styleguide tsx-styleguide postcss-styleguide html-styleguide
npx skills add gromlab-ru/unit-architecture --skill unit-architecture
npx skills add gromlab-ru/template-file-generator --skill template-generation
npx skills add gromlab-ru/rest-api-codegen --skill rest-api-codegen-ru
npx skills add gromlab-ru/svg-sprites --skill svg-sprites-ru
```

## react-reference

[Руководство по разработке клиентских React SPA](skills/react-reference/SKILL.md) на TypeScript описывает структуру приложения,
создание страниц и компонентов, работу с данными, состоянием, формами, маршрутизацией и стилями. Базовая
авторизация — браузерный JWT в `Authorization: Bearer` с подтверждением сессии и проверкой прав на сервере.

Содержит [демонстрационное приложение](skills/react-reference/demo-app/README.md). Пример показывает вход,
проверку сессии и защищённый маршрут, но пока не подтверждает
[изоляцию поколений сессии](skills/react-reference/DOCUMENTATION-GAPS.md#gap-013-поколения-сессии-и-поздние-ответы-в-демо).

### Зависимости

- `ts-styleguide` — TypeScript.
- `jsdoc-styleguide` — JSDoc в TypeScript и TSX.
- `tsx-styleguide` — React-компоненты.
- `postcss-styleguide` — CSS и CSS Modules.
- `html-styleguide` — HTML.
- `unit-architecture` — архитектурные границы и зависимости.
- `template-generation` — создание файлов из шаблонов.
- `rest-api-codegen-ru` — типизированные REST-клиенты.
- `svg-sprites-ru` — SVG-спрайты.

### Установка с зависимостями

```bash
npx skills add gromlab-ru/js-reference --skill react-reference ts-styleguide jsdoc-styleguide tsx-styleguide postcss-styleguide html-styleguide
npx skills add gromlab-ru/unit-architecture --skill unit-architecture
npx skills add gromlab-ru/template-file-generator --skill template-generation
npx skills add gromlab-ru/rest-api-codegen --skill rest-api-codegen-ru
npx skills add gromlab-ru/svg-sprites --skill svg-sprites-ru
```

## nextjs-reference

Референс разработки Next.js с App Router на TypeScript. Сохраняет общие подходы React-профиля к архитектуре,
компонентам и инструментам, адаптируя их к серверным компонентам, SSR, файловым маршрутам и серверным операциям.

Описывает границы сервера и клиента, получение и кеширование данных, Server Actions, Route Handlers,
гидратацию и формы. Базовая авторизация — браузерный JWT: публичное содержимое получает SSR, приватные данные
загружаются браузером после подтверждения сессии backend и изолируются по её поколениям.
Включает начальные локальные шаблоны компонентов.
Базовый профиль — Next.js 16 и React 19; Pages Router находится вне области skill.

### Зависимости

- `ts-styleguide` — серверный и клиентский TypeScript.
- `jsdoc-styleguide` — JSDoc в TypeScript и TSX.
- `tsx-styleguide` — React-компоненты в обеих средах.
- `postcss-styleguide` — CSS и CSS Modules.
- `html-styleguide` — самостоятельные HTML-файлы.
- `unit-architecture` — владельцы, фасеты и зависимости.
- `template-generation-ru` — создание файлов из локальных шаблонов.
- `rest-api-codegen-ru` — REST-клиенты и транспорт SSR.
- `svg-sprites-ru` — SVG-спрайты в режиме Next.js App Router.

`react-reference` не требуется. В `nextjs-reference` порядок работы с App Router и SSR описан в
`reference/application/`, настройки библиотек — в `reference/libraries/`, начальные шаблоны — в `assets/templates/`.
Структура демонстрационного приложения React SPA не обязательна для Next.js.

### Установка с зависимостями

```bash
npx skills add gromlab-ru/js-reference --skill nextjs-reference ts-styleguide jsdoc-styleguide tsx-styleguide postcss-styleguide html-styleguide
npx skills add gromlab-ru/unit-architecture --skill unit-architecture
npx skills add gromlab-ru/template-file-generator --skill template-generation-ru
npx skills add gromlab-ru/rest-api-codegen --skill rest-api-codegen-ru
npx skills add gromlab-ru/svg-sprites --skill svg-sprites-ru
```

## skill-authoring

[Стандарт разработки скиллов](skills/skill-authoring/SKILL.md) помогает определить ожидаемое поведение агента,
организовать материалы и проверить результат. Используй его при создании, изменении и ревью скиллов.

## Разработка репозитория

Перед любой задачей агент должен прочитать локальный [skill-authoring](skills/skill-authoring/SKILL.md)
и соблюдать [инструкции проекта](AGENTS.md).

### Проверка поставки

[Процесс CI для скиллов](.github/workflows/skills.yml) выполняет из корня репозитория следующие команды:

1. `npm ci` — устанавливает зависимости.
2. `npm run check:skills` — проверяет расположение и наличие `SKILL.md`, уникальность имён и YAML-заголовки.
   Проверка охватывает все файлы под контролем Git и новые неигнорируемые файлы, включая скрытые каталоги.
   Локальные сторонние скиллы не участвуют, пока их не добавили в Git. Принудительное добавление их точек входа
   приведёт к ошибке.
3. `npm run test:skills` — запускает тесты проверки поставки без Biome.
4. `npm run test:ts-biome` — проверяет [профиль Biome для TypeScript](playground/ts-biome/README.md) и примеры
   из `ts-styleguide`. Профиль не входит в поставку скилла.

Профиль JSDoc проверяет [отдельный процесс CI](.github/workflows/publish-biome.yml) на собранном npm-пакете
в контейнере с ограничением ресурсов. Для локальной проверки JSDoc используй только
[защищённые команды](playground/jsdoc-lint/README.md#безопасный-запуск).

Перед локальным запуском агент должен [согласовать каждую команду с пользователем](AGENTS.md#безопасность-локальных-проверок).
