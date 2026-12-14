import { useMemo, useState } from 'react'
import { Ticker } from '../../touches/Ticker'
import { statusOf } from '../../world/status'
import { ME, useWorld } from '../../world/store'
import type { HobbyId, Person } from '../../world/types'
import { HobbyHighlight } from './HobbyHighlight'
import { meAsPerson } from './me'
import { PersonCard } from './PersonCard'
import { placeOf, SCENE, sharedHobbies, SQUARE_ZONES } from './square'
import { SquareAvatar } from './SquareAvatar'
import { Fountain, SquareIllustration } from './SquareIllustration'
import styles from './SquarePage.module.css'

const UNIT = 100 / SCENE.width

export function SquarePage() {
  const people = useWorld((s) => s.people)
  const me = useWorld((s) => s.me)!
  const walkTo = useWorld((s) => s.walkTo)
  const [openId, setOpenId] = useState<string | null>(null)
  const [hobby, setHobby] = useState<HobbyId | null>(null)

  const everyone = useMemo(() => [meAsPerson(me), ...people.filter((p) => p.inMySquare)], [me, people])
  const here = everyone.filter((p) => p.zone !== 'away')
  const open = everyone.find((p) => p.id === openId)
  const sharedWithMe = (person: Person) => (person.id === ME ? [] : sharedHobbies(person, me.hobbies))

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>The Agora Square</h1>
          <p>
            {here.length} {here.length === 1 ? 'person is' : 'people are'} here now. Choose a zone to walk there.
          </p>
        </div>
        <HobbyHighlight
          mine={me.hobbies}
          chosen={hobby}
          count={here.filter((p) => hobby && p.hobbies.includes(hobby)).length}
          onChoose={setHobby}
        />
      </header>
      <div className={styles.ticker}>
        <Ticker />
      </div>

      <div className={styles.scroller}>
        <div className={styles.scene}>
          <SquareIllustration />
          {SQUARE_ZONES.map((zone) => {
            const count = here.filter((p) => p.zone === zone.id).length
            return (
              <button
                key={zone.id}
                type="button"
                className={styles.zone}
                aria-pressed={me.zone === zone.id}
                onClick={() => walkTo(zone.id)}
              >
                <span className={styles.plate}>
                  <span className={styles.name}>{zone.label}</span>
                  <span className={styles.meaning}>{zone.description}</span>
                  <span className={styles.count}>
                    {count} {count === 1 ? 'person' : 'people'} here
                  </span>
                </span>
              </button>
            )
          })}
          <Fountain />
          {everyone.map((person, i) => {
            const { x, y } = placeOf(i, person.zone)
            return (
              <SquareAvatar
                key={person.id}
                person={person}
                x={x * UNIT}
                y={y * UNIT}
                affinity={sharedWithMe(person).length > 0}
                highlighted={hobby ? person.hobbies.includes(hobby) : undefined}
                onOpen={setOpenId}
              />
            )
          })}
        </div>
      </div>

      <p className={styles.legend}>
        <span>
          {statusOf('busy').emoji} {statusOf('busy').label}
        </span>
        <span>🌱 New to the company</span>
        {me.hobbies.length > 0 && (
          <span>
            <span className={styles.heart}>♥</span> Shares a hobby with you
          </span>
        )}
      </p>

      {open && <PersonCard person={open} shared={sharedWithMe(open)} onClose={() => setOpenId(null)} />}
    </main>
  )
}
