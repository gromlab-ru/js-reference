import type { ReactNode } from 'react'

/**
 * Способ получения посылки.
 */
export enum Delivery {
  /** Доставка по адресу. */
  Courier = 'courier',

  /** Выдача в пункте. */
  Pickup = 'pickup'
}

/**
 * Параметры этикетки выдачи.
 */
interface LabelProps {
  /** Имя получателя. */
  recipient: string

  /**
   * На какой стороне посылки закрепить этикетку.
   *
   * - `front` — на лицевой стороне.
   * - `back` — на обратной стороне.
   */
  side: 'front' | 'back'
}

/** Сторона посылки, для которой печатают образец. */
const SAMPLE_SIDE = 'front'

/**
 * Начальные значения для образца этикетки.
 */
export const sample = {
  /** Образец адресован оператору. */
  recipient: 'Оператор',

  /** Образец печатают для лицевой стороны. */
  side: SAMPLE_SIDE
} as const

/**
 * Очередь этикеток на печать.
 */
export class PrintQueue {
  /** Имена получателей в порядке печати. */
  names: string[] = []

  /**
   * Добавляет получателя в конец очереди.
   *
   * @param recipient - Имя для этикетки.
   * @param [copies=1] - Сколько одинаковых этикеток напечатать.
   */
  add(recipient: string, copies = 1) {
    for (let i = 0; i < copies; i++) this.names.push(recipient)
  }
}

/**
 * Показывает имя получателя на этикетке.
 *
 * @param props - Данные этикетки:
 *   - Для лицевой стороны — имя в рамке,
 *     чтобы отличить его от адреса.
 *   - Для обратной стороны — только имя.
 */
export function Label(props: LabelProps): ReactNode {
  return props.side === 'front' ? <b>{props.recipient}</b> : <span>{props.recipient}</span>
}
