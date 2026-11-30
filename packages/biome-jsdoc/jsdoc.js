import { ast, defineRule, nodeKinds, registerDiagnostic } from '@biomejs/runtime/plugin'

const lists = nodeKinds('JS_MODULE_ITEM_LIST', 'JS_STATEMENT_LIST', 'TS_TYPE_MEMBER_LIST',
  'JS_CLASS_MEMBER_LIST', 'JS_OBJECT_MEMBER_LIST', 'TS_ENUM_MEMBER_LIST')
const wrappers = new Set(['JS_PARENTHESIZED_EXPRESSION', 'TS_AS_EXPRESSION', 'TS_SATISFIES_EXPRESSION',
  'TS_TYPE_ASSERTION_EXPRESSION', 'TS_NON_NULL_ASSERTION_EXPRESSION'])
const functions = new Set(['JS_ARROW_FUNCTION_EXPRESSION', 'JS_FUNCTION_EXPRESSION', 'TS_FUNCTION_TYPE'])
const heading = /^`([^`]+)`:(.*)$/u
const bullet = /^(\s*)[-*+]\s+(.*)$/u

function issue(block, id, message, severity = 'error') {
  if (block.seen.has(id)) return
  block.seen.add(id)
  registerDiagnostic(block.doc, severity, `[JSDOC-${id}] ${message}`)
}

// Комментарий над export/declare принадлежит внешнему узлу. Не перескакиваем через другой комментарий.
function preceding(owner) {
  let breaks = 0
  const pieces = owner.leadingTrivia()
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i]
    if (p.kind === 'newline') breaks++
    if (p.isComment()) return /^\/\*\*(?![*/])/.test(p.text) ? { doc: p, detached: breaks > 1 } : undefined
  }
}

function summary(line) {
  return !!line?.trim() && !heading.test(line.trim()) && !bullet.test(line) && !line.trimStart().startsWith('@')
}

// Разбор используется и для соседнего типа, но замечания там выдаются только при обходе самого объявления.
function readBlock(owner, field = false, check = true) {
  const found = preceding(owner)
  if (!found || /^\/\*\*[\s*]*@(?:license|preserve|file(?:overview)?|module)\b/u.test(found.doc.text)) {
    if (check && owner.kind === 'TS_PROPERTY_SIGNATURE_TYPE_MEMBER' && owner.name) {
      registerDiagnostic(owner.name, 'error', '[JSDOC-3.1.1] Добавь JSDoc над полем.')
    }
    return
  }
  const { doc, detached } = found
  const rows = doc.text.slice(3, -2).split(/\r\n?|\n/)
  const block = { doc, seen: new Set(), lines: [], params: [], multi: rows.length > 1 }
  if (detached) {
    if (field && check) issue(block, '3.1', 'Между JSDoc и полем или значением оставлена пустая строка.')
    return
  }
  let fence = ''
  let inTags = false
  let param
  for (const [i, raw] of rows.entries()) {
    const line = (i === 0 ? raw.trimStart() : raw.replace(/^[ \t]*\* ?/, '')).trimEnd()
    const trim = line.trimStart()
    const delimiter = /^(?:`{3,}|~{3,})/.exec(trim)?.[0]
    if (fence) {
      if (delimiter?.startsWith(fence) && trim === delimiter) fence = ''
      continue
    }
    if (delimiter) {
      fence = delimiter
      if (!inTags) block.lines.push('')
      else param?.lines.push('')
      continue
    }
    const tag = /^@[\w-]+/.exec(trim)?.[0]
    if (tag) {
      inTags = true
      param = undefined
      if (tag === '@param') {
        const [, path, text = ''] = /^@param\s+(\S+)(?:\s+(.*))?$/u.exec(trim) ?? []
        param = { path, text: text.replace(/^-(?:\s+|$)/u, ''), lines: [] }
        block.params.push(param)
      }
    }
    if (inTags && !param) continue
    if (check && i && raw.trim() && !/^[ \t]*\*(?:\s|$)/.test(raw)) {
      issue(block, '4.2', 'Продолжай абзац на строке со звёздочкой и пробелом.')
    }
    // 80 — ориентир. Не требуем разрывать длинные слова, URL и выражения в обратных кавычках.
    if (check && i && raw.length > 96 && raw.replace(/`[^`]*`|https?:\/\/\S+|\S{24,}/g, '…').length > 96) {
      issue(block, '4.1', 'Строка прозы заметно длиннее ориентира 80. Проверь место переноса.', 'warning')
    }
    if (!tag) (param?.lines ?? block.lines).push(line)
  }
  while (block.lines.length && !block.lines.at(-1)) block.lines.pop()
  const first = block.lines.findIndex(line => line !== '')
  if (first > 0) block.lines = block.lines.slice(first)
  if (check && !summary(block.lines[0])) issue(block, '1.2', 'Начни JSDoc с назначения, а не с параметра, списка или тега.')
  return block
}

function cases(block, lines, indent, rule) {
  const items = []
  for (let i = 0; i < lines.length; i++) {
    const match = bullet.exec(lines[i])
    if (!match) continue
    if (!items.length && rule === '3.2.1' && lines[i - 1] !== '') {
      issue(block, rule, 'Отдели список вариантов от назначения пустой строкой.')
    }
    if (!lines[i].startsWith(' '.repeat(indent) + '- ')) issue(block, rule, 'Проверь дефис и отступ пункта списка.')
    let content = match[2]
    while (i + 1 < lines.length && lines[i + 1] && !bullet.test(lines[i + 1])) {
      const next = lines[++i]
      if (next.length - next.trimStart().length !== indent + 2 || next.includes('\t')) {
        issue(block, '4.2.1', 'Выровняй продолжение по первому символу текста пункта.')
      }
      content += ' ' + next.trim()
    }
    const parts = /^(.+?)\s+—\s+(\S.*)$/u.exec(content)
    if (!parts) issue(block, rule, 'После значения поставь тире и поясни его смысл.')
    items.push(parts?.[1] ?? content)
  }
  return items
}

function unwrap(node) {
  while (node && wrappers.has(node.kind)) node = node.expression
  return node
}
function unparen(ty) {
  while (ty?.kind === 'TS_PARENTHESIZED_TYPE') ty = ty.ty
  return ty
}

// Только явно перечисленные и различимые случаи. Не выводим тип из вызова и не раскрываем импорт.
function domain(ty) {
  const alternatives = new Map()
  function collect(part) {
    part = unparen(part)
    if (!part) return false
    if (part.kind === 'TS_UNION_TYPE') return part.types.every(collect)
    const add = (kind, label) => { alternatives.set(JSON.stringify([kind, label]), { kind, label }); return true }
    switch (part.kind) {
      case 'TS_BOOLEAN_TYPE': return add('boolean', 'true') && add('boolean', 'false')
      case 'TS_NUMBER_TYPE': return add('number', null)
      case 'TS_STRING_TYPE': return add('string', null)
      case 'TS_NULL_LITERAL_TYPE': return add('null', 'null')
      case 'TS_UNDEFINED_TYPE': return add('undefined', 'undefined')
      case 'TS_BOOLEAN_LITERAL_TYPE': return !!part.literal && add('boolean', part.literal)
      case 'TS_NUMBER_LITERAL_TYPE': return !!part.literalToken && add('number', String((part.minusToken ? -1 : 1) * Number(part.literalToken.replaceAll('_', ''))))
      case 'TS_STRING_LITERAL_TYPE': {
        const token = part.literalToken
        if (!token || /[\\`]/.test(token) || !token.slice(1, -1).trim()) return false
        return add('string', token.slice(1, -1))
      }
      default: return false
    }
  }
  if (!collect(ty)) return []
  const all = [...alternatives.values()]
  return all.filter(v => v.label === null || !alternatives.has(JSON.stringify([v.kind, null])))
}

// В названии пункта возможна группа: «`asc` или аргумент не передан». Пояснение после тире не является меткой.
function checkLabels(block, values, items, rule) {
  if (!items.length || !values.length) return
  const labels = new Set()
  for (const item of items) {
    for (const match of item.matchAll(/`([^`]+)`/g)) {
      const raw = match[1]
      const bare = raw.replace(/^(['"])(.*)\1$/u, '$2')
      if (bare !== raw && values.some(v => v.kind === 'string' && v.label === bare)
        && !values.some(v => v.label === raw || v.kind !== 'string' && v.label === bare)) {
        issue(block, '1.5.2', `Напиши \`${bare}\` без кавычек внутри обратных кавычек.`)
        labels.add(bare)
      } else {
        labels.add(raw)
        if (/^-?(?:\d[\d._]*(?:e[+-]?\d+)?|0[xob][\da-f_]+)$/i.test(raw) && values.some(v => v.kind === 'number')) {
          const magnitude = Number(raw.replace(/^-/, '').replaceAll('_', ''))
          labels.add(String(raw.startsWith('-') ? -magnitude : magnitude))
        }
      }
    }
    // Не принимаем незаключённое в обратные кавычки буквальное имя за оформленный вариант.
    if (values.some(v => v.kind === 'string' && v.label === item)) {
      issue(block, '1.5.2', `Заключи ${item} в обратные кавычки.`)
      labels.add(item)
    }
  }
  // Условия можно пояснить своими словами. Сверяем метки, только когда список называет литералы.
  const finite = values.every(v => v.label !== null) && new Set(values.map(v => v.label)).size === values.length
  if (finite && items.every(item => /`/.test(item) || labels.has(item))) {
    const missing = values.find(v => !labels.has(v.label))
    if (missing) issue(block, rule, `В списке не описан вариант \`${missing.label}\`.`)
  }
}

function checkField(block, ty, optional, singleLiteral = false) {
  const values = domain(ty)
  const minimum = values.length || 1
  if (!block.multi && (minimum > 1 || optional)) {
    issue(block, '3.2', 'Значение имеет несколько вариантов. Используй многострочный JSDoc со списком.')
    return
  }
  const items = cases(block, block.lines, 0, '3.2.1')
  if (!optional && block.multi && minimum === 1 && (singleLiteral || values.length === 1 && (!items.length || values[0].label !== null))) {
    issue(block, '3.2', 'Для значения с одним случаем используй однострочную подпись.')
  } else if (items.length < minimum && minimum > 1) {
    issue(block, '3.3', `В типе различимы как минимум ${minimum} варианта. В списке пунктов: ${items.length}.`)
  } else if (optional && items.length < minimum + 1) {
    issue(block, '3.3.1', `Для значений и случая «поле отсутствует» нужно не менее ${minimum + 1} отдельных пунктов.`)
  }
  checkLabels(block, values, items, '3.3')
}

function memberName(node) {
  if (node?.kind === 'JS_LITERAL_MEMBER_NAME') return node.value?.replace(/^(['"])(.*)\1$/u, '$2')
  return node?.nameToken
}
function membersOf(ty) {
  ty = unparen(ty)
  return ty?.kind === 'TS_OBJECT_TYPE' || ty?.kind === 'TS_INTERFACE_DECLARATION' ? ty.members : []
}
function hasDoc(owner) {
  return owner && summary(readBlock(owner, false, false)?.lines[0])
}
function adjacentType(previous, ty, fn) {
  if (!previous || ty?.kind !== 'TS_REFERENCE_TYPE') return
  const name = ty.name?.text
  if (!name || fn.typeParameters?.items?.some(p => p.name?.text === name)) return
  if (previous.kind === 'TS_INTERFACE_DECLARATION' && previous.id?.text === name) return previous
  if (previous.kind === 'TS_TYPE_ALIAS_DECLARATION' && previous.bindingIdentifier?.text === name) return previous
}

function signature(fn, previous, previousOwner) {
  const list = fn.parameters
  const params = (list?.items ?? list?.parameters ?? (list ? [list] : fn.parameter ? [fn.parameter] : []))
    .filter(p => p.kind !== 'TS_THIS_PARAMETER')
  const result = []
  for (const [i, item] of params.entries()) {
    const param = item.formalParameter ?? item
    const binding = param.binding ?? param
    const ty = unparen(param.typeAnnotation?.ty)
    const neighbor = adjacentType(previous, ty, fn)
    const shape = neighbor?.ty ?? neighbor ?? ty
    const members = membersOf(shape)
    const prefix = params.length === 1 ? '' : `arg${i + 1}`
    if (binding.kind === 'JS_OBJECT_BINDING_PATTERN') {
      for (const prop of binding.properties) {
        const name = memberName(prop.member ?? prop.identifier)
        // Для вычисляемого ключа и ...rest стандарт не задаёт путь. Не угадываем его.
        if (!name || !/^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u.test(name)) { result.push({ unknown: true }); continue }
        const member = members.find(m => memberName(m.name) === name)
        result.push({ path: prefix ? `${prefix}.${name}` : name, leaf: name, prefix, alias: prop.pattern?.nameToken,
          ty: member?.typeAnnotation?.ty, covered: neighbor && hasDoc(member), pattern: 'object' })
      }
    } else if (binding.kind === 'JS_ARRAY_BINDING_PATTERN') {
      let tuple = unparen(shape)
      if (tuple?.kind === 'TS_TYPE_OPERATOR_TYPE' && tuple.operatorToken === 'readonly') tuple = unparen(tuple.ty)
      for (const [j, element] of binding.elements.entries()) {
        if (element.kind === 'JS_ARRAY_HOLE') continue
        if (element.kind !== 'JS_ARRAY_BINDING_PATTERN_ELEMENT') { result.push({ unknown: true }); continue }
        const leaf = `[${j}]`
        const slot = tuple?.kind === 'TS_TUPLE_TYPE' ? tuple.elements[j] : undefined
        result.push({ path: prefix + leaf, leaf, prefix, alias: element.pattern?.nameToken,
          ty: slot?.ty ?? slot, covered: neighbor && hasDoc(previousOwner), pattern: 'array' })
      }
    } else if (binding.nameToken) {
      const covered = neighbor && (members.length ? members.every(m => hasDoc(m)) : hasDoc(previousOwner))
      result.push({ path: binding.nameToken, optional: !!(param.questionMarkToken || param.initializer),
        ty: neighbor?.ty ?? ty, covered })
    } else result.push({ unknown: true })
  }
  return result
}

function checkCall(block, fn, previous, previousOwner) {
  const expected = signature(fn, previous, previousOwner)
  const actual = []
  for (const [i, line] of block.lines.entries()) {
    const match = heading.exec(line)
    if (!match) {
      if (/^Аргумент \d+:/.test(line) || expected.some(p => line.startsWith(`${p.path}:`))) {
        issue(block, '1.4.1', 'Начни абзац с имени или пути в обратных кавычках, затем поставь двоеточие.')
      }
      continue
    }
    actual.push({ path: match[1], text: match[2].trim(), i })
    if (block.lines[i - 1] !== '' || !/^\s+\S/.test(match[2])) issue(block, '1.4.1', 'Отдели абзац пустой строкой и поясни значение после двоеточия.')
  }
  const described = new Set(actual.map(p => p.path))
  for (const param of block.params) {
    if (!param.path || !param.text) {
      issue(block, '1.4.3', 'После @param укажи имя или путь, затем поясни значение в той же строке.')
      return
    }
    if (described.has(param.path)) {
      issue(block, '1.4.3', `Опиши \`${param.path}\` один раз: в абзаце или через @param.`)
      return
    }
    described.add(param.path)
  }
  // Теги идут после основного текста. Порядок сигнатуры проверяем отдельно для абзацев и для тегов.
  const sources = [{ entries: actual, index: 0 }, { entries: block.params, index: 0 }]
  for (const [k, spec] of expected.entries()) {
    if (spec.unknown) {
      const remaining = new Set(expected.slice(k + 1).map(p => p.path))
      for (const source of sources) {
        while (source.entries[source.index] && !remaining.has(source.entries[source.index].path)) source.index++
      }
      continue
    }
    const source = sources.find(s => s.entries[s.index]?.path === spec.path)
    if (!source) {
      if (spec.covered) continue
      const a = sources.map(s => s.entries[s.index]).find(Boolean)
      const path = a?.path ?? ''
      let rule = '1.4'
      if (!a && spec.optional) {
        issue(block, '1.5.1', `Нет описания \`${spec.path}\`: поясни, что произойдёт при пропуске аргумента.`)
        return
      }
      if (path.startsWith(spec.path) && /^[.\[]/.test(path.slice(spec.path.length))) rule = spec.pattern ? '1.6.1' : '1.6'
      else if (spec.pattern && path.replace(/^arg\d+\.?/, '') === spec.leaf) rule = '1.6.2'
      else if (spec.pattern === 'object' && spec.alias && (path === spec.alias || path.endsWith('.' + spec.alias))) rule = '1.6.3'
      else if (spec.pattern === 'array' && path.includes('[')) rule = '1.6.4'
      issue(block, rule, `По сигнатуре ожидается \`${spec.path}\`. ${a ? `В JSDoc указано \`${path}\`.` : 'Описание отсутствует.'}`)
      return
    }
    const a = source.entries[source.index++]
    if (spec.pattern === 'array' && spec.alias && (!a.text.startsWith(`\`${spec.alias}\` — `) || !a.text.slice(spec.alias.length + 5).trim())) {
      issue(block, '1.6.4', `После \`${spec.path}\`: укажи \`${spec.alias}\` — назначение элемента.`)
    }
    const lines = a.lines ?? block.lines.slice(a.i + 1, source.entries[source.index]?.i)
    const items = cases(block, lines, 2, '1.5')
    checkLabels(block, domain(spec.ty), items, '1.5')
  }
  const extra = sources.map(s => s.entries[s.index]).find(Boolean)
  if (extra) issue(block, '1.4', `Описание \`${extra.path}\` не соответствует параметру сигнатуры.`)
}

function declaration(owner) {
  let node = owner.kind === 'JS_EXPORT' ? owner.exportClause : owner
  while (['TS_DECLARE_STATEMENT', 'TS_EXPORT_DECLARE_CLAUSE', 'JS_EXPORT_DEFAULT_DECLARATION_CLAUSE'].includes(node?.kind)) node = node.declaration
  return node
}
function callable(value) {
  const v = unwrap(value)
  if (functions.has(v?.kind)) return v
  if (v?.kind === 'JS_CALL_EXPRESSION' && /^(?:React\.)?(?:forwardRef|memo)$/.test(v.callee?.text)) {
    return callable(v.arguments?.args[0])
  }
}
function annotation(node) {
  const a = node.propertyAnnotation ?? node.variableAnnotation ?? node.typeAnnotation
  return a?.ty ?? a?.typeAnnotation?.ty
}
function statement(owner, node, prev, prevOwner) {
  if (!node) return
  if (node.declaration?.declarators) {
    const vars = node.declaration.declarators
    for (const v of vars) {
      const value = unwrap(v.initializer?.expression)
      const fn = callable(value)
      const block = readBlock(vars.length === 1 ? owner : v, !fn && value?.kind !== 'JS_OBJECT_EXPRESSION')
      if (!block) continue
      if (fn) checkCall(block, fn, prev, prevOwner)
      else if (value?.kind !== 'JS_OBJECT_EXPRESSION' && value?.kind !== 'JS_CLASS_EXPRESSION') {
        const fixed = node.declaration.kindToken === 'const' && /^JS_(STRING|NUMBER|BOOLEAN|NULL)_LITERAL_EXPRESSION$/.test(value?.kind)
        checkField(block, annotation(v), false, fixed)
      }
    }
    return
  }
  const step = /^JS_(?:IF|FOR(?:_IN|_OF)?|DO_WHILE|WHILE|SWITCH|TRY(?:_FINALLY)?|RETURN|BREAK|THROW|CONTINUE|EXPRESSION)_STATEMENT$/.test(node.kind)
  if (!step && !node.kind.endsWith('_DECLARATION') && node.kind !== 'JS_EXPORT_DEFAULT_EXPRESSION_CLAUSE') return
  const block = readBlock(owner)
  if (!block) return
  if (node.kind.includes('FUNCTION') && node.parameters) checkCall(block, node, prev, prevOwner)
  else if (node.kind === 'TS_TYPE_ALIAS_DECLARATION' && functions.has(unparen(node.ty)?.kind)) checkCall(block, unparen(node.ty), prev, prevOwner)
  else if (node.kind === 'JS_EXPORT_DEFAULT_EXPRESSION_CLAUSE') {
    const fn = callable(node.expression)
    if (fn) checkCall(block, fn, prev, prevOwner)
  } else if (step) {
    if (!block.multi) issue(block, '2.2', 'Для однострочного пояснения шага используй //, а не /** … */.')
  }
}
function member(node) {
  const method = /(?:METHOD|CONSTRUCTOR|GETTER|SETTER|CALL|CONSTRUCT)(?:_SIGNATURE)?_(?:TYPE|CLASS|OBJECT)_MEMBER$/.test(node.kind)
  const value = node.kind.endsWith('_CLASS_MEMBER') ? node.value?.expression : node.value
  const fn = method ? node : callable(value)
  const block = readBlock(node, !fn)
  if (!block) return
  if (fn) checkCall(block, fn)
  else if (node.name) {
    checkField(block, annotation(node), !!node.optionalToken || node.propertyAnnotation?.kind === 'TS_OPTIONAL_PROPERTY_ANNOTATION', node.kind === 'TS_ENUM_MEMBER')
  }
}

export const jsdocForReader = defineRule({
  query: ast('JS_MODULE', 'JS_SCRIPT'),
  run(root, ctx) {
    if (ctx.sourceType.language.kind !== 'typescript') return
    if (typeof root.leadingTrivia !== 'function') {
      registerDiagnostic(root, 'error', '[JSDOC-API] Сборка Biome не умеет читать JSDoc. Используй CLI из инструкции к профилю.')
      return
    }
    for (const list of root.descendants(lists)) {
      if (list.kind.endsWith('_MEMBER_LIST')) {
        for (const m of list.children()) member(m)
      } else {
        let prev, prevOwner
        for (const owner of list.children()) {
          const node = declaration(owner)
          statement(owner, node, prev, prevOwner)
          prev = node
          prevOwner = owner
        }
      }
    }
  }
})
