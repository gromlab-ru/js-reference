interface BadgeProps {
  /** Имя получателя на этикетке. */
  name: string
  // Ожидается: 3.1.1
  priority: number
}

/**
 * Показывает этикетку получателя с номером очереди.
 *
 * @param priority - Место получателя в очереди на выдачу.
 */
export function Badge({ name: recipient, priority }: BadgeProps) {
  return <span>{priority}: {recipient}</span>
}

// Предыдущий тип не соседний: у следующего компонента нужны оба абзаца.
/**
 * Показывает получателя в очереди без оформления этикетки.
 *
 * `name`: имя получателя для оператора.
 *
 * `priority`: место в очереди на выдачу.
 */
export const QueueRow = ({ name, priority }: BadgeProps) => <li>{priority}: {name}</li>
