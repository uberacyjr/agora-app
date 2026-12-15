import type { CSSProperties } from 'react'
import styles from './Burst.module.css'

/** A short, warm burst of emoji; mount it with a new key to play it again. Hidden when reduced motion is on. */
export function Burst({ emoji }: { emoji: string[] }) {
  return (
    <span className={styles.burst} aria-hidden="true">
      {emoji.map((e, i) => (
        <span key={i} style={{ '--i': i, '--n': emoji.length } as CSSProperties}>
          {e}
        </span>
      ))}
    </span>
  )
}
