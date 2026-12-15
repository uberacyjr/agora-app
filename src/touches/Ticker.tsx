import { useLayoutEffect, useRef } from 'react'
import { useWorld } from '../world/store'
import { eventSentence } from './sentences'
import styles from './Ticker.module.css'

/** More than fit on one line; the rest fades out at the edge. */
const SHOWN = 10

/** One line of recent events, newest first; each new one glides the others along. */
export function Ticker() {
  const events = useWorld((s) => s.events)
  const people = useWorld((s) => s.people)
  const cities = useWorld((s) => s.cities)
  const causes = useWorld((s) => s.causes)
  const listRef = useRef<HTMLUListElement>(null)
  const newestRef = useRef<HTMLLIElement>(null)

  useLayoutEffect(() => {
    const list = listRef.current!
    const previous = newestRef.current
    newestRef.current = list.querySelector('li')
    // Nothing to glide on the first render, or when the previous newest is already gone.
    if (!previous?.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const glide = list.animate([{ transform: `translateX(${-previous.offsetLeft}px)` }, { transform: 'none' }], {
      duration: 900,
      easing: 'ease-in-out',
    })
    return () => glide.cancel()
  }, [events])

  return (
    <section className={styles.ticker} aria-label="Happening now">
      <ul ref={listRef} className={styles.list}>
        {events.length === 0 && <li>The day is waking up. Coworkers supporting causes will pass by here.</li>}
        {events.slice(0, SHOWN).map((event) => {
          const person = people.find((p) => p.id === event.personId)!
          const city = cities.find((c) => c.id === person.cityId)!
          return <li key={event.id}>{eventSentence(person, city, causes.find((c) => c.id === event.causeId)!)}</li>
        })}
      </ul>
    </section>
  )
}
