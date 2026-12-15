import type { ReactNode } from 'react'
import styles from './Field.module.css'

/** Classes for a form's controls: `input` (input, select, textarea), `group` (a fieldset) and `error`. */
export { styles as fieldStyles }

/** Props for the control of field `name`: its id, and aria-invalid / aria-describedby so its problem is announced. */
export const fieldA11y = (name: string, problem: ReactNode) => ({
  id: name,
  'aria-invalid': Boolean(problem),
  'aria-describedby': `${name}-error`,
})
