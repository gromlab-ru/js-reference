// Ожидается: 2.1.1
export const twice = (n: number) => 2 * n

// Ожидается: 2.1.1
/** Очищает очередь. */
export function clearQueue() {}

// Ожидается: 2.3.1
/**
 * Считает дни до доставки.
 *
 * @param end - День доставки.
 * @param start - День отправки.
 */
export const days = (start: number, end: number) => end - start

// Ожидается: 2.3.1
/**
 * Возвращает подпись склада.
 *
 * @param id Номер склада.
 */
export const warehouse = (id: number) => String(id)

// Ожидается: 2.3.4
/**
 * Сколько заявок показать в истории.
 *
 * @param limit - Максимальное число заявок.
 */
export const visible = (limit?: number) => limit ?? 1

// Ожидается: 2.3.8
/**
 * Формирует подпись участника.
 *
 * @param participant - Данные для подписи:
 *   - `0` (`name`) — имя.
 *   - `1` (`age`) — возраст.
 */
export const label = ([name, , age]: [string, string, number]) => name + age
