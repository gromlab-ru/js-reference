interface Props {
  /** Получатель, указанный на посылке. */
  recipient: string
  desk: number
}

// Ожидается: 1.4
/** Показывает, к какой стойке подойти получателю. */
export const Ticket = ({ recipient, desk }: Props) => <span>{recipient}: {desk}</span>

// Исправление — не добавлять отдельные сценарии применения. Достаточно подписать
// desk в соседнем Props или описать desk в шапке компонента. См. components.tsx.
