/** Режим просмотра истории поступлений. */
export interface HistorySettings {
  /** Идентификатор склада, на котором ведут журнал. */
  warehouseId: string

  /**
   * Изменение ответственного за журнал.
   *
   * - Строка — назначить пользователя с этим идентификатором.
   * - `null` — снять назначение.
   * - Поле отсутствует — оставить прежнего ответственного.
   */
  userId?: string | null
}

/**
 * Возвращает копию журнала в порядке просмотра.
 *
 * `entries`: отметки времени поступления.
 *
 * `order`: какое поступление показать первым.
 *   - `asc` или аргумент не передан — самое раннее
 *   - `desc` — самое позднее, независимо от порядка записей
 *     в исходном журнале
 */
export function history(entries: number[], order?: 'asc' | 'desc') {
  return [...entries].sort((a, b) => order === 'desc' ? b - a : a - b)
}

/**
 * Отбирает заявки за период, не включая правую границу.
 *
 * `arg1.entries`: журнал поступлений.
 *
 * `arg1.range`: начало и конец периода в минутах от начала смены.
 *
 * `arg2[0]`: `limit` — сколько заявок можно показать.
 */
export function select(
  { entries: times, range: [from, to] }: {
    /** Отметки времени поступления заявок. */
    entries: number[]
    /** Границы периода в минутах от начала смены. */
    range: [number, number]
  },
  [limit]: readonly [maxItems: number]
) {
  return times.filter(time => from <= time && time < to).slice(0, limit)
}

/**
 * Возвращает число поступлений до закрытия смены.
 *
 * `schedule`: отметки поступлений и минута закрытия.
 */
export function countBeforeClose(schedule: {
  /** Отметки времени поступления заявок. */
  times: number[]
  /** Минута закрытия с начала смены. */
  close: number
}) {
  const { times, close } = schedule
  let count = 0
  /**
   * Считаем только поступления до закрытия.
   *
   * Журнал отсортирован по времени: после закрытия поиск можно прекратить.
   */
  for (const time of times) {
    // В минуту закрытия заявки уже не принимают.
    if (time >= close) break
    count++
  }
  return count
}

/** Число мест в одной машине. */
export const CAPACITY = 12

export class Route {
  /**
   * Направление движения машины.
   *
   * - `out` — со склада в пункт выдачи.
   * - `back` — из пункта выдачи на склад.
   */
  direction: 'out' | 'back' = 'out'
}

// Плагин не требует JSDoc у функции.
export const twice = (n: number) => 2 * n
