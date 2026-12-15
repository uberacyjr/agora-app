import type { Institution } from '../world/types'
import { useVerification, VERIFICATION_LABELS } from '../world/verify'
import styles from './VerificationBadge.module.css'

/** Whether an institution is verified, in words; its colour and emoji only repeat them. */
export function VerificationBadge({ institution }: { institution: Institution }) {
  const { status } = useVerification(institution)
  const { label, emoji } = VERIFICATION_LABELS[status]
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span aria-hidden="true">{emoji}</span> {label}
    </span>
  )
}
