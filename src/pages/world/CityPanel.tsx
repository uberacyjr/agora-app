import { Avatar } from '../../ui/Avatar'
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
  const people = allPeople.filter((p) => p.cityId === city.id)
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
      {people.length === 0 && <p className={styles.nobody}>No coworkers here yet.</p>}
      {people.length > 0 && (
        <ul className={styles.people}>
          {people.map((p) => (
            <li key={p.id} className={styles.person}>
              <Avatar avatar={p.avatar} name={p.name} />
              <strong>{p.name}</strong>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
