# @gromlab/biome-jsdoc

Профиль Biome сверяет написанный JSDoc с сигнатурами TypeScript и TSX. Номер в замечании, например
`[JSDOC-1.6.3]`, соответствует пункту [стандарта](https://github.com/gromlab-ru/js-reference/blob/main/skills/jsdoc-standarts/SKILL.md).
Скилл не нужен для запуска линтера.

## Подключение

```sh
npm install --save-dev @gromlab/biome-jsdoc
```

Добавь профиль в `biome.json`:

```json
{
  "extends": ["@gromlab/biome-jsdoc"]
}
```

Нужен отдельный совместимый CLI Biome. В плейграунде используется сборка
[`426c33d`](https://github.com/biomejs/biome/commit/426c33de575da7ce7f4588727b9367125dfa6827);
у стабильной 2.6.8 нет необходимого метода `leadingTrivia()`.

```sh
npm install --save-dev 'https://pkg.pr.new/biomejs/biome/@biomejs/biome@426c33de575da7ce7f4588727b9367125dfa6827'
```

Пакет подключает плагин относительно своего конфига и не меняет форматтер проекта. Не копируй `jsdoc.js`
и не устанавливай `@biomejs/runtime`: этот API предоставляет сам Biome. Локально, в редакторе и в CI используй
одну сборку CLI. Для npm-обёртки не задавай `BIOME_BINARY` с путём к ней самой.
