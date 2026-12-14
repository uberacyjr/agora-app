import { useState, type KeyboardEvent } from 'react'
import { cityNamed, searchCities } from './onboarding'
import styles from './WelcomePage.module.css'

interface CityPickerProps {
  query: string
  cityId: string | null
  invalid: boolean
  onChange: (query: string, cityId: string | null) => void
}

const optionId = (cityId: string) => `city-${cityId}`

/** Type-to-search over the cities the map knows: arrows move, Enter picks. */
export function CityPicker({ query, cityId, invalid, onChange }: CityPickerProps) {
  const [active, setActive] = useState(query ? 0 : -1)
  const matches = cityId ? [] : searchCities(query)

  const type = (text: string) => {
    setActive(text.trim() ? 0 : -1)
    onChange(text, cityNamed(text)?.id ?? null)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!matches.length) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(Math.max(active + (e.key === 'ArrowDown' ? 1 : -1), 0), matches.length - 1)
      setActive(next)
      document.getElementById(optionId(matches[next].id))?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      onChange(matches[active].name, matches[active].id)
    }
  }

  return (
    <>
      <input
        className={styles.input}
        role="combobox"
        aria-labelledby="step-title"
        aria-describedby="step-hint step-message"
        aria-invalid={invalid}
        aria-autocomplete="list"
        aria-expanded={matches.length > 0}
        aria-controls="city-list"
        aria-activedescendant={matches[active] && optionId(matches[active].id)}
        autoComplete="off"
        autoFocus
        placeholder="Start typing, like “lis”"
        value={query}
        onChange={(e) => type(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {cityId ? (
        <p className={styles.note} role="status">
          ✨ {query.trim()} will glow a little brighter with you there.
        </p>
      ) : matches.length ? (
        <ul id="city-list" role="listbox" aria-label="Cities" tabIndex={-1} className={styles.cities}>
          {matches.map((city, i) => (
            <li
              key={city.id}
              id={optionId(city.id)}
              role="option"
              aria-selected={i === active}
              className={i === active ? `${styles.city} ${styles.activeCity}` : styles.city}
              // Keeps the focus in the field, so Enter continues after a click.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onChange(city.name, city.id)}
            >
              {city.name} <span className={styles.country}>{city.country}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.note} role="status">
          That one isn’t on our map yet. Is there a bigger city nearby?
        </p>
      )}
    </>
  )
}
