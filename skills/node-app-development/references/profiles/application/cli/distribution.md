# CLI — среда разработки и поставка

**Для нового CLI по умолчанию выбираем [Bun](../../environment/bun.md).** Он исполняет
TypeScript при разработке и позволяет выпустить самостоятельный бинарник. В монорепозитории
это выбор среды конкретного приложения, а не повод сменить менеджер пакетов.

[Node.js](../../environment/nodejs.md) выбираем, когда его требует окружение пользователя,
существующий проект или зависимость. Минимальная версия для разработки и запуска CLI —
**Node.js 26.4.0** (`engines.node: ">=26.4.0"`). Это единый минимум для профиля CLI
с учётом [требований OpenTUI](https://opentui.com/docs/getting-started/runtime-support).

## Обычные команды и диалоги

Команды Gunshi с текстовым выводом, JSON и диалогами Clack не требуют OpenTUI, SolidJS
или флагов FFI.

- **Бинарник Bun.** Базовый вариант для распространения без установки среды исполнения.
  Для обычного CLI достаточно `bun build --compile` с точкой входа `apps/cli/src/main.ts`.
- **npm-пакет для Node.js.** Поле `bin` связывает имя команды с собранной ESM-точкой входа,
  например `dist/cli.js` с первой строкой `#!/usr/bin/env node`. В поставку входят и файлы
  лениво загружаемых команд.

## Что меняет экранный режим

Для [TUI](tui.md) используем [преобразование TSX для OpenTUI и SolidJS](https://opentui.com/docs/bindings/solid).
В TypeScript это `jsx: "preserve"` и `jsxImportSource: "@opentui/solid"`. Само преобразование
выполняет инструмент запуска или сборки, а не `tsc --noEmit`.

| Среда | Что требуется для экранов |
| --- | --- |
| Bun | Bun 1.3.14+ (на Windows arm64 — 1.4.0+). Для запуска исходников — `@opentui/solid/preload` в `bunfig.toml`, для сборки — `Bun.build` с `@opentui/solid/bun-plugin` |
| Node.js | ESM и поддержка `node:ffi` в целевой среде. Для TSX — `babel-preset-solid` с `generate: "universal"` и `moduleName: "@opentui/solid"` вместе с `@babel/preset-typescript` |

Пример запуска экранной команды на Node.js с внешней зависимостью `solid-js`:
условие `--conditions=browser` выбирает клиентскую реализацию SolidJS.

```sh
node --conditions=browser --experimental-ffi dist/cli.js dashboard
```

Эти параметры относятся к запуску Node.js, а не к опциям Gunshi. Обычный `bin`
с `#!/usr/bin/env node` их не добавляет. Если целевая среда не позволяет обеспечить
такой запуск, для задач без обязательного экрана оставляем команды и диалоги Clack.
Когда экран необходим, предпочтительна поставка бинарника Bun.

В обеих средах для OpenTUI нужен [нативный пакет целевой платформы](https://opentui.com/docs/ship/deploy).
Ленивая загрузка экрана сокращает работу при запуске обычной команды, но не исключает
движок из поставки.
