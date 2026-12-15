import type { ReactNode } from 'react'
import type { Institution, VerificationStatus } from '../world/types'
import { useVerification, VERIFICATION_LABELS } from '../world/verify'
import styles from './VerificationBadge.module.css'

const SEAL =
  'M8 .4L9.7 1.8L11.8 1.4L12.5 3.5L14.6 4.2L14.2 6.3L15.6 8L14.2 9.7L14.6 11.8L12.5 12.5L11.8 14.6L9.7 14.2L8 15.6L6.3 14.2L4.2 14.6L3.5 12.5L1.4 11.8L1.8 9.7L.4 8L1.8 6.3L1.4 4.2L3.5 3.5L4.2 1.4L6.3 1.8Z'

/** One icon per status, drawn in the text colour. */
const ICONS: Record<VerificationStatus, ReactNode> = {
  verified: (
    <>
      <path d={SEAL} />
      <path d="M5.2 8.2l1.9 1.9 3.7-3.9" />
    </>
  ),
  'needs-fixes': (
    <>
      <path d="M8 1.6L15 14H1z" />
      <path d="M8 6v3.6M8 11.6v.1" />
    </>
  ),
  unconfirmed: (
    <>
      <circle cx="8" cy="8" r="7" />
      <path d="M6 6.2a2 2 0 113 1.7c-.7.4-1 .8-1 1.5M8 11.7v.1" />
    </>
  ),
  checking: (
    <>
      <circle cx="8" cy="8" r="7" />
      <path className={styles.hand} d="M8 4v4l2.6 1.6" />
    </>
  ),
}

/**
 * The pill of a status: icon, then the label, which is what is read; icon and colour only repeat it.
 * Compact shows the icon alone, for tight lines like a cause card; the label is still read, and shown on hover.
 */
export function VerificationMark({ status, compact = false }: { status: VerificationStatus; compact?: boolean }) {
  const { label } = VERIFICATION_LABELS[status]
  return (
    <span className={`${styles.badge} ${styles[status]} ${compact ? styles.compact : ''}`} title={compact ? label : undefined}>
      <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        {ICONS[status]}
      </svg>
      {compact ? <span className="visually-hidden">{label}</span> : label}
    </span>
  )
}

/** Whether an institution is verified. */
export function VerificationBadge({ institution, compact }: { institution: Institution; compact?: boolean }) {
  return <VerificationMark status={useVerification(institution).status} compact={compact} />
}
