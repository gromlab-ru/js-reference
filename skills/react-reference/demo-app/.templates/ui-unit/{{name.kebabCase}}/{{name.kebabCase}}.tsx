import cl from 'clsx'
import type { ReactElement } from 'react'
import type { {{name.pascalCase}}Props } from './types/{{name.kebabCase}}-props.type'
import styles from './styles/{{name.kebabCase}}.module.css'

/**
 * Отображает переданное содержимое в блоке со стилями `{{name.pascalCase}}`.
 *
 * @param props - Содержимое и атрибуты корневого блока.
 */
export const {{name.pascalCase}} = (props: {{name.pascalCase}}Props): ReactElement => {
  const { children, className, ...rootAttrs } = props

  return (
    <div {...rootAttrs} className={cl(styles.root, className)}>
      {children}
    </div>
  )
}
