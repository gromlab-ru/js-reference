---
name: node-app-development
description: >-
  Проектирование приложений на TypeScript для Node.js и Bun. Используй, когда нужно
  отделить предметную логику Core на NestJS от CLI, REST API, сетевого сервера или
  других интерфейсов, определить владельца состояния, границы процессов, способ связи
  и место нативных вычислений на Rust.
---

# Разработка приложений на Node.js и Bun

Приложение связывает интерфейсы с прикладными операциями Core. Один процесс может
обслуживать несколько интерфейсов, а одно приложение — выполнять часть операций локально
и обращаться за другими к сервису.

## Карта скилла

### Архитектура

- [Обзор](references/architecture/overview.md) — границы ответственности и сочетание профилей в одном приложении.
- [Приложение](references/architecture/application.md) — точки входа, обработчики и контракт операций.
- [Core](references/architecture/core.md) — предметные модули NestJS, общая реализация и владение состоянием.
- [Транспорт](references/architecture/transport.md) — прямой вызов, REST и каналы для потоков данных.
- [Модели развёртывания](references/architecture/deployment-models.md) — Embedded, Local и Remote, размещение REST API и организация исходников.
- [Нативные модули](references/architecture/native-modules.md) — когда и как передать вычисления из TypeScript в Rust.

### Среды разработки

- [Node.js](references/profiles/environment/nodejs.md) — сборка ESM, драйверы и запуск приложения.
- [Bun](references/profiles/environment/bun.md) — исполнение TypeScript, драйверы и сборка бинарников.
