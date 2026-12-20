---
name: node-app-development
description: >-
  Проектирование приложений на TypeScript для Node.js и Bun. Помогает разделить клиент
  и прикладное ядро, выбрать встроенный бэкенд, обычный сервис или демон на NestJS,
  способ связи между процессами, место нативных вычислений и среду разработки.
---

# Разработка приложений на Node.js и Bun

Архитектура описывает, кто принимает решения и где выполняется код. Профиль среды описывает
сборку и запуск процесса, а профиль приложения — его собственный стек и инфраструктуру.

## Карта скилла

### Архитектура

- [Обзор](references/architecture/overview.md) — границы ответственности и связь с профилями.
- [Приложение](references/architecture/application.md) — состояние интерфейса и контракт прикладных операций.
- [Транспорт](references/architecture/transport.md) — прямой вызов, REST и дополнительные каналы для потоков данных.
- [Бэкенд](references/architecture/backend.md) — предметные модули NestJS, бизнес-правила и владение данными.
- [Нативные модули](references/architecture/native-modules.md) — когда и как передать вычисления из TypeScript в Rust.
- [Модели развёртывания](references/architecture/deployment-models.md) — Embedded, Local и Remote, самостоятельная поставка и монорепозиторий.

### Среды разработки

- [Node.js](references/profiles/environment/nodejs.md) — сборка ESM, драйверы и запуск приложения.
- [Bun](references/profiles/environment/bun.md) — исполнение TypeScript, драйверы и сборка бинарников.

### Профили приложений

- [Бэкенд](references/profiles/application/backend.md) — стек, инфраструктура, обычный запуск API и демон по требованию, жизненный цикл заданий.

[Прежний черновик CLI](references/profiles/application/cli.md) предполагает NestJS в каждой
утилите. Это решение устарело. Стек CLI предстоит определить отдельно от стека бэкенда.
