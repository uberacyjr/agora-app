import { MOODS, ZONES } from '../../world/catalog'
import { statusOf } from '../../world/status'
import { useWorld } from '../../world/store'
import type { Person } from '../../world/types'
import { formatDuration } from './square'
import styles from './ZoneStatus.module.css'

/** Status, mood, task and, unless `showTime` is off, live time in zone (none when Away); reads the clock itself so avatars don't re-render every second. */
export function ZoneStatus({ person, showTime = true }: { person: Person; showTime?: boolean }) {
  const clock = useWorld((s) => s.clock)
  const mood = MOODS.find((m) => m.id === person.mood)
  const status = statusOf(person.status)
  const zone = ZONES.find((z) => z.id === person.zone)!
  return (
    <>
      <span className={styles.status}>
        {status.emoji} {status.label}
      </span>
      {mood && (
        <span className={styles.mood}>
          {mood.emoji} {mood.label}
        </span>
      )}
      <span className={styles.task}>{person.task}</span>
      {showTime && person.status !== 'away' && (
        <span className={styles.time}>
          {zone.label} · {formatDuration(clock - person.zoneSince)}
        </span>
      )}
    </>
  )
}
