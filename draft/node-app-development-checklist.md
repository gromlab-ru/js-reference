# Чек-лист профилей `node-app-development`

## Архитектура приложений

[Архитектура](../skills/node-app-development/references/architecture/overview.md) описывает
приложения, [Core](../skills/node-app-development/references/architecture/core.md)
и [Contracts](../skills/node-app-development/references/architecture/contracts.md).
[Структура проекта](../skills/node-app-development/references/project-structure.md) едина для
Single-package и Workspaces: `apps/<имя>/src/`, `packages/core/src/` и `packages/contracts/src/`.
Standalone — способ поставки.

## Профиль ядра

- [Профиль Core](../skills/node-app-development/references/profiles/core.md) — единая реализация
  на NestJS. Это не профиль приложения. Технологии интерфейса выбираем независимо.

## Профиль контрактов

- [Contracts](../skills/node-app-development/references/profiles/contracts.md) — публичные
  контракты ядра и общие форматы обмена, типы TypeScript и схемы Zod.

## Среды разработки

- [x] [Node.js](../skills/node-app-development/references/profiles/environment/nodejs.md)
- [x] [Bun](../skills/node-app-development/references/profiles/environment/bun.md)

**Монорепозиторий вынесен в отдельный скилл [monorepo-standard](../skills/monorepo-standard/SKILL.md).**
Третьего профиля среды в `node-app-development` не будет. Структура корня репозитория, настройка
pnpm Workspaces, Turborepo и окружений запуска описаны в стандарте монорепозитория.
Менеджер пакетов определяет корень монорепозитория, среду исполнения — конкретное приложение.

## Профили инфраструктуры

[Архитектура инфраструктуры](../skills/node-app-development/references/architecture/infrastructure.md)
описывает границы ответственности. Профиль инфраструктуры описывает реализацию общей возможности:
стек, подключение, использование и освобождение ресурсов. Например, CLI и сервер могут использовать
один профиль БД, хотя у первого соединение нужно на время команды, а у второго — на время работы сервера.

Рядом со ссылками сохранены заметки для дальнейшего уточнения.

- [x] [Database](../skills/node-app-development/references/profiles/infrastructure/database.md) — достаточно ли описания миграций и транзакций? Нужны ли отдельные примеры пакетной записи для каждого диалекта?
- [x] [Logging](../skills/node-app-development/references/profiles/infrastructure/logging.md) — достаточно ли прямого подключения Pino или нужен общий адаптер к логгеру NestJS?
- [x] [Execution Context](../skills/node-app-development/references/profiles/infrastructure/execution-context.md) — используем `AsyncLocalStorage` напрямую. Каждая попытка обработки задания получает свой `operationId`, а `jobId` связывает попытки.
- [x] [Date & Time](../skills/node-app-development/references/profiles/infrastructure/date-time.md) — Luxon для календарных вычислений и часовых поясов.
- [x] [Configuration](../skills/node-app-development/references/profiles/infrastructure/configuration.md) — где достаточно схемы Zod и провайдера значений, а где нужен `@nestjs/config`?
- [x] [Cache](../skills/node-app-development/references/profiles/infrastructure/cache.md) — согласовать `lru-cache` и клиент Redis для Node.js и Bun.
- [x] [Queue](../skills/node-app-development/references/profiles/infrastructure/queue/INDEX.md) — три типа: In-Memory, Embedded Persistent и External. Разобрать выбор стека для очередей данных, асинхронных и отложенных задач без руководств по API библиотек.
- [x] [Storage](../skills/node-app-development/references/profiles/infrastructure/storage.md) — для S3 в Node.js и общего адаптера обеих сред выбран `minio`, для Bun — встроенный `Bun.S3Client` с явным адресом хранилища.
- [x] [External API](../skills/node-app-development/references/profiles/infrastructure/external-api.md) — согласовать границу между адаптером Core и готовым SDK, не дублируя скилл `rest-api-codegen-ru`.
- [ ] [Native Modules](../skills/node-app-development/references/profiles/infrastructure/native-modules/INDEX.md) — Rust, Node-API, napi-rs, владение памятью, сборка и поставка. На согласование.

## Профили обработки (Processing)

[Место выполнения обработки](../skills/node-app-development/references/profiles/processing/execution.md) выбираем независимо от профиля: текущий процесс, пул потоков, дочерний процесс или самостоятельное приложение.

- [ ] [Data Processing](../skills/node-app-development/references/profiles/processing/data-processing/INDEX.md) — потоки и пакеты данных, форматы, аналитика и восстановление. На согласование.
- [ ] [High-Performance Computing (HPC)](../skills/node-app-development/references/profiles/processing/high-performance-computing/INDEX.md) — вычислительные потоки, пулы, память и производительность. На согласование.

## Комбинируемые профили приложений

- [ ] [CLI — консольное приложение](../skills/node-app-development/references/profiles/application/cli/INDEX.md), включая [экранный режим TUI](../skills/node-app-development/references/profiles/application/cli/tui.md) — на согласование
- [x] [Server](../skills/node-app-development/references/profiles/application/server/INDEX.md) — серверное приложение на NestJS с HTTP и без него
- [x] [Worker — обработчик фоновых заданий](../skills/node-app-development/references/profiles/application/worker/INDEX.md)
- [x] [Scheduler — планировщик задач](../skills/node-app-development/references/profiles/application/scheduler/INDEX.md)
- [ ] Daemon — автономная служба
- [ ] Bot — бот для мессенджера
- [ ] Desktop — настольное приложение, разбираем последним после доработки смежных скиллов

## Заметки для продолжения работы

- [x] [ts-styleguide](../skills/ts-styleguide/SKILL.md) и [jsdoc-styleguide](../skills/jsdoc-styleguide/SKILL.md) актуализированы с учётом использования NestJS в приложениях и Core.

Отметку ставим после согласования. Сейчас обсуждаем Processing и Native Modules, затем вернёмся к Daemon.
Рабочий список не входит в поставку скилла.

Сейчас пишем только предметную часть по [skill-authoring](../docs/skill-authoring/README.md).
Каждый профиль приложения начинаем с таблицы стека: задача, конкретная библиотека по умолчанию
и её назначение. Для дополнительных пакетов указываем, когда они нужны.
Сразу после стека — таблица предпочтительной инфраструктуры для этого профиля. В ней объясняем,
зачем приложению конкретный ресурс, а для деталей реализации ссылаемся на общий профиль инфраструктуры.
Отделяем то, без чего приложение не работает, от ресурсов для отдельных задач: хранилищ,
БД, кэшей, очередей и внешних API. Указываем, кому принадлежат данные и как долго нужны ресурсы.
Затем описываем, как выбранные решения работают вместе, неочевидные особенности и условия выбора.
Не пересказываем документацию npm, TypeScript и библиотек. Без правил, плейбуков и проверок для ревью.
Пользователь просил не запускать автоматические проверки. Старые черновики не считаются утверждённым стеком.

**Граница профилей.** Среда описывает, чем собираем, запускаем и тестируем проект. В ней нет
версий Node.js и привязки к фреймворку. Профиль приложения описывает, как устроена работа, какие
библиотеки отвечают за неё, как связаны компоненты и чей жизненный цикл они разделяют.
Профили обработки описывают задачу внутри приложения: CLI + Data Processing, Server + HPC.
Native Modules — общая возможность, а не обязательная часть HPC. БД, REST-клиент
и логирование — тоже общие возможности, а не самостоятельные типы приложений.

### Что уже выбрали

- TypeScript Strict, ESM, импорты без расширений, Biome, JSDoc. Для оформления кода —
  `ts-styleguide` и `jsdoc-styleguide`. Конкретные сборщики, тестовые раннеры, драйверы и загрузка
  `.env` уже описаны в профилях Node.js и Bun. Их не дублируем в профилях приложений.
- Файлы NestJS создаём через Nest CLI либо вручную, без дополнительного генератора шаблонов.
  Схемы и миграции PostgreSQL и SQLite зависят от диалекта.
- [Приложение](../skills/node-app-development/references/architecture/application.md) определяет,
  какие интерфейсы предоставляет и потребляет. Транспорт не выделяем в слой архитектуры.
  Для обычного запроса между приложениями предпочитаем REST по OpenAPI. Для потребителя —
  готовый SDK или `@gromlab/rest-api-codegen` (скилл `rest-api-codegen-ru`). Раздел REST API
  в Server относится к поставщику HTTP-интерфейса, а не к каждому клиенту.
- Для нового CLI по умолчанию выбираем Bun. Если требуется Node.js, [сборку и запуск](../skills/node-app-development/references/profiles/application/cli/distribution.md)
  подбираем под целевую среду. Gunshi — обязательная основа CLI. Для экранного режима TUI
  используем OpenTUI с SolidJS. Таблицы, спиннеры и индикаторы прогресса сами по себе не требуют TUI.

### Server — что согласовали

- Один профиль на NestJS для серверов с HTTP и без него. REST API, WebSocket, SSE, TCP и UDP —
  интерфейсы одного приложения. Отдельных профилей Network Server и Real-time пока нет.
- Node.js и Bun равноправны. Для HTTP на Node.js — `NodeAdapter` из `@nestjs/platform-node`,
  без Fastify. На Bun предпочтительны адаптеры сообщества для `Bun.serve()`.
- Если в Bun есть проблемы с конкретным адаптером, варианты — доработать форк или использовать
  совместимый Node.js API в Bun. Это выбор реализации интерфейса, а не автоматическое переключение
  при сбое и не смена среды исполнения.
- Асинхронный контекст — общий профиль инфраструктуры. В Server остаётся выбор момента,
  когда начинается обработка запроса или сообщения.

### Server — исходные вопросы для обсуждения (архив)

| Тема | Что обсуждали |
| --- | --- |
| Состав приложения | Как разместить корневой модуль, обработчики интерфейсов и общие провайдеры? Что входит в базовую инфраструктуру сервера, а что зависит от подключённых операций? |
| Общий стек | Как подключить Pino к NestJS: адаптер `LoggerService` или `nestjs-pino`? Когда достаточно провайдера настроек с Zod, а когда нужен `@nestjs/config`? |
| Запуск и остановка | Как объединить несколько интерфейсов в одном контексте NestJS, запустить их с HTTP и без него, обработать частичный сбой старта, завершить активные операции и закрыть ресурсы? |
| Входящие операции | Где начинаются контекст и валидация, как устанавливаем инициатора, ограничиваем нагрузку и обрабатываем ошибки в NestJS и собственных обработчиках? |
| Диагностика | Как различаем работоспособность процесса и готовность принимать нагрузку без обязательного HTTP? Когда нужны `@nestjs/terminus`, метрики Prometheus и трассировка OpenTelemetry? |
| HTTP и REST API | Выбрать HTTP-адаптер Bun. Кандидаты: Code First через `@nestjs/swagger`, `nestjs-zod`, `cleanupOpenApiDoc`, Scalar. Обсудить ответы и ошибки RFC 9457, Guards, OIDC и `jose`. Учитывать метаданные декораторов в сборке и тестах: `tsc --noEmit` их не выпускает. |
| WebSocket и SSE | Для WebSocket обсудить `ws` и шлюзы NestJS на Node.js, нативный адаптер на Bun. Для одностороннего потока — SSE. Уточнить время жизни соединений, подписки, актуальный снимок и восстановление после разрыва. |
| TCP и UDP | Игровые серверы и телеметрия: сетевые API Node.js и Bun, TLS, сессии, выделение кадров из TCP-потока, бинарные кодеки, backpressure. Встроенный `Transport.TCP` NestJS с `JsonSocket` не равен произвольному игровому протоколу. |

### Что обсуждали по профилям приложений

Предложения по ещё не описанным профилям не считаются утверждённым стеком.

| Профиль | С чего продолжить |
| --- | --- |
| CLI | Согласовать границы Command, Handler, View, Prompt и Formatter. Для экранного режима пока описана базовая модель Screen: размещение, навигация и границы сеанса. |
| Worker | Согласовали NestJS для самостоятельного исполнителя и использование ресурсов приложения для встроенного. Worker выполняет отдельные задания, Daemon поддерживает непрерывную работу службы. Для SQLite описаны резервирование и восстановление, для BullMQ — администрирование через Bull Board. |
| Scheduler | Статические и динамические локальные расписания на NestJS, общие — BullMQ Job Schedulers в Redis. Для просмотра — Schedulers в Bull Board в режиме чтения. Планирование через PostgreSQL и системные планировщики не включаем. |
| Daemon | Автономная служба без обязательного API или очереди: подписки, переподключение и освобождение ресурсов. Запуск по требованию, управление службой на разных ОС, остановка после простоя и восстановление после сбоя. |
| Bot | Telegram (grammY), Discord (discord.js), webhook или long polling, события и состояние диалога. |
| Desktop | Сравнить Electron (NestJS в main, preload, IPC, React) и Tauri (Rust, веб-интерфейс, возможный sidecar). Не зафиксирован единый фреймворк. |

### Наработки по производительности и хранению

Drizzle даёт явный контроль над SQL. Обсуждали множественную вставку и UPSERT, групповые
обновления через `UPDATE … FROM (VALUES …)`, `UNNEST` и загрузку через PostgreSQL `COPY`
на уровне драйвера. Транзакция и объединение записей в один запрос решают разные задачи.

Для игрового сервера состояние мира живёт в памяти независимо от ORM. Частые изменения
координат можно объединять по ID и записывать пакетами по последней ревизии. Для торговли
и передачи ценностей важны подтверждённая транзакция и защита от повторного эффекта.
Identity Map и Unit of Work обсуждались как паттерны, не как повод добавить вторую ORM.

[Корневой файл скилла](../skills/node-app-development/SKILL.md) содержит назначение и карту
материалов. Общие решения находятся в архитектуре, стек приложения зависит от сочетания профилей.
