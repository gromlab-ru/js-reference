import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, relative, sep } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const skill = fileURLToPath(new URL('../../skills/jsdoc-styleguide/', import.meta.url))
const examples = fileURLToPath(new URL('./examples/', import.meta.url))
const cli = process.env.JSDOC_TEST_CLI
if (!cli || process.env.BIOME_BINARY) throw new Error('Используй защищённую команду из README плейграунда JSDoc.')
const consumerConfig = JSON.parse(readFileSync(join(skill, 'assets/biome/biome.example.json'), 'utf8'))
const playgroundConfig = new URL('./biome.json', import.meta.url)
const [profilePath] = JSON.parse(readFileSync(playgroundConfig, 'utf8')).extends
const localProfile = fileURLToPath(new URL(profilePath, playgroundConfig))

// В CI используется только установленный .tgz, локально — профиль плейграунда. Исходные примеры не изменяем.
function project(t, standalone = false) {
  const consumer = process.env.JSDOC_TEST_PROJECT
  const root = mkdtempSync(join(consumer || tmpdir(), 'jsdoc consumer '))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const config = consumer ? consumerConfig : { extends: [`./${relative(root, localProfile).split(sep).join('/')}`] }
  writeFileSync(join(root, 'biome.json'), JSON.stringify(standalone ? config : { ...config, linter: { rules: { preset: 'none' } } }))
  return root
}

function run(root, args, input) {
  const result = spawnSync(cli, args, { input, cwd: root, encoding: 'utf8', timeout: 10_000, killSignal: 'SIGKILL' })
  assert.ifError(result.error)
  assert.ok(result.stdout.trim(), result.stderr)
  return result
}

function lint(root, files) {
  for (const [file, text] of Object.entries(files)) writeFileSync(join(root, file), text)
  const result = run(root, ['lint', '--reporter=json', '--max-diagnostics=100', ...Object.keys(files)])
  const { diagnostics, summary } = JSON.parse(result.stdout)
  assert.equal(result.status, summary.errors ? 1 : 0, result.stderr)
  assert.equal(summary.diagnosticsNotPrinted, 0)
  return diagnostics.map(d => ({ file: basename(d.location.path), line: d.location.start.line, severity: d.severity,
    rule: d.category === 'plugin' ? d.message.match(/^\[JSDOC-([\d.]+)\]/)?.[1] ?? d.message : d.category }))
}

test('примеры дают только отмеченные замечания с указанной строкой и уровнем', t => {
  const files = Object.fromEntries(readdirSync(examples).filter(f => /\.tsx?$/.test(f)).map(f => [f, readFileSync(join(examples, f), 'utf8')]))
  const expected = []
  for (const [file, text] of Object.entries(files)) {
    text.split('\n').forEach((line, i) => {
      const marker = /^\s*\/\/ Ожидается: ([\d.]+)( warning)?$/.exec(line)
      if (marker) expected.push({ file, line: i + 2, severity: marker[2] ? 'warning' : 'error', rule: marker[1] })
    })
  }
  assert.ok(expected.length > 0)
  const key = d => `${d.file}:${d.line}:${d.severity}:${d.rule}`
  assert.deepEqual(lint(project(t), files).map(key).sort(), expected.map(key).sort())
})

test('объявления из действующего скилла и его тематических разделов проходят линт', t => {
  const files = {}
  const refs = readdirSync(join(skill, 'reference')).filter(f => f.endsWith('.md'))
  for (const path of ['SKILL.md', ...refs.map(f => 'reference/' + f)]) {
    const md = readFileSync(join(skill, path), 'utf8')
    for (const [i, [, ext, code]] of [...md.matchAll(/^```(tsx?)\n([\s\S]*?)^```/gm)].entries()) {
      // Шапки без объявления и текстовые шаблоны сами по себе не проверяют правила сигнатуры.
      if (code.replace(/\/\*[\s\S]*?\*\//g, '').trim()) files[`${basename(path)}-${i}.${ext}`] = code
    }
  }
  for (const ref of refs) assert.ok(Object.keys(files).some(f => f.startsWith(ref + '-')), `Нет примера из ${ref}`)
  assert.deepEqual(lint(project(t), files), [])
})

test('1.9: пробелы между соседями, первое и последнее объявления, обе формы JSDoc', t => {
  const title = '/**\n * Форматы доставки.\n */'
  const a = '/** Почта. */\nMail', b = '/**\n * Курьер.\n */\nCourier'
  const make = (head, gap, tail) => `${title}\nenum Way {${head}${a},${gap}${b}${tail}}`
  const files = {
    'ok.ts': make('\n', '\n\n', '\n'), 'crlf.ts': make('\n', '\n\n', '\n').replaceAll('\n', '\r\n'),
    'first.ts': make('\n\n', '\n\n', '\n'), 'none.ts': make('\n', '\n', '\n'),
    'excess.ts': make('\n', '\n\n\n', '\n'), 'last.ts': make('\n', '\n\n', '\n\n'),
    'file-start.ts': '\n' + title + '\nexport enum Way {}', 'bare-neighbor.ts': `const n = 1\n${title}\nenum Way {}`,
    'detached.ts': '/**\n * Очищает очередь.\n */\n\nfunction clear() {}',
    'directive.ts': `"use strict";\n\n${title}\nenum Way {}`,
    'license.ts': `/** @license MIT */\n\n${title}\nenum Way {}`,
    'object.ts': `const labels = {\n${a}: 1,\n${b}: 2\n}`,
    'class.ts': `${title}\nclass Store {\n${a} = 1\n${b} = 2\n}`,
    'fields.ts': `${title}\ninterface Store {\n${a}: number\n${b}: number\n}`,
    'functions.ts': `${title}\nfunction start() {}\n${title}\nfunction stop() {}`
  }
  assert.deepEqual(lint(project(t), files).map(d => `${d.file}:${d.rule}`).sort(),
    ['first', 'none', 'excess', 'last', 'file-start', 'bare-neighbor', 'detached', 'object', 'class', 'fields', 'functions'].map(s => s + '.ts:1.9').sort())
})

test('наличие шапок по роли; тип свойства-функции и параметр-свойство конструктора', t => {
  const header = '/**\n * Очередь выдачи.\n */\n'
  const files = {
    'class.ts': 'export default class Desk {}', 'interface.ts': 'interface Desk {}', 'alias.ts': 'type Id = string', 'enum.ts': 'enum Desk {}',
    'member.ts': header + 'enum Desk { Front }', 'field.ts': header + 'class Desk { count = 0 }',
    'ctor.ts': header + 'class Desk { constructor(readonly id: number) {} }',
    'call.ts': header + 'interface Desk {\n' + header + 'send: (id: number) => void\n}',
    'wrapped.tsx': 'export const Badge = React.memo((props: Props) => <i>{props.id}</i>)',
    'hook.ts': 'export const useDesk = () => 1',
    'inline.ts': 'const ids = items.map(item => item.id)',
    'ctor-ok.ts': header + 'class Desk {\n/**\n * Назначает стойке номер.\n *\n * @param id - Номер стойки.\n */\nconstructor(readonly id: number) {}\n}'
  }
  assert.deepEqual(lint(project(t), files).map(d => `${d.file}:${d.rule}`).sort(), [
    'class.ts:3.1.1', 'interface.ts:4.1.1', 'alias.ts:5.1.1', 'enum.ts:6.1.1', 'member.ts:6.2.1',
    'field.ts:3.2.2', 'ctor.ts:3.2.1', 'call.ts:2.3.1', 'wrapped.tsx:2.1.1', 'hook.ts:2.1.1'
  ].sort())
})

test('не выводит смысл из ? или boolean, не считает строки вместо литералов', t => {
  const field = (name, type, points) => ['/**', ' * Изменение условий выдачи.', ' */', 'interface Change {', '/**', ' * Условие выдачи.', ' *',
    ...points.map(p => ` * - ${p} — выдать посылку.`), ' */', `${name}: ${type}`, '}'].join('\n')
  const simple = (type, name = 'flag') => `/**\n * Режим выдачи.\n */\ninterface Change {\n/** Идёт выдача. */\n${name}: ${type}\n}`
  assert.deepEqual(lint(project(t), {
    'flag.ts': simple('(boolean)'), 'optional.ts': simple('boolean', 'flag?'), 'optional-link.ts': simple('string', 'href?'),
    'bare.ts': simple('boolean').replace('/** Идёт выдача. */\n', ''),
    'bare-optional.ts': simple('string', 'href?').replace('/** Идёт выдача. */\n', ''),
    'group.ts': field('stage?', "'new' | 'open' | 'ready'", ['`ready`', '`new` или `open`']),
    'nullable.ts': field('flag?', 'boolean | null', ['`true` или `false`', '`null`']),
    'summary.ts': '/** @see archive */\nconst KEY = "token"',
    'dash.ts': field('stage', "'new' | 'open'", ['`new`', '`open`']).replace('`open` —', '`open` -'),
    'number.ts': field('limit', '-1 | 0x10', ['`16`', '`-1`']),
    'open.ts': field('limit', 'number', ['Ноль', 'Положительное число']),
    'invalid.ts': field('stage', "'new' | 'open'", ["`'open'`", '`new`']),
    'reason.ts': '/**\n * Ключ токена.\n *\n * По старому ключу приложение не найдёт прежнюю сессию.\n */\nconst KEY = "token"'
  }).map(d => `${d.file}:${d.rule}`).sort(), ['bare.ts:4.2.1', 'bare-optional.ts:4.2.1', 'invalid.ts:1.6', 'summary.ts:1.2', 'dash.ts:1.4'].sort())
})

test('пути первого уровня, this, кортеж с пропуском, rest и теги внутри примера', t => {
  const code = ['/**', ' * Выбирает заявку.', ' *', ' * @param page - Границы выборки.', ' * @param page.limit - Число заявок.',
    ' * @param person - Данные участника:', ' *   - `2` (`age`) — возраст.', ' * @param extra - Дополнительные номера.',
    ' * @example', ' * ```ts', ' * @param old - Текст примера.', ' * ```', ' */',
    'export function pick(this: void, { limit: size }: Page, [, , age]: [string, string, number], ...extra: number[]) { return size + age + extra.length }'].join('\r\n')
  assert.deepEqual(lint(project(t), {
    'pick.mts': code, 'alias.ts': code.replace('page.limit', 'page.size'), 'extra.ts': code.replace('@param extra', '@param person.age - Возраст.\r\n * @param extra'),
    'named.ts': '/**\n * Ограничивает выборку.\n *\n * @param page - Настройки.\n * @param page.limit - Здесь это число заявок.\n */\nexport function take(page: Page) {}'
  }).map(d => `${d.file}:${d.rule}`).sort(), ['alias.ts:2.3.6', 'extra.ts:2.3.7'])
})

test('форматирование сохраняет JSDoc, его привязку и пустые строки, а повторный проход ничего не меняет', t => {
  const root = project(t), file = 'format-compat.tsx'
  const input = readFileSync(join(examples, file), 'utf8').replace('enum Delivery', 'enum     Delivery')
  function format(source) {
    const result = run(root, ['format', '--stdin-file-path', file], source)
    assert.equal(result.status, 0, result.stderr)
    return result.stdout
  }
  // Независимо от плагина сверяем интервалы до и после JSDoc и следующее слово в коде.
  // Внутри комментария игнорируем только внешний отступ, но не пробелы после звёздочки.
  const comments = s => [...s.matchAll(/\/\*\*[\s\S]*?\*\//g)].map(m => {
    const before = /\s*$/.exec(s.slice(0, m.index))[0]
    const [, after, next] = /^(\s*)(\w+)/.exec(s.slice(m.index + m[0].length))
    return [before.split('\n').length, m[0].split(/\r?\n/).map(line => line.trimStart()), after.split('\n').length, next]
  })
  const formatted = format(input)
  assert.ok(formatted.includes('enum Delivery'), 'Форматтер не обработал входной файл')
  assert.deepEqual(comments(formatted), comments(input))
  assert.equal(format(formatted), formatted)
  assert.deepEqual(lint(root, { [file]: formatted }), [])
})

test('пакет как основной профиль: общий код без JSDoc в JS не проверяется; встроенная проверка звёздочек сохранена', t => {
  const diagnostics = lint(project(t, true), { 'field.cts': '/** Лимит. **/\nexport const LIMIT = 7\n',
    'helper.js': 'export function days(n) { return n }' })
  assert.ok(diagnostics.some(d => d.rule === 'lint/correctness/useSingleJsDocAsterisk'))
  assert.ok(!diagnostics.some(d => /^[\d.]+$/.test(d.rule)))
})
