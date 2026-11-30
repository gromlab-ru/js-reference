interface Props {
  /** Получатель, указанный на посылке. */
  recipient: string
  // Ожидается: 3.1.1
  desk: number
}

// Ожидается: 1.4
/** Показывает, к какой стойке подойти получателю. */
export const Ticket = ({ recipient, desk }: Props) => <span>{recipient}: {desk}</span>

// Добавь JSDoc над desk в соседнем Props: оба замечания исчезнут.
// Один абзац в шапке Ticket исправит только 1.4. См. components.tsx.
