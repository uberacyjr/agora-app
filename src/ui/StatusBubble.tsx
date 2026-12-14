import type { ReactNode } from 'react'
import styles from './StatusBubble.module.css'

/** Speech-bubble shell above an avatar; screens decide what goes inside. */
export function StatusBubble({ children }: { children: ReactNode }) {
  return <div className={styles.bubble}>{children}</div>
}
