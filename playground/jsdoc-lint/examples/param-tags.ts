/**
 * Возвращает номера заявок в выбранном порядке.
 *
 * `numbers`: номера заявок из журнала.
 *
 * @param order - Какой номер поставить первым.
 *   - `asc` или аргумент не передан — наименьший
 *   - `desc` — наибольший
 * @returns Новый список. Изменения в нём не меняют исходный список.
 */
export function listNumbers(numbers: number[], order?: 'asc' | 'desc') {
  return [...numbers].sort((a, b) => order === 'desc' ? b - a : a - b)
}

/**
 * Формирует ключ заявки для журнала.
 *
 * `id`: номер заявки.
 *
 * @param prefix - Код журнала в начале ключа.
 */
export function requestKey(prefix: string, id: number) {
  return `${prefix}-${id}`
}

// Ожидается: 1.4.3
/**
 * Возвращает номер заявки в виде строки.
 *
 * `id`: номер заявки в журнале.
 *
 * @param id - Номер заявки в журнале.
 */
export const formatId = (id: number) => String(id)

// Ожидается: 1.4.3
/**
 * Возвращает номер стойки в виде строки.
 *
 * @param desk -
 */
export const formatDesk = (desk: number) => String(desk)

// Ожидается: 1.4
/**
 * Возвращает номер заявки с кодом журнала.
 *
 * @param id - Номер заявки.
 * @param prefix - Код журнала.
 */
export const label = (prefix: string, id: number) => `${prefix}: ${id}`

// Ожидается: 1.5
/**
 * Выбирает нужный конец списка.
 *
 * @param order - С какого конца начать.
 *   - `asc` — с начала
 */
export const startIndex = (order: 'asc' | 'desc') => order === 'asc' ? 0 : -1
