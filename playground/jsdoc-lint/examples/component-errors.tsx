/**
 * Подпись посылки.
 */
interface Props {
  // Ожидается: 4.2.1
  recipient: string
}

// Ожидается: 2.3.6
/**
 * Показывает имя получателя посылки.
 *
 * @param props - Данные для подписи.
 * @param props.name - Имя получателя.
 */
export const Ticket = ({ recipient: name }: Props) => <span>{name}</span>
