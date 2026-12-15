import type { ReactNode } from 'react'
import type { City } from '../world/types'
import styles from './Field.module.css'

/** A label, its control (give it `fieldA11y(name, problem)` from ./fieldProps), and the problem to fix beside it. */
export function Field({ name, label, problem, children }: { name: string; label: ReactNode; problem?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children}
      <p id={`${name}-error`} className={styles.error}>
        {problem}
      </p>
    </div>
  )
}

/** The cities the map knows, by continent, as options of a select. */
export function CityOptions({ cities }: { cities: City[] }) {
  const continents = [...new Set(cities.map((c) => c.continent))].sort()
  return continents.map((continent) => (
    <optgroup key={continent} label={continent}>
      {cities
        .filter((c) => c.continent === continent)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}, {c.country}
          </option>
        ))}
    </optgroup>
  ))
}
