# JS Reference

Скилы для ИИ-агентов с правилами написания кода и разработки приложений. Они закрепляют единые соглашения, помогают
выбирать решения и проверять результат.

Стайлгайды можно использовать в разных проектах. `react-reference` объединяет их с правилами разработки клиентских
React SPA, а `nextjs-reference` — с правилами Next.js App Router и SSR.

## Скилы

| Скил | Назначение |
| --- | --- |
| [ts-standarts](#ts-standarts) | Правила типов и исполняемого кода TypeScript, линтер и форматтер Biome |
| [ts-styleguide](#ts-styleguide) | Написание TypeScript |
| [jsdoc-styleguide](#jsdoc-styleguide) | Написание и проверка JSDoc в TypeScript |
| [tsx-styleguide](#tsx-styleguide) | Написание React-компонентов |
| [postcss-styleguide](#postcss-styleguide) | Написание CSS и CSS Modules |
| [html-styleguide](#html-styleguide) | Написание HTML |
| [react-reference](#react-reference) | Разработка клиентских React-приложений |
| [nextjs-reference](#nextjs-reference) | Разработка Next.js App Router с SSR |

В зависимостях перечислены другие скилы. Команды установки включают сам скил и все его зависимости.

## ts-standarts

Стандарт написания и ревью TypeScript в `.ts`, `.mts` и `.cts`: правила типов и исполняемого кода, выбор предикатов
из `ts-extras` и готовый профиль Biome для форматирования и линта.
В [порядке ревью](skills/ts-standarts/reference/review.md) показано, как проверить изменение на месте вызова
и обосновать замечание.
Для ручной проверки открой [плейграунд с двумя примерами](playground/ts-standarts/README.md) как отдельный проект.

### Зависимости

Для задач по JSDoc — `jsdoc-styleguide`.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill ts-standarts jsdoc-styleguide
```

## ts-styleguide

Правила оформления TypeScript: именование, функции, типы, импорты, комментарии и проверки данных. Включает готовые
функции `value-predicates` для проверки неизвестных и отсутствующих значений.

### Зависимости

Нет.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill ts-styleguide
```

## jsdoc-styleguide

Правила JSDoc для констант, функций, объектов, интерфейсов, перечислений, классов и объявлений `type` в TypeScript,
а также для React-компонентов в TSX.
В [карте проверок](skills/jsdoc-styleguide/SKILL.md#что-проверяет-biome-и-что-проверять-на-ревью) перечислены автоматические проверки.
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

Правила написания React-компонентов на TypeScript: свойства, подготовка данных, условное отображение, хуки,
декомпозиция JSX и комментарии.

### Зависимости

- `ts-styleguide` — общие правила TypeScript и проверки значений.

### Установка с зависимостями

```bash
npx skills add gromlab-ru/js-reference --skill tsx-styleguide ts-styleguide
```

## postcss-styleguide

Правила написания CSS и CSS Modules с PostCSS: имена классов, вложенность, модификаторы, переменные и адаптивная вёрстка.
Подходит для разных фреймворков и библиотек компонентов.

### Зависимости

Нет.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill postcss-styleguide
```

## html-styleguide

Правила HTML-разметки: оформление элементов и атрибутов, семантика и комментарии. Применяется к HTML-файлам
и HTML-частям шаблонов.

### Зависимости

Нет.

### Установка

```bash
npx skills add gromlab-ru/js-reference --skill html-styleguide
```

## react-reference

Референс разработки клиентских React SPA на TypeScript. Описывает структуру приложения, создание страниц и компонентов,
работу с данными, состоянием, формами, маршрутизацией и стилями. Базовая авторизация — браузерный JWT
в `Authorization: Bearer` с подтверждением сессии и проверкой прав на backend.

За правилами написания кода обращается к стайлгайдам. Включает запускаемое демонстрационное приложение. Предназначен
для браузерных SPA; Next.js, SSR и серверный код находятся вне его области.

### Зависимости

- `ts-styleguide` — TypeScript.
- `tsx-styleguide` — React-компоненты.
- `postcss-styleguide` — CSS и CSS Modules.
- `html-styleguide` — HTML.
- `unit-architecture` — архитектурные границы и зависимости.
- `template-generation` — создание файлов из шаблонов.
- `rest-api-codegen-ru` — типизированные REST-клиенты.
- `svg-sprites-ru` — SVG-спрайты.

### Установка с зависимостями

```bash
npx skills add gromlab-ru/js-reference --skill react-reference ts-styleguide tsx-styleguide postcss-styleguide html-styleguide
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
- `tsx-styleguide` — React-компоненты в обеих средах.
- `postcss-styleguide` — CSS и CSS Modules.
- `html-styleguide` — самостоятельные HTML-файлы.
- `unit-architecture` — владельцы, фасеты и зависимости.
- `template-generation-ru` — создание файлов из локальных шаблонов.
- `rest-api-codegen-ru` — REST-клиенты и транспорт SSR.
- `svg-sprites-ru` — SVG-спрайты в режиме Next.js App Router.

`react-reference` не требуется: процесс Next.js описан внутри самостоятельного skill.

### Установка с зависимостями

```bash
npx skills add gromlab-ru/js-reference --skill nextjs-reference ts-styleguide tsx-styleguide postcss-styleguide html-styleguide
npx skills add gromlab-ru/unit-architecture --skill unit-architecture
npx skills add gromlab-ru/template-file-generator --skill template-generation-ru
npx skills add gromlab-ru/rest-api-codegen --skill rest-api-codegen-ru
npx skills add gromlab-ru/svg-sprites --skill svg-sprites-ru
```
