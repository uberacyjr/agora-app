import { TENURE_TIERS, tenure } from '../world/tenure'
import type { JoinDate } from '../world/types'
import styles from './TenureBadge.module.css'

/** Tenure tier for a join date, e.g. "Bronze laurel · 4 years". */
export function TenureBadge({ joined }: { joined: JoinDate }) {
  const { tier, label } = tenure(joined)
  const tierLabel = TENURE_TIERS.find((t) => t.id === tier)!.label
  return (
    <span className={`${styles.badge} ${styles[tier]}`}>
      {tier !== 'new' && <Laurel />}
      {tierLabel}
      <span className={styles.time}>· {label}</span>
    </span>
  )
}

function Laurel() {
  return (
    <svg className={styles.laurel} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 21c-4.5-1-8-5-8-10 0-2 .5-4 1.5-5.5l1 .6C5.6 7.6 5.2 9.3 5.2 11c0 4.2 2.9 7.6 6.8 8.7zm0 0c4.5-1 8-5 8-10 0-2-.5-4-1.5-5.5l-1 .6c.9 1.5 1.3 3.2 1.3 4.9 0 4.2-2.9 7.6-6.8 8.7zM6 9.5c1.5-.2 2.6.7 2.8 2-1.5.2-2.6-.7-2.8-2zm.8 4c1.5-.4 2.7.4 3.1 1.7-1.5.4-2.7-.4-3.1-1.7zM5.5 6c1.3-.6 2.6 0 3.1 1.2-1.3.6-2.6 0-3.1-1.2zM18 9.5c-1.5-.2-2.6.7-2.8 2 1.5.2 2.6-.7 2.8-2zm-.8 4c-1.5-.4-2.7.4-3.1 1.7 1.5.4 2.7-.4 3.1-1.7zM18.5 6c-1.3-.6-2.6 0-3.1 1.2 1.3.6 2.6 0 3.1-1.2z"
      />
    </svg>
  )
}
