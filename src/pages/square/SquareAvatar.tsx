import { memo, useState, type TransitionEvent } from 'react'
import { ReactionBurst } from '../../touches/ReactionBurst'
import { Avatar } from '../../ui/Avatar'
import { StatusBubble } from '../../ui/StatusBubble'
import { statusOf } from '../../world/status'
import { ME } from '../../world/store'
import { tenure } from '../../world/tenure'
import type { Person } from '../../world/types'
import styles from './SquareAvatar.module.css'
import { ZoneStatus } from './ZoneStatus'

interface SquareAvatarProps {
  person: Person
  /** Where they stand, in cqw of the scene. */
  x: number
  y: number
  /** Shares at least one hobby with me. */
  affinity: boolean
  /** Whether they have the highlighted hobby; undefined when none is chosen. */
  highlighted?: boolean
  /** Whether the bubble says how long they have been there. */
  showTime?: boolean
  onOpen: (id: string) => void
}

export const SquareAvatar = memo(function SquareAvatar({
  person,
  x,
  y,
  affinity,
  highlighted,
  showTime,
  onOpen,
}: SquareAvatarProps) {
  const [walking, setWalking] = useState(false)
  const [bubble, setBubble] = useState(false)
  const isMe = person.id === ME
  const isNew = tenure(person.joined).tier === 'new'
  // React leaves propertyName off its own transitionstart event, hence nativeEvent.
  const onWalk = (walks: boolean) => (e: TransitionEvent) => {
    if (e.target === e.currentTarget && e.nativeEvent.propertyName === 'transform') setWalking(walks)
  }

  return (
    <div
      className={[
        styles.walker,
        person.zone === 'away' && styles.away,
        walking && styles.walking,
        isMe && styles.mine,
        bubble && styles.front,
        highlighted === true && styles.highlighted,
        highlighted === false && styles.dimmed,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ transform: `translate(${x}cqw, ${y}cqw) translate(-50%, -50%)` }}
      onTransitionStart={onWalk(true)}
      onTransitionEnd={onWalk(false)}
    >
      <button
        type="button"
        className={isMe ? `${styles.button} ${styles.me}` : styles.button}
        aria-label={[
          person.name,
          isMe && 'you',
          person.status === 'busy' && 'busy',
          isNew && 'new to the company',
          affinity && 'shares a hobby with you',
        ]
          .filter(Boolean)
          .join(', ')}
        aria-describedby={bubble ? `status-${person.id}` : undefined}
        onClick={() => onOpen(person.id)}
        onPointerEnter={() => setBubble(true)}
        onPointerLeave={() => setBubble(false)}
        // Keyboard focus only: closing the card returns the focus here after a click too.
        onFocus={(e) => setBubble(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setBubble(false)}
      >
        <Avatar avatar={person.avatar} name={person.name} />
        {person.status === 'busy' && <span className={styles.headphones}>{statusOf('busy').emoji}</span>}
        {isNew && <span className={styles.sprout}>🌱</span>}
        {affinity && <span className={styles.affinity}>♥</span>}
        {isMe && <span className={styles.you}>You</span>}
      </button>
      <ReactionBurst personId={person.id} />
      {bubble && (
        <div className={styles.bubble} id={`status-${person.id}`}>
          <StatusBubble>
            <strong>{person.name}</strong>
            <ZoneStatus person={person} showTime={showTime} />
          </StatusBubble>
        </div>
      )}
    </div>
  )
})
