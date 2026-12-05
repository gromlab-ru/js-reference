/**
 * Надпись на этикетке получателя.
 */
interface BadgeProps {
  /** Имя получателя на этикетке. */
  name: string

  /** Номер стойки выдачи. */
  desk: number
}

/**
 * Показывает, к какой стойке подойти получателю.
 *
 * @param props - Данные для этикетки.
 * @param props.name - Кого приглашают к стойке.
 * @param props.desk - Где получить посылку.
 */
export function Badge({ name: recipient, desk }: BadgeProps) {
  return <span>{recipient}: {desk}</span>
}
