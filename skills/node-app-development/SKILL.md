---
name: node-app-development
description: >-
  Основной стандарт команды для разработки приложений на TypeScript
  под Node.js и Bun. Используй при создании, изменении, расширении,
  рефакторинге и архитектурном ревью приложений, включая CLI с экранным режимом
  TUI и без него, Desktop, серверы на NestJS с REST API, SSE, WebSocket, TCP или UDP,
  ботов, воркеры, планировщики и фоновые службы. Применяй для потоковой и пакетной
  обработки данных, высокопроизводительных вычислений (HPC), пулов потоков
  и интеграции Rust через Node-API и napi-rs.
  Применяй также при добавлении отдельных функций, организации
  предметной логики, типов и контрактов, работе с датами и часовыми поясами,
  выборе технологического стека, подключении баз данных, очередей, кэша,
  хранилищ, внешних API и нативных модулей. Используй независимо от размера приложения
  и наличия явного запроса на проектирование архитектуры.
  Не применяй только на основании использования Node.js или Bun
  как инструментов разработки, сборки или управления зависимостями.
---

# Разработка приложений на Node.js и Bun

Приложения вызывают операции, Contracts описывает их параметры и результаты, а Core
реализует предметную логику. Архитектура определяет границы ответственности, структура проекта —
размещение исходников, профили — выбор технологий.

## Карта скилла

### Архитектура

- [Обзор](references/architecture/overview.md) — как связаны приложения, Core и Contracts.
- [Приложение](references/architecture/application.md) — запуск, сочетание интерфейсов и вызов операций другого приложения.
- [Core](references/architecture/core.md) — предметные модули, реализация операций и владение актуальным состоянием.
- [Contracts](references/architecture/contracts.md) — публичные контракты Core, общие сообщения и граница между валидацией и предметными проверками.
- [Инфраструктура](references/architecture/infrastructure.md) — доступ к ресурсам, данные и время жизни подключений.
- [Нативные модули](references/architecture/native-modules.md) — граница между приложением, Core и нативной библиотекой.

### Организация проекта

- [Структура проекта](references/project-structure.md) — `apps/` и `packages/` в Single-package и Workspaces, точки входа и самостоятельная поставка.
- [Организация исходного кода](references/code-organization.md) — выбор владельца внутри `src/`, колокация, декомпозиция, именование и зависимости.

### Профили ядра и контрактов

- [Core на NestJS](references/profiles/core.md) — модули, провайдеры, внедрение зависимостей и жизненный цикл контекста.
- [Contracts на TypeScript и Zod](references/profiles/contracts.md) — интерфейсы операций, типы из схем и проверка данных при обмене.

### Профили сред исполнения

- [Среда Node.js](references/profiles/environment/nodejs.md) — сборка ESM, драйверы и запуск приложения.
- [Среда Bun](references/profiles/environment/bun.md) — исполнение TypeScript, драйверы и сборка бинарников.

### Профили приложений

- [CLI](references/profiles/application/cli/INDEX.md) — Bun по умолчанию, команды Gunshi, диалоги Clack, экраны OpenTUI с SolidJS и поставка под Node.js.
- [Server](references/profiles/application/server/INDEX.md) — сервер на NestJS с HTTP и без него, сочетание интерфейсов, обработка команд и жизненный цикл на Node.js и Bun.
- [Worker](references/profiles/application/worker/INDEX.md) — встроенный и самостоятельный исполнитель заданий, обработка в памяти, восстановление из SQLite, BullMQ и панель Bull Board.
- [Scheduler](references/profiles/application/scheduler/INDEX.md) — локальные расписания NestJS, общие расписания BullMQ в Redis, пропущенные запуски и административный просмотр.

### Профили обработки (Processing)

[Где выполняется обработка](references/profiles/processing/execution.md) — выбор между текущим процессом, пулом потоков, дочерним процессом и самостоятельным приложением.

- [Data Processing](references/profiles/processing/data-processing/INDEX.md) — потоки и пакеты данных, импорт, экспорт, аналитика и восстановление после сбоя.
- [High-Performance Computing (HPC)](references/profiles/processing/high-performance-computing/INDEX.md) — организация вычислений, пулы потоков, обмен данными и оценка производительности.

### Профили инфраструктуры

Профили сочетаются по потребностям конкретной операции. Например, при экспорте отчёта
база может хранить статус, очередь — передавать задание, а хранилище — содержать готовый файл.

- [Database](references/profiles/infrastructure/database.md) — PostgreSQL, SQLite, Drizzle, миграции и транзакции.
- [Logging](references/profiles/infrastructure/logging.md) — Pino, уровни журнала и защита чувствительных данных.
- [Execution Context](references/profiles/infrastructure/execution-context.md) — асинхронный контекст операции и связь между запросами, заданиями и попытками их выполнения.
- [Date & Time](references/profiles/infrastructure/date-time.md) — моменты времени, календарные даты, часовые пояса и границы периодов в Luxon.
- [Configuration](references/profiles/infrastructure/configuration.md) — проверка настроек через Zod и передача через DI.
- [Cache](references/profiles/infrastructure/cache.md) — кэш процесса и Redis, ключи, срок жизни и инвалидация.
- [Queue](references/profiles/infrastructure/queue/INDEX.md) — выбор между памятью процесса, SQLite и BullMQ с Redis для асинхронных, отложенных и фоновых задач.
- [Storage](references/profiles/infrastructure/storage.md) — локальные файлы, выбор между MinIO SDK и `Bun.S3Client`, публикация результатов в S3.
- [External API](references/profiles/infrastructure/external-api.md) — SDK, полномочия, ошибки и повторные запросы.
- [Native Modules](references/profiles/infrastructure/native-modules/INDEX.md) — интеграция Rust через Node-API и napi-rs, владение памятью, сборка и поставка для Node.js и Bun.
