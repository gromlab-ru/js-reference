/**
 * Возвращает номера заявок в выбранном порядке.
 *
 * @param numbers - Номера заявок из журнала.
 * @param [order=asc] - Какой номер поставить первым:
 *   - `asc` — наименьший.
 *   - `desc` — наибольший.
 * @returns Новый список. Изменения в нём не меняют исходный список.
 */
export function listNumbers(numbers: number[], order: 'asc' | 'desc' = 'asc') {
  return [...numbers].sort((a, b) => order === 'desc' ? b - a : a - b)
}

// Ожидается: 2.3.1
/**
 * Формирует ключ заявки для журнала.
 *
 * `id`: номер заявки.
 */
export const requestKey = (id: number) => String(id)

// Ожидается: 2.3.4
/**
 * Ограничивает число заявок на экране.
 *
 * @param [limit=5] - Число видимых заявок.
 */
export const pageSize = (limit = 10) => limit

// Ожидается: 2.3.5
/**
 * Возвращает доступное число мест.
 *
 * @param [limit] - Верхняя граница; без ограничения доступны все места.
 */
export const slots = (limit: number | undefined) => limit ?? Infinity

// Ожидается: 2.3.3
/**
 * Выбирает первый или последний номер из очереди.
 *
 * @param order - С какого конца начать:
 *   - `asc` — с начала.
 */
export const startIndex = (order: 'asc' | 'desc') => order === 'asc' ? 0 : -1
