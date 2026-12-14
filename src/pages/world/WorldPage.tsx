import { useEffect, useState, type CSSProperties } from 'react'
import { Ticker } from '../../touches/Ticker'
import { DEMO } from '../../world/demo'
import { useWorld } from '../../world/store'
import { CityPanel } from './CityPanel'
import { LiveCounter } from './LiveCounter'
import { BORDERS_PATH, CITY_POSITIONS, GRATICULE_PATH, LABEL_SIDES, LAND_PATH, MAP_HEIGHT, MAP_TOP, MAP_WIDTH, isNight, light } from './map'
import styles from './WorldPage.module.css'

const showMine = (el: HTMLElement | null) => el?.scrollIntoView({ inline: 'center', block: 'nearest' })

export function WorldPage() {
  const cities = useWorld((s) => s.cities)
  const myCityId = useWorld((s) => s.me?.cityId)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const clock = useWorld((s) => s.clock)
  // Real time, not the store clock, which falls behind while the tab is in the background;
  // but the demo always shows the same hour.
  const now = DEMO ? clock : undefined
  const selected = cities.find((c) => c.id === selectedId)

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
      <LiveCounter />
      <Ticker />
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
            const { scale, opacity } = light(city.count, night)
            const isMine = city.id === myCityId
            return (
              <button
                key={city.id}
                // On phones the map is wider than the screen: start with my city in view.
                ref={isMine ? showMine : undefined}
                type="button"
                className={[styles.city, night && styles.night, isMine && styles.mine, city.id === selectedId && styles.selected]
                  .filter(Boolean)
                  .join(' ')}
                style={{ left: `${left}%`, top: `${top}%` }}
                aria-label={`${city.name}${isMine ? ' · Your city' : ''}, ${city.country}`}
                data-city-ui
                onFocus={() => setSelectedId(city.id)}
                onClick={() => setSelectedId(city.id)}
              >
                <span className={styles.light} style={{ transform: `scale(${scale})`, opacity }}>
                  {/* Spread out so the lights never pulse in unison. */}
                  <span className={styles.halo} style={{ animationDelay: `${(i * -1.7) % 5}s` }} />
                </span>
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
