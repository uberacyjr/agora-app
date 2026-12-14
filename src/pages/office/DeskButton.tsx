import { useState } from 'react'
import { StatusBubble } from '../../ui/StatusBubble'
import type { Person } from '../../world/types'
import { ZoneStatus } from '../square/ZoneStatus'
import styles from './DeskButton.module.css'
import type { DeskPlace } from './office'

interface DeskButtonProps {
  person: Person
  /** Where the desk is, in cqw of the floor. */
  x: number
  y: number
  side: DeskPlace['side']
  mine: boolean
  onClick: () => void
}

/** A desk to click: mine always, and that of anyone Away, which says whose it is. */
export function DeskButton({ person, x, y, side, mine, onClick }: DeskButtonProps) {
  const [hovered, setHovered] = useState(false)
  const away = person.status === 'away'
  // Needs an id of its own: on their way out, their avatar's bubble can be open too.
  const bubble = away && hovered

  return (
    <div className={bubble ? `${styles.place} ${styles.front}` : styles.place} style={{ left: `${x}cqw`, top: `${y}cqw` }}>
      <button
        type="button"
        className={`${styles.desk} ${styles[side]}`}
        aria-label={mine ? 'Your desk' : `${person.name}’s desk, away`}
        aria-describedby={bubble ? `desk-status-${person.id}` : undefined}
        onClick={onClick}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        // Keyboard focus only, as on the avatars.
        onFocus={(e) => setHovered(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setHovered(false)}
      />
      {away && <span className={styles.moon}>🌙</span>}
      {mine && person.zone !== 'focus-hall' && <span className={styles.yours}>Your desk</span>}
      {bubble && (
        <div className={styles.bubble} id={`desk-status-${person.id}`}>
          <StatusBubble>
            <strong>{person.name}</strong>
            <ZoneStatus person={person} showTime={false} />
          </StatusBubble>
        </div>
      )}
    </div>
  )
}
