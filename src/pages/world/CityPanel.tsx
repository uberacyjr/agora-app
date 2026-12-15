import type { Ref } from 'react'
import { Link } from 'react-router-dom'
import { VerificationBadge } from '../../ui/VerificationBadge'
import { DEMO } from '../../world/demo'
import { useWorld } from '../../world/store'
import type { City } from '../../world/types'
import styles from './CityPanel.module.css'
import { cityGiving, localTime } from './map'

interface CityPanelProps {
  ref?: Ref<HTMLElement>
  city: City
  /** Defaults to the real time. */
  now?: number
  isMine: boolean
  side: 'left' | 'right'
  onClose: () => void
}

/** Keeps `?demo`, as the other pages do. */
const demo = DEMO ? '&demo' : ''

const STATE_LABELS = { open: 'Open', full: 'Full', done: 'Done ✦' }

export function CityPanel({ ref, city, now, isMine, side, onClose }: CityPanelProps) {
  const causes = useWorld((s) => s.causes)
  const institutions = useWorld((s) => s.institutions)
  const giving = cityGiving(city.id, causes, institutions)
  return (
    <aside
      ref={ref}
      tabIndex={-1}
      className={`${styles.panel} ${styles[side]}`}
      aria-label={`${city.name}, ${city.country}`}
      data-city-ui
    >
      <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
        ×
      </button>
      <h2 className={styles.name}>{city.name}</h2>
      <p className={styles.country}>
        {city.country}
        {isMine && <span className={styles.mine}>Your city</span>}
      </p>
      {giving.needing + giving.done === 0 && (
        <p className={styles.nobody}>
          No causes here yet. <Link to={`/causes${demo && '?demo'}`}>Propose one</Link>
        </p>
      )}
      {giving.institutions.length > 0 && (
        <ul className={styles.institutions}>
          {giving.institutions.map(({ institution, causes }) => (
            <li key={institution.id}>
              <Link className={styles.institution} to={`/institutions?institution=${institution.id}${demo}`}>
                {institution.name}
              </Link>{' '}
              <VerificationBadge institution={institution} />
              {causes.length > 0 && (
                <ul className={styles.causes}>
                  {causes.map((cause) => (
                    <li key={cause.id}>
                      <Link to={`/causes?cause=${cause.id}${demo}`}>{cause.title}</Link>
                      <span className={styles.meta}>
                        {STATE_LABELS[cause.state]} ·{' '}
                        {cause.state === 'done'
                          ? `${cause.supporters.length} supported it`
                          : `${cause.supporters.length} of ${cause.needed} support it`}
                      </span>
                      {cause.achieved && <span className={styles.achieved}>{cause.achieved}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      <dl className={styles.facts}>
        <div>
          <dt>Local time</dt>
          <dd>{localTime(city.timezone, now)}</dd>
        </div>
      </dl>
    </aside>
  )
}
