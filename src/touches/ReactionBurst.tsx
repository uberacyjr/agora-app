import styles from './ReactionBurst.module.css'
import { useBurst } from './reactions'

/** The reaction I just sent, floating up from a person's avatar; place it in a positioned parent. */
export function ReactionBurst({ personId }: { personId: string }) {
  const burst = useBurst((s) => (s.burst?.personId === personId ? s.burst : null))
  if (!burst) return null
  return (
    <span key={burst.id} className={styles.burst} aria-hidden="true">
      {burst.emoji}
    </span>
  )
}
