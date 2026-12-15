import { Link } from 'react-router-dom'
import { Avatar } from '../../ui/Avatar'
import { VerificationBadge } from '../../ui/VerificationBadge'
import { HELP_KINDS, HELPED } from '../../world/catalog'
import { ME, useWorld } from '../../world/store'
import type { Cause } from '../../world/types'
import { formatDay } from './board'
import styles from './CauseCard.module.css'

const FACES = 5

/** One cause on the board; the whole card opens its detail. */
export function CauseCard({ cause, to }: { cause: Cause; to: string }) {
  const institutions = useWorld((s) => s.institutions)
  const cities = useWorld((s) => s.cities)
  const people = useWorld((s) => s.people)
  const me = useWorld((s) => s.me)!
  const institution = institutions.find((i) => i.id === cause.institutionId)!
  const helped = HELPED.find((h) => h.id === institution.helps)!
  const kind = HELP_KINDS.find((k) => k.id === cause.kind)!
  const supporting = cause.supporters.includes(ME)
  const faces = cause.supporters.slice(0, FACES).map((id) => (id === ME ? { id, ...me, name: 'You' } : people.find((p) => p.id === id)!))

  return (
    <li className={`${styles.card} ${styles[cause.state]}`}>
      <p className={styles.tags}>
        <span>
          <span aria-hidden="true">{kind.emoji}</span> {kind.label}
        </span>
        {cause.state === 'full' && <span className={styles.badge}>Full</span>}
        {cause.state === 'done' && <span className={styles.badge}>Done</span>}
        {supporting && cause.state !== 'done' && <span className={styles.mine}>You’re in</span>}
      </p>
      <h3 className={styles.title}>
        <Link to={to} className={styles.link}>
          {cause.title}
        </Link>
      </h3>
      <p className={styles.institution}>
        {institution.name} <VerificationBadge institution={institution} compact />
        <span className={styles.muted}>
          {' '}
          · <span aria-hidden="true">{helped.emoji}</span> {helped.label}
        </span>
      </p>
      <p className={styles.muted}>
        <span aria-hidden="true">📍</span> {cause.cityId ? cities.find((c) => c.id === cause.cityId)!.name : 'Remote'} ·{' '}
        <span aria-hidden="true">📅</span> {formatDay(cause.date)}
      </p>
      <div className={styles.support}>
        <span className={styles.faces} aria-hidden="true">
          {faces.map((p) => (
            <Avatar key={p.id} avatar={p.avatar} name={p.name} size="sm" />
          ))}
          {cause.supporters.length > FACES && <span className={styles.more}>+{cause.supporters.length - FACES}</span>}
        </span>
        <span>
          <strong>{cause.supporters.length}</strong> of {cause.needed} {cause.state === 'done' ? 'helped' : 'supporting'}
        </span>
      </div>
      <span className={styles.bar} aria-hidden="true">
        <span style={{ width: `${(cause.supporters.length / cause.needed) * 100}%` }} />
      </span>
    </li>
  )
}
