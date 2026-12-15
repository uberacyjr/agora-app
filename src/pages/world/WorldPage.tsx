import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Ticker } from '../../touches/Ticker'
import { DEMO } from '../../world/demo'
import { useWorld } from '../../world/store'
import { CityPanel } from './CityPanel'
import {
  BORDERS_PATH, CITY_POSITIONS, GRATICULE_PATH, LABEL_SIDES, LAND_PATH, MAP_HEIGHT, MAP_TOP, MAP_WIDTH, cityGiving, givingTotals, isNight,
} from './map'
import styles from './WorldPage.module.css'

const showMine = (el: HTMLElement | null) => el?.scrollIntoView({ inline: 'center', block: 'nearest' })

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function WorldPage() {
  const cities = useWorld((s) => s.cities)
  const causes = useWorld((s) => s.causes)
  const institutions = useWorld((s) => s.institutions)
  const panelRef = useRef<HTMLElement>(null)
  // Bumped on click or Enter, so the panel takes the focus; tabbing past a city only opens it.
  const [openedAt, setOpenedAt] = useState(0)
  const myCityId = useWorld((s) => s.me?.cityId)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const clock = useWorld((s) => s.clock)
  // Real time, not the store clock, which falls behind while the tab is in the background;
  // but the demo always shows the same hour.
  const now = DEMO ? clock : undefined
  const selected = cities.find((c) => c.id === selectedId)
  const totals = givingTotals(causes)
  const remote = causes.filter((c) => !c.cityId)

  useEffect(() => {
    if (openedAt) panelRef.current?.focus()
  }, [openedAt])

  useEffect(() => {
    if (!selectedId) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelectedId(null)
    const onPointer = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-city-ui]')) setSelectedId(null)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [selectedId])

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>What we have given back together</h1>
        <dl className={styles.totals}>
          {(
            [
              ['Causes done', totals.causesDone],
              ['People who supported one', totals.people],
              ['Institutions helped', totals.institutionsHelped],
              ['Cities reached', totals.citiesReached],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value.toLocaleString('en')}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.sample}>Sample figures, plus what you do in this browser.</p>
      </header>
      <Ticker />
      <ul className={styles.legend} aria-label="Legend">
        <li>
          <span className={`${styles.key} ${styles.keyNeeds}`} aria-hidden="true" /> Ring: causes need help
        </li>
        <li>
          <span className={`${styles.key} ${styles.keyDone}`} aria-hidden="true">
            ✦
          </span>{' '}
          Star: causes done together
        </li>
        <li>
          <span className={`${styles.key} ${styles.keyInstitution}`} aria-hidden="true" /> Bright light: an institution
        </li>
        <li>
          <span className={`${styles.key} ${styles.keyQuiet}`} aria-hidden="true" /> Faint light: no causes yet
        </li>
      </ul>
      {remote.length > 0 && (
        <p className={styles.remote}>
          Remote causes:{' '}
          {remote.map((c, i) => (
            <span key={c.id}>
              {i > 0 && ' · '}
              <Link to={`/square?cause=${c.id}`}>{c.title}</Link>
              {c.state === 'done' && ' ✦'}
            </span>
          ))}
        </p>
      )}
      <div className={styles.frame}>
        <div className={styles.map} style={{ '--aspect': MAP_WIDTH / MAP_HEIGHT } as CSSProperties}>
          <svg className={styles.geography} viewBox={`0 ${MAP_TOP} ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
            <path className={styles.graticule} d={GRATICULE_PATH} />
            <path className={styles.land} d={LAND_PATH} />
            <path className={styles.borders} d={BORDERS_PATH} />
          </svg>
          {cities.map((city, i) => {
            const { left, top } = CITY_POSITIONS.get(city.id)!
            const night = isNight(city.timezone, now)
            const giving = cityGiving(city.id, causes, institutions)
            const marked = giving.institutions.length > 0
            const isMine = city.id === myCityId
            const facts = [
              giving.needing > 0 && `${plural(giving.needing, 'cause needs', 'causes need')} help`,
              giving.done > 0 && `${plural(giving.done, 'cause', 'causes')} done`,
              marked && !giving.needing && !giving.done && plural(giving.institutions.length, 'institution', 'institutions'),
            ].filter(Boolean)
            return (
              <button
                key={city.id}
                // On phones the map is wider than the screen: start with my city in view.
                ref={isMine ? showMine : undefined}
                type="button"
                className={[
                  styles.city,
                  night && styles.night,
                  marked ? styles.marked : styles.quiet,
                  giving.needing > 0 && styles.needs,
                  giving.done > 0 && styles.done,
                  isMine && styles.mine,
                  city.id === selectedId && styles.selected,
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ left: `${left}%`, top: `${top}%` }}
                aria-label={[`${city.name}${isMine ? ' · Your city' : ''}, ${city.country}`, ...facts].join(' · ')}
                data-city-ui
                onFocus={() => setSelectedId(city.id)}
                onClick={() => {
                  setSelectedId(city.id)
                  setOpenedAt(Date.now())
                }}
              >
                <span className={styles.light}>
                  {/* Spread out so the lights never pulse in unison. */}
                  <span className={styles.halo} style={{ animationDelay: `${(i * -1.7) % 5}s` }} />
                </span>
                {giving.done > 0 && (
                  <span className={styles.star} aria-hidden="true">
                    ✦
                  </span>
                )}
                <span className={`${styles.label} ${styles[LABEL_SIDES.get(city.id)!]}`}>
                  {city.name}
                  {isMine && <span className={styles.yours}> · Your city</span>}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      {selected && (
        <CityPanel
          ref={panelRef}
          city={selected}
          now={now}
          isMine={selected.id === myCityId}
          side={CITY_POSITIONS.get(selected.id)!.left > 50 ? 'left' : 'right'}
          onClose={() => setSelectedId(null)}
        />
      )}
    </main>
  )
}
