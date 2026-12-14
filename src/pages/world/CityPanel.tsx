import { Avatar } from '../../ui/Avatar'
import { MOODS } from '../../world/catalog'
import { statusOf } from '../../world/status'
import { useWorld } from '../../world/store'
import type { City } from '../../world/types'
import styles from './CityPanel.module.css'
import { localTime } from './map'

interface CityPanelProps {
  city: City
  /** Defaults to the real time. */
  now?: number
  isMine: boolean
  side: 'left' | 'right'
  onClose: () => void
}

export function CityPanel({ city, now, isMine, side, onClose }: CityPanelProps) {
  const allPeople = useWorld((s) => s.people)
  const people = allPeople.filter((p) => p.cityId === city.id && p.status !== 'away')
  return (
    <aside className={`${styles.panel} ${styles[side]}`} aria-label={`${city.name}, ${city.country}`} data-city-ui>
      <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
        ×
      </button>
      <h2 className={styles.name}>{city.name}</h2>
      <p className={styles.country}>
        {city.country}
        {isMine && <span className={styles.mine}>Your city</span>}
      </p>
      <dl className={styles.facts}>
        <div>
          <dt>Local time</dt>
          <dd>{localTime(city.timezone, now)}</dd>
        </div>
        <div>
          <dt>Working now</dt>
          <dd className={styles.count}>{city.count.toLocaleString('en')}</dd>
        </div>
      </dl>
      {people.length === 0 && <p className={styles.nobody}>No familiar faces online here right now.</p>}
      {people.length > 0 && (
        <ul className={styles.people}>
          {people.map((p) => {
            const mood = MOODS.find((m) => m.id === p.mood)!
            const status = statusOf(p.status)
            return (
              <li key={p.id} className={styles.person}>
                <Avatar avatar={p.avatar} name={p.name} />
                <div>
                  <strong>{p.name}</strong>
                  <span className={styles.status}>
                    {status.emoji} {status.label}
                  </span>
                  <span className={styles.mood}>
                    {mood.emoji} {mood.label}
                  </span>
                  <div className={styles.task}>{p.task}</div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}
