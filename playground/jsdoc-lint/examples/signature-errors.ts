// Ожидается: 1.2
/** @see history */
export const LIMIT = 7

// Ожидается: 1.4
/**
 * Считает дни до доставки.
 *
 * `end`: день доставки.
 *
 * `start`: день отправки.
 */
export const days = (start: number, end: number) => end - start

// Ожидается: 1.4.1
/**
 * Возвращает подпись склада.
 * `id`: номер склада.
 */
export const warehouse = (id: number) => String(id)

// Ожидается: 1.5
/**
 * Выбирает направление сортировки.
 *
 * `order`: порядок записей.
 *   - `asc` — от ранних к поздним
 */
export const direction = (order: 'asc' | 'desc') => order === 'asc' ? 1 : -1

// Ожидается: 1.5.1
/** Возвращает число мест для заказа. */
export const slots = (limit?: number) => limit ?? 1

// Ожидается: 1.5.2
/**
 * Выбирает подпись направления.
 *
 * `order`: порядок записей.
 *   - `'asc'` — сначала ранние
 *   - `desc` — сначала поздние
 */
export const orderLabel = (order: 'asc' | 'desc') => order === 'asc' ? 'Ранние' : 'Поздние'

// Ожидается: 1.6
/**
 * Читает начало периода из настроек.
 *
 * `options.start`: первая минута.
 */
export function readStart(options: {
  /** Начало периода в минутах от начала смены. */
  start: number
}) {
  const { start } = options
  return start
}

// Ожидается: 1.6.1
/**
 * Возвращает начало периода.
 *
 * `range[0]`: начало периода.
 */
export const startOf = ({ range: [start] }: {
  /** Начало и конец периода в минутах от начала смены. */
  range: [number, number]
}) => start

// Ожидается: 1.6.2
/**
 * Возвращает идентификатор заявки с префиксом.
 *
 * `prefix`: префикс журнала.
 *
 * `id`: номер заявки.
 */
export const requestKey = (prefix: string, { id }: {
  /** Идентификатор заявки в журнале. */
  id: string
}) => prefix + id

// Ожидается: 1.6.3
/**
 * Возвращает номер получателя.
 *
 * `localId`: номер получателя.
 */
export const recipient = ({ id: localId }: {
  /** Номер получателя на этикетке. */
  id: number
}) => localId

// Ожидается: 1.6.4
/**
 * Возвращает первую границу периода.
 *
 * `[0]`: `start` — начало периода.
 */
export const beginning = ([from]: readonly [start: number]) => from
