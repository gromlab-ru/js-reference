import clsx from 'clsx'
import type { ReactElement } from 'react'
import type { {{name.pascalCase}}Props } from './types/{{name.kebabCase}}-props.type'
import styles from './styles/{{name.kebabCase}}.module.css'

/**
 * Показывает вложенное содержимое в блоке `{{name.pascalCase}}`.
 *
 * @param props - Содержимое блока и атрибуты его корневого элемента.
 */
export const {{name.pascalCase}} = (props: {{name.pascalCase}}Props): ReactElement => {
  const { children, className, ...rootAttrs } = props

  return (
    <div {...rootAttrs} className={clsx(styles.root, className)}>
      {children}
    </div>
  )
}
