import { MOODS, ZONES } from '../../world/catalog'
import { useWorld } from '../../world/store'
import type { Person } from '../../world/types'
import { formatDuration } from './square'
import styles from './ZoneStatus.module.css'

/** Mood, task and live time in zone; reads the clock itself so avatars don't re-render every second. */
export function ZoneStatus({ person }: { person: Person }) {
  const clock = useWorld((s) => s.clock)
  const mood = MOODS.find((m) => m.id === person.mood)
  const zone = ZONES.find((z) => z.id === person.zone)!
  return (
    <>
      {mood && (
        <span className={styles.mood}>
          {mood.emoji} {mood.label}
        </span>
      )}
      <span className={styles.task}>{person.task}</span>
      <span className={styles.time}>
        {zone.label} · {formatDuration(clock - person.zoneSince)}
      </span>
    </>
  )
}
