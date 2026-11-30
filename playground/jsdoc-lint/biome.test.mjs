import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, relative, sep } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const skill = fileURLToPath(new URL('../../skills/jsdoc-standarts/', import.meta.url))
const examples = fileURLToPath(new URL('./examples/', import.meta.url))
const cli = process.env.JSDOC_TEST_CLI
if (!cli || process.env.BIOME_BINARY) {
  throw new Error('Прямой запуск отключён. Используй защищённую команду из README плейграунда JSDoc.')
}

const consumerConfig = JSON.parse(readFileSync(join(skill, 'assets/biome/biome.example.json'), 'utf8'))
const playgroundConfig = new URL('./biome.json', import.meta.url)
const [profilePath] = JSON.parse(readFileSync(playgroundConfig, 'utf8')).extends
const localProfile = fileURLToPath(new URL(profilePath, playgroundConfig))

// В CI проверяем установленный .tgz по имени. Локально пересчитываем путь из конфига плейграунда для временного проекта.
function lint(t, files, { standalone = false, check = false } = {}) {
  const consumer = process.env.JSDOC_TEST_PROJECT
  const root = mkdtempSync(join(consumer || tmpdir(), 'jsdoc consumer '))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const config = consumer ? consumerConfig : { extends: [`./${relative(root, localProfile).split(sep).join('/')}`] }
  writeFileSync(join(root, 'biome.json'), JSON.stringify(standalone ? config : {
    ...config, linter: { rules: { preset: 'none' } }
  }))
  for (const [file, text] of Object.entries(files)) writeFileSync(join(root, file), text)
  const args = check ? ['check', '--formatter-enabled=false', '--assist-enabled=false'] : ['lint']
  const run = spawnSync(cli, [...args, '--reporter=json', '--max-diagnostics=50', ...Object.keys(files)], {
    cwd: root, encoding: 'utf8', timeout: 10_000, killSignal: 'SIGKILL'
  })
  assert.ifError(run.error)
  assert.ok(run.stdout.trim(), run.stderr)
  const { diagnostics, summary } = JSON.parse(run.stdout)
  assert.equal(run.status, summary.errors ? 1 : 0, run.stderr)
  assert.equal(summary.diagnosticsNotPrinted, 0)
  return diagnostics.map(d => ({ file: basename(d.location.path), line: d.location.start.line, severity: d.severity,
    rule: d.category === 'plugin' ? d.message.match(/^\[JSDOC-([\d.]+)\]/)?.[1] ?? d.message : d.category }))
}

test('примеры: только отмеченные нарушения, на нужной строке и с номером из скилла', t => {
  const files = Object.fromEntries(readdirSync(examples).filter(f => /\.tsx?$/.test(f))
    .map(f => [f, readFileSync(join(examples, f), 'utf8')]))
  const expected = []
  for (const [file, text] of Object.entries(files)) {
    text.split('\n').forEach((line, i) => {
      const marker = /^\s*\/\/ Ожидается: ([\d.]+)$/.exec(line)
      if (marker) expected.push({ file, line: i + 2, severity: marker[1] === '4.1' ? 'warning' : 'error', rule: marker[1] })
    })
  }
  const key = d => `${d.file}:${d.line}:${d.severity}:${d.rule}`
  assert.ok(expected.length > 0)
  assert.deepEqual(lint(t, files).map(key).sort(), expected.map(key).sort())
})

test('все примеры TypeScript из действующего SKILL.md проходят в отдельном проекте', t => {
  const md = readFileSync(join(skill, 'SKILL.md'), 'utf8')
  const files = Object.fromEntries([...md.matchAll(/^```(tsx?)\n([\s\S]*?)^```/gm)]
    .map(([, ext, code], i) => [`skill-${i}.${ext}`, code]))
  assert.ok(Object.keys(files).length > 0)
  assert.deepEqual(lint(t, files), [])
})

test('профиль как основной конфиг: проверяется TS, но не JS; встроенная проверка звёздочек сохранена', t => {
  const diagnostics = lint(t, { 'field.cts': '/** Лимит. **/\nexport const LIMIT = 7\n',
    'helper.js': '/** Считает дни. */\nexport function days(n) { return n }\n' }, { standalone: true, check: true })
  assert.ok(diagnostics.some(d => d.rule === 'lint/correctness/useSingleJsDocAsterisk'))
  assert.ok(!diagnostics.some(d => /^[\d.]+$/.test(d.rule)))
})

test('учитывает только соответствующий соседний тип и не скрывает остальные параметры', t => {
  const props = ['interface Props {', '  /** Название на этикетке. */', '  name: string', '  rank: number', '}'].join('\n')
  const documentedProps = props.replace('  rank: number', '  /** Номер стойки. */\n  rank: number')
  const badge = '/** Показывает этикетку. */\nexport const Badge = ({ name, rank }: Props) => <i>{name}{rank}</i>'
  const docs = '/**\n * Показывает этикетку.\n *\n * `rank`: номер стойки.\n */'
  const documentedBadge = badge.replace('/** Показывает этикетку. */', docs)
  const diagnostics = lint(t, {
    'partial.tsx': `${props}\n${badge}`,
    'field-only.tsx': `${props}\n${documentedBadge}`,
    'ok.tsx': `${documentedProps}\n${badge}`,
    'unrelated.tsx': `${documentedProps}\ntype Other = number\n${documentedBadge}`,
    'imported.tsx': `import type { Props } from './props'\n${badge}`,
    'next.mts': '/** Номер заказа. */\ntype Id = number\n/** Возвращает ключ. */\nexport function key(id: Id, prefix: string) { return prefix + id }'
  })
  assert.deepEqual(diagnostics.map(d => [d.file, d.rule]).sort(), [
    ['partial.tsx', '1.4'], ['partial.tsx', '3.1.1'], ['field-only.tsx', '3.1.1'],
    ['unrelated.tsx', '1.4'], ['imported.tsx', '1.4'], ['next.mts', '1.4']
  ].sort())
})

test('одинаково проверяет методы, тип функции, перегрузку и видимую функцию в обёртке React', t => {
  const doc = '/**\n * Обрабатывает заявку.\n *\n * `old`: номер заявки.\n */'
  const diagnostics = lint(t, {
    'interface.ts': `interface Desk {\n${doc}\nsend(id: number): void\n}`,
    'class.ts': `class Desk {\n${doc}\nset current(id: number) {}\n}`,
    'object.ts': `export const desk = {\n${doc}\nsend(id: number) {}\n}`,
    'callback.ts': `${doc}\ntype Send = (id: number) => void`,
    'overload.ts': `${doc}\nfunction send(id: number): void\nfunction send(id: number) {}`,
    'wrapped.tsx': `${doc}\nexport const Badge = React.memo(({ id }: Props) => <i>{id}</i>)`
  })
  assert.deepEqual(diagnostics.map(d => [d.file, d.rule]).sort(),
    ['interface.ts', 'class.ts', 'object.ts', 'callback.ts', 'overload.ts', 'wrapped.tsx'].map(f => [f, '1.4']).sort())
})

test('литералы сверяются без требования порядка; для открытого типа можно описать смысловые варианты', t => {
  const description = (type, points) => ['interface Batch {', '/**', ' * Ограничение отправки.', ' *',
    ...points.map(p => ` * - ${p} — условия отправки.`), ' */', `limit: ${type}`, '}'].join('\n')
  const diagnostics = lint(t, {
    'reordered.ts': description("'local' | 'remote'", ['`remote`', '`local`']),
    'number.ts': description('-1 | 0x10', ['`16`', '`-1`']),
    'numeric-cases.ts': description('number', ['Ноль', 'Положительное число']),
    'flag.ts': description('boolean', ['`true`', '`true`']),
    'literal.ts': description('false | true', ['`false`', '`false`']),
    'alias.ts': '/** Вместимость машины. */\nexport const capacity: ImportedLimit = getLimit()'
  })
  assert.deepEqual(diagnostics.map(d => [d.file, d.rule]).sort(), [['flag.ts', '3.3'], ['literal.ts', '3.3']])
})

test('не читает заголовки внутри примеров и тегов, не требует абзац для this или пропущенной позиции массива', t => {
  const code = [
    '/**', ' * Выбирает заявку.', ' *', ' * ```ts', ' * `old`: пример, не параметр.', ' * ```', ' *',
    ' * `arg1[1]`: `id` — заявка.', ' *', ' * `extra`: дополнительные номера.', ' * @see queue',
    ' * `other`: строка после тега.', ' * @example', ' * ```text', ' * @param old - Текст примера.', ' * ```', ' */',
    'export function pick(this: void, [, id]: [string, string], ...extra: number[]) { return id + extra.length }'
  ].join('\r\n')
  assert.deepEqual(lint(t, { 'params.ts': code }), [])
})
