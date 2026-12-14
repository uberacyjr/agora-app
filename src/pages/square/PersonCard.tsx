import { ReactionBurst } from '../../touches/ReactionBurst'
import { sendReaction } from '../../touches/reactions'
import { firstName, REACTIONS } from '../../touches/sentences'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { Drawer } from '../../ui/Drawer'
import { TenureBadge } from '../../ui/TenureBadge'
import { ME, useWorld } from '../../world/store'
import { tenure } from '../../world/tenure'
import type { HobbyId, Person, ReactionId } from '../../world/types'
import styles from './PersonCard.module.css'
import { hobbyList, hobbyOf } from './square'
import { ZoneStatus } from './ZoneStatus'

interface PersonCardProps {
  person: Person
  /** Hobbies this person shares with me; empty on my own card. */
  shared: HobbyId[]
  onClose: () => void
}

export function PersonCard({ person, shared, onClose }: PersonCardProps) {
  const clock = useWorld((s) => s.clock)
  const city = useWorld((s) => s.cities.find((c) => c.id === person.cityId)!)
  const localTime = new Date(clock).toLocaleTimeString('en-GB', {
    timeZone: city.timezone,
    hour: '2-digit',
    minute: '2-digit',
  })
  const { year, month } = person.joined
  const since = new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

  return (
    <Drawer open onClose={onClose} title={person.name}>
      <div className={styles.intro}>
        <span className={styles.avatar}>
          <Avatar avatar={person.avatar} name={person.name} size="xl" />
          <ReactionBurst personId={person.id} />
        </span>
        <p>
          {city.name}, {city.country}
          <br />
          <span className={styles.muted}>{localTime} local time</span>
        </p>
      </div>

      {person.id !== ME && (
        <div className={styles.reactions}>
          {(Object.keys(REACTIONS) as ReactionId[]).map((id) => (
            <Button key={id} variant="secondary" size="sm" onClick={() => sendReaction(person, id)}>
              <span aria-hidden="true">{REACTIONS[id].emoji}</span> {REACTIONS[id].label}
            </Button>
          ))}
        </div>
      )}

      <section className={styles.section}>
        <h4>Right now</h4>
        <ZoneStatus person={person} />
        {person.id !== ME && person.status === 'busy' && (
          <p className={styles.muted}>{firstName(person)} is heads down for a while, and may wave back later.</p>
        )}
      </section>

      <section className={styles.section}>
        <h4>Time at the company</h4>
        <p>
          At the company since {since} · {tenure(person.joined).label}
        </p>
        <TenureBadge joined={person.joined} />
      </section>

      <section className={styles.section}>
        <h4>Hobbies</h4>
        {shared.length > 0 && <p className={styles.shared}>You both love {hobbyList(shared)}</p>}
        {person.hobbies.length === 0 && <p className={styles.muted}>No hobbies added yet.</p>}
        <div className={styles.hobbies}>
          {person.hobbies.map((id) => (
            <Chip key={id} label={hobbyOf(id).label} emoji={hobbyOf(id).emoji} selected={shared.includes(id)} />
          ))}
        </div>
      </section>
    </Drawer>
  )
}
