import { ast, defineRule, nodeKinds, registerDiagnostic } from '@biomejs/runtime/plugin'

const lists = nodeKinds('JS_MODULE_ITEM_LIST', 'JS_STATEMENT_LIST', 'TS_TYPE_MEMBER_LIST',
  'JS_CLASS_MEMBER_LIST', 'JS_OBJECT_MEMBER_LIST', 'TS_ENUM_MEMBER_LIST')
const wrappers = new Set(['JS_PARENTHESIZED_EXPRESSION', 'TS_AS_EXPRESSION', 'TS_SATISFIES_EXPRESSION',
  'TS_TYPE_ASSERTION_EXPRESSION', 'TS_NON_NULL_ASSERTION_EXPRESSION'])
const identifier = /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*$/u
const bullet = /^(\s*)[-*+]\s+(.*)$/u
const fileDoc = /^\/\*\*[\s*]*@(?:license|preserve|file(?:overview)?|module|packageDocumentation)\b/u

function unwrap(node) {
  while (node && wrappers.has(node.kind)) node = node.expression
  return node
}

function unparen(ty) {
  while (ty?.kind === 'TS_PARENTHESIZED_TYPE') ty = ty.ty
  return ty
}

function callable(value) {
  const node = unwrap(value)
  if (node?.kind === 'JS_FUNCTION_EXPRESSION' || node?.kind === 'JS_ARROW_FUNCTION_EXPRESSION') return node
  if (node?.kind === 'JS_CALL_EXPRESSION' && /^(?:React\.)?(?:forwardRef|memo)$/.test(node.callee?.text)) {
    return callable(node.arguments?.args[0])
  }
}

// required — пункт о наличии JSDoc; multi — отделяет шапку от короткой подписи.
function roleOf(owner, member) {
  let node = owner.kind === 'JS_EXPORT' ? owner.exportClause : owner
  while (['TS_DECLARE_STATEMENT', 'TS_EXPORT_DECLARE_CLAUSE', 'JS_EXPORT_DEFAULT_DECLARATION_CLAUSE'].includes(node?.kind)) node = node.declaration
  if (!node) return
  const kind = node.kind
  const anchor = node.name ?? node.id ?? node.bindingIdentifier ?? owner
  if (member) {
    const ann = node.propertyAnnotation ?? node.typeAnnotation
    const ty = unparen(ann?.ty ?? ann?.typeAnnotation?.ty)
    const method = /(?:METHOD|CONSTRUCTOR|GETTER|SETTER|CALL|CONSTRUCT)(?:_SIGNATURE)?_(?:TYPE|CLASS|OBJECT)_MEMBER$/.test(kind)
    const fn = method ? node : callable(kind.endsWith('_CLASS_MEMBER') ? node.value?.expression : node.value)
      ?? (ty?.kind === 'TS_FUNCTION_TYPE' ? ty : undefined)
    if (fn) return { fn, anchor, required: kind.includes('CONSTRUCTOR') ? '3.2.1' : '2.1.1', multi: true }
    if (kind === 'TS_ENUM_MEMBER') return { required: '6.2.1', anchor }
    if (kind === 'TS_PROPERTY_SIGNATURE_TYPE_MEMBER') return { required: '4.2.1', ty, anchor, field: true }
    if (kind === 'JS_PROPERTY_CLASS_MEMBER' || kind === 'TS_PROPERTY_SIGNATURE_CLASS_MEMBER') return { required: '3.2.2', ty, anchor, field: true }
    // Не приписываем каждому литералу объекта роль именованной таблицы настроек.
    return { anchor }
  }
  if (kind === 'JS_VARIABLE_STATEMENT' || kind === 'JS_VARIABLE_DECLARATION_CLAUSE') {
    const vars = node.declaration?.declarators
    if (vars?.length !== 1) return
    const fn = callable(vars[0].initializer?.expression)
    return fn ? { fn, required: '2.1.1', multi: true, anchor: vars[0].id ?? owner } : { anchor }
  }
  if (kind === 'JS_EXPORT_DEFAULT_EXPRESSION_CLAUSE') {
    const fn = callable(node.expression)
    return fn ? { fn, required: '2.1.1', multi: true, anchor } : undefined
  }
  if (kind.includes('FUNCTION') && kind.endsWith('_DECLARATION') && node.parameters) return { fn: node, required: '2.1.1', multi: true, anchor }
  if (kind === 'JS_CLASS_DECLARATION' || kind === 'JS_CLASS_EXPORT_DEFAULT_DECLARATION') return { required: '3.1.1', multi: true, anchor }
  if (kind === 'TS_INTERFACE_DECLARATION') return { required: '4.1.1', multi: true, anchor }
  if (kind === 'TS_ENUM_DECLARATION') return { required: '6.1.1', multi: true, anchor }
  if (kind === 'TS_TYPE_ALIAS_DECLARATION') {
    const ty = unparen(node.ty)
    return { required: '5.1.1', multi: true, anchor, ty, alias: true, fn: ty?.kind === 'TS_FUNCTION_TYPE' ? ty : undefined }
  }
  if (/^JS_(?:IF|FOR(?:_IN|_OF)?|DO_WHILE|WHILE|SWITCH|TRY(?:_FINALLY)?|RETURN|BREAK|THROW|CONTINUE|DEBUGGER|EXPRESSION)_STATEMENT$/.test(kind)) return { step: true }
}

function report(target, id, text, severity = 'error') {
  registerDiagnostic(target, severity, `[JSDOC-${id}] ${text}`)
}

function newlines(pieces) {
  return pieces.reduce((n, p) => n + Number(p.kind === 'newline'), 0)
}

function readDoc(owner) {
  const pieces = owner.leadingTrivia()
  for (let i = pieces.length - 1; i >= 0; i--) {
    const doc = pieces[i]
    if (!doc.isComment()) continue
    if (!/^\/\*\*(?![*/])/.test(doc.text) || fileDoc.test(doc.text)) return
    const seen = new Set()
    return { doc, before: pieces.slice(0, i), after: newlines(pieces.slice(i + 1)), issue(id, text, severity) {
      const key = `${id}:${severity ?? 'error'}`
      if (seen.has(key)) return
      seen.add(key)
      report(doc, id, text, severity)
    } }
  }
}

function checkSpacing(block, parent, index, last) {
  if (block.after !== 1) block.issue('1.9', 'Поставь JSDoc непосредственно над объявлением, без пустой строки между ними.')
  // Не считаем лицензию, подавление диагностики или другой комментарий предыдущим объявлением.
  if (!block.before.some(p => p.isComment())) {
    const count = newlines(block.before)
    const atFile = ['JS_MODULE', 'JS_SCRIPT', 'TS_DECLARATION_MODULE'].includes(parent?.kind)
    if (index > 0 || parent?.directives?.length || parent?.interpreterToken) {
      if (count !== 2) block.issue('1.9', 'Отдели JSDoc от предыдущего элемента ровно одной пустой строкой.')
    } else if (atFile ? count > 0 : parent?.lCurlyToken && count > 1) {
      block.issue('1.9', 'Перед первым JSDoc здесь не нужна пустая строка.')
    }
  }
  if (last && parent?.rCurlyToken) {
    const end = parent.token('rCurlyToken').leadingTrivia()
    if (!end.some(p => p.isComment()) && newlines(end) > 1) block.issue('1.9', 'Не оставляй пустую строку перед закрывающей скобкой.')
  }
}

// Примеры кода и содержимое посторонних тегов не разбираем как параметры или варианты.
function parseDoc(block) {
  const rows = block.doc.text.slice(3, -2).split(/\r\n?|\n/)
  const prose = [], params = []
  let lines = prose, fence = ''
  for (const [i, raw] of rows.entries()) {
    const line = (i ? raw.replace(/^[ \t]*\* ?/, '') : raw.trimStart()).trimEnd()
    const trim = line.trimStart()
    const delimiter = /^(?:`{3,}|~{3,})/.exec(trim)?.[0]
    if (fence) {
      if (delimiter?.startsWith(fence) && trim === delimiter) fence = ''
      continue
    }
    if (delimiter) { fence = delimiter; lines?.push(''); continue }
    if (/^@param\b/.test(trim)) {
      const tag = /^@param\s+(\[.+?\]|\S+)\s+-\s+(\S.*)$/u.exec(trim)
      if (!tag) block.issue('2.3.1', 'Напиши @param имя - Пояснение. Не добавляй тип в фигурных скобках.')
      const token = tag?.[1] ?? ''
      const opt = /^\[([^=\]]+)(?:=(.+))?\]$/u.exec(token)
      lines = []
      params.push({ path: opt?.[1] ?? token, optional: !!opt, fallback: opt?.[2], lines })
    } else if (/^@[\w-]+/.test(trim)) lines = undefined
    else lines?.push(line)
    // Ориентир, не запрет. В длинном тексте не просим разрывать URL, имя или фрагмент кода.
    if (lines && i && raw.length > 96 && raw.replace(/`[^`]*`|https?:\/\/\S+|\S{24,}/g, '…').length > 96) {
      block.issue('1.6', 'Строка прозы заметно длиннее ориентира 80. Проверь место переноса.', 'warning')
    }
  }
  const title = prose.find(line => line.trim())
  if (!title || bullet.test(title) || /^`[^`]+`:/.test(title.trimStart())) block.issue('1.2', 'Начни JSDoc с назначения, а не с тега или списка.')
  return { multi: rows.length > 1, prose, params }
}

function caseList(block, lines, indent, gapRule, required = false) {
  // Обычное перечисление в поясняющем абзаце не обязательно перечисляет значения.
  if (!required && !lines.some(line => bullet.test(line) && /`|\s—\s/u.test(line))) return []
  const labels = []
  for (let i = 0; i < lines.length; i++) {
    const point = bullet.exec(lines[i])
    if (!point) continue
    if (!labels.length && gapRule && lines[i - 1] !== '') block.issue(gapRule, 'Отдели список от назначения пустой строкой.')
    if (!lines[i].startsWith(' '.repeat(indent) + '- ')) block.issue('1.4', 'Проверь дефис и отступ пункта списка.')
    let content = point[2]
    while (lines[i + 1] && !bullet.test(lines[i + 1])) {
      const next = lines[++i]
      if (!next.startsWith(' '.repeat(indent + 2)) || /^\s/.test(next.slice(indent + 2))) {
        block.issue('1.6', 'Выровняй продолжение по началу текста пункта.')
      }
      content += ' ' + next.trim()
    }
    const label = /^(.+?)\s+—\s+\S/u.exec(content)?.[1]
    if (!label) block.issue('1.4', 'После значения поставь тире и поясни его смысл.')
    labels.push(label ?? '')
  }
  return labels
}

function simpleString(token) {
  if (token && !/[\\`]/.test(token)) return token.slice(1, -1)
}

// Только явно видимые литералы: не раскрываем ссылки на типы и не отождествляем строку '1' с числом 1.
function literalSet(ty) {
  const values = new Map()
  function collect(part) {
    part = unparen(part)
    if (!part) return false
    if (part.kind === 'TS_UNION_TYPE') return part.types.every(collect)
    let names
    switch (part.kind) {
      case 'TS_BOOLEAN_TYPE': names = ['true', 'false']; break
      case 'TS_BOOLEAN_LITERAL_TYPE': names = [part.literal]; break
      case 'TS_NUMBER_LITERAL_TYPE':
        if (!part.literalToken) return false
        names = [String((part.minusToken ? -1 : 1) * Number(part.literalToken.replaceAll('_', '')))]; break
      case 'TS_STRING_LITERAL_TYPE': names = [simpleString(part.literalToken)]; break
      case 'TS_NULL_LITERAL_TYPE': names = ['null']; break
      case 'TS_UNDEFINED_TYPE': names = ['undefined']; break
      default: return false
    }
    const string = part.kind === 'TS_STRING_LITERAL_TYPE'
    for (const name of names) {
      if (!name || (values.has(name) && values.get(name) !== string)) return false
      values.set(name, string)
    }
    return true
  }
  return collect(ty) ? values : undefined
}

function checkLabels(block, labels, values, rule) {
  if (!values || !labels.length) return
  const used = new Set()
  let explicit = true
  for (const label of labels) {
    const tokens = [...label.matchAll(/`([^`]+)`/g)]
    if (!tokens.length && values.get(label)) block.issue('1.6', `Выдели ${label} обратными кавычками.`)
    if (!tokens.length || label.replace(/`[^`]+`/g, '').replace(/(?:или|и|[,/\s])/gu, '')) explicit = false
    for (const [, token] of tokens) {
      const bare = token.replace(/^(['"])(.*)\1$/u, '$2')
      if (bare !== token && !values.has(token) && values.get(bare)) block.issue('1.6', `Напиши \`${bare}\` без дополнительных кавычек.`)
      // Если метка дана своими словами или в другом числовом представлении, не угадываем значение.
      if (!values.has(token)) explicit = false
      used.add(token)
    }
  }
  if (explicit) for (const name of values.keys()) {
    if (!used.has(name)) { block.issue(rule, `В списке литералов не описан вариант \`${name}\`.`); break }
  }
}

function bindingKey(prop) {
  const member = prop.member
  const key = member?.kind === 'JS_LITERAL_MEMBER_NAME' ? member.value?.replace(/^(['"])(.*)\1$/u, '$2') : prop.identifier?.nameToken
  return key && identifier.test(key) ? key : undefined
}

function defaultMatches(init, value) {
  if (value === undefined) return false
  if (init.kind === 'JS_STRING_LITERAL_EXPRESSION') {
    const expected = simpleString(init.valueToken)
    return expected === undefined || value === expected || /^(['"])[\s\S]*\1$/u.test(value) && simpleString(value) === expected
  }
  if (init.kind === 'JS_NUMBER_LITERAL_EXPRESSION' && init.valueToken) {
    return Number(value.replaceAll('_', '')) === Number(init.valueToken.replaceAll('_', ''))
  }
  if (init.kind === 'JS_NULL_LITERAL_EXPRESSION') return value === 'null'
  if (init.kind === 'JS_BOOLEAN_LITERAL_EXPRESSION') return value === init.valueToken
  return true // Для выражения проверяем запись [name=value], не вычисляем значение.
}

function checkParams(block, fn, tags) {
  const list = fn.parameters
  const params = (list?.items ?? list?.parameters ?? (list ? [list] : fn.parameter ? [fn.parameter] : []))
    .filter(p => p.kind !== 'TS_THIS_PARAMETER')
  const seen = new Set()
  let index = 0
  for (const item of params) {
    const param = item.formalParameter ?? item
    const binding = param.binding ?? param
    const name = binding.nameToken
    const object = binding.kind === 'JS_OBJECT_BINDING_PATTERN', array = binding.kind === 'JS_ARRAY_BINDING_PATTERN'
    if (!name && !object && !array) return // Нераспознанная сигнатура не даёт основания для замечания.
    const tag = tags[index++]
    if (!tag || !identifier.test(tag.path) || (name && tag.path !== name) || seen.has(tag.path)) {
      block.issue('2.3.1', name ? `В порядке сигнатуры ожидается @param ${name}.` : 'Опиши весь аргумент одним @param со смысловым именем.')
      return
    }
    seen.add(tag.path)
    const init = param.initializer?.expression
    if ((param.questionMarkToken || init) && !tag.optional) block.issue('2.3.4', `Для необязательного аргумента используй [${tag.path}].`)
    else if (!param.questionMarkToken && !init && tag.optional && param.kind !== 'JS_REST_PARAMETER') block.issue('2.3.5', `Аргумент ${tag.path} обязателен: убери квадратные скобки.`)
    if (init && !defaultMatches(init, tag.fallback)) block.issue('2.3.4', `Укажи значение по умолчанию в [${tag.path}=значение].`)
    const ty = unparen(param.typeAnnotation?.ty)
    const labels = caseList(block, tag.lines, 2)
    checkLabels(block, labels, literalSet(ty), '2.3.3')
    const fields = []
    const shape = ty?.kind === 'TS_TYPE_OPERATOR_TYPE' && ty.operatorToken === 'readonly' ? unparen(ty.ty) : ty
    const arrayArg = array || ['TS_ARRAY_TYPE', 'TS_TUPLE_TYPE'].includes(shape?.kind)
    const plainFields = shape?.kind === 'TS_OBJECT_TYPE' && shape.members.every(m => m.kind === 'TS_PROPERTY_SIGNATURE_TYPE_MEMBER' && m.name?.kind === 'JS_LITERAL_MEMBER_NAME')
      ? shape.members : undefined
    while (tags[index]?.path.startsWith(tag.path + '.')) {
      const field = tags[index++]
      const key = field.path.slice(tag.path.length + 1)
      const member = plainFields?.find(m => m.name.value?.replace(/^(['"])(.*)\1$/u, '$2') === key)
      if (arrayArg || /^TS_(?:BOOLEAN|NUMBER|STRING)_TYPE$/.test(ty?.kind) || !identifier.test(key) || fields.includes(key) || (plainFields && !member)) {
        block.issue(arrayArg ? '2.3.7' : '2.3.6', 'Проверь путь поля: отдельные теги допустимы только для полей первого уровня объекта.')
      }
      fields.push(key)
      checkLabels(block, caseList(block, field.lines, 2), literalSet(member?.typeAnnotation?.ty), '2.3.3')
    }
    if (object) {
      const keys = binding.properties.map(bindingKey)
      if (keys.every(Boolean) && (keys.length !== fields.length || keys.some((key, i) => key !== fields[i]))) {
        block.issue('2.3.6', `После @param ${tag.path} опиши извлечённые поля по исходным именам и в порядке сигнатуры.`)
      }
    }
    if (array) {
      let previous = -1
      for (const label of labels) {
        const slot = /^`(\d+)`\s+\(`([^`]+)`\)$/u.exec(label)
        if (!slot) continue
        const index = Number(slot[1])
        if (index <= previous) block.issue('2.3.7', 'Описывай позиции кортежа один раз, в порядке записи.')
        previous = index
        const element = binding.elements[index]
        if (!element || element.kind === 'JS_ARRAY_HOLE' || (element.pattern?.nameToken && element.pattern.nameToken !== slot[2])) {
          block.issue('2.3.8', 'Сверь индекс с нуля и имя с деструктуризацией; пропущенная позиция тоже занимает место.')
        }
      }
    }
  }
  if (tags[index]) block.issue('2.3.1', `Лишний или повторный @param ${tags[index].path}.`)
}

function checkElement(owner, parent, member, index, last) {
  const role = roleOf(owner, member)
  if (!role) return
  const block = readDoc(owner)
  if (!block) {
    if (role.required) report(role.anchor, role.required, role.multi ? 'Добавь многострочный JSDoc над объявлением.' : 'Добавь JSDoc над полем или членом.')
    return
  }
  if (role.step) { block.issue('1.7', 'Шаг реализации поясняй через // или /* … */, не через JSDoc.'); return }
  checkSpacing(block, parent, index, last)
  const { multi, prose, params } = parseDoc(block)
  if (role.multi && !multi) block.issue(role.required, 'Используй многострочный JSDoc, даже если достаточно одной фразы.')
  if (role.fn) checkParams(block, role.fn, params)
  if (role.field || (role.alias && role.ty?.kind === 'TS_UNION_TYPE')) {
    const rule = role.alias ? '5.2.2' : '4.2.3'
    const values = literalSet(role.ty)
    const labels = caseList(block, prose, 0, rule, !!(role.alias && values))
    if (role.alias && values && !labels.length) block.issue(rule, 'Перечисли варианты объединения списком.')
    checkLabels(block, labels, values, rule)
  }
}

export const jsdocForReader = defineRule({
  query: ast('JS_MODULE', 'JS_SCRIPT', 'TS_DECLARATION_MODULE'),
  run(root, ctx) {
    if (ctx.sourceType.language.kind !== 'typescript') return
    if (typeof root.leadingTrivia !== 'function') {
      report(root, 'API', 'Сборка Biome не умеет читать JSDoc. Используй CLI из инструкции к профилю.')
      return
    }
    for (const list of root.descendants(lists)) {
      const members = list.kind.endsWith('_MEMBER_LIST'), parent = list.parent
      const nodes = list.children()
      for (const [i, owner] of nodes.entries()) checkElement(owner, parent, members, i, i + 1 === nodes.length)
    }
  }
})
