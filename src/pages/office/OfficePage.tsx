import { useMemo, useState } from 'react'
import { Ticker } from '../../touches/Ticker'
import { STATUSES } from '../../world/catalog'
import { statusOf } from '../../world/status'
import { ME, useWorld } from '../../world/store'
import type { Person } from '../../world/types'
import { meAsPerson } from '../square/me'
import { PersonCard } from '../square/PersonCard'
import { sharedHobbies } from '../square/square'
import { SquareAvatar } from '../square/SquareAvatar'
import { LiveNumber } from '../world/LiveCounter'
import { DeskButton } from './DeskButton'
import { DESKS, FLOOR, LOUNGE_HEIGHT, LOUNGE_TOP, LOUNGES, placeOf, takeSpots } from './office'
import { Desks, OfficeIllustration } from './OfficeIllustration'
import styles from './OfficePage.module.css'

const UNIT = 100 / FLOOR.width

export function OfficePage() {
  const people = useWorld((s) => s.people)
  const me = useWorld((s) => s.me)!
  const walkTo = useWorld((s) => s.walkTo)
  const [openId, setOpenId] = useState<string | null>(null)

  const everyone = useMemo(() => [meAsPerson(me), ...people], [me, people])
  const [lastTaken, setLastTaken] = useState(() => takeSpots({}, everyone))
  const taken = takeSpots(lastTaken, everyone)
  if (taken !== lastTaken) setLastTaken(taken)

  const open = everyone.find((p) => p.id === openId)
  const sharedWithMe = (person: Person) => (person.id === ME ? [] : sharedHobbies(person, me.hobbies))

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>The Office</h1>
          <p>
            This floor of {everyone.length} is part of the whole company:{' '}
            <strong className={styles.number}>
              <LiveNumber />
            </strong>{' '}
            people are working alongside you right now.
          </p>
        </div>
        <ul className={styles.totals} aria-label="On this floor now">
          {STATUSES.map((s) => (
            <li key={s.id}>
              <span aria-hidden="true">{s.emoji}</span> {s.label}{' '}
              <strong className={styles.number}>{everyone.filter((p) => p.status === s.id).length}</strong>
            </li>
          ))}
        </ul>
      </header>
      <div className={styles.ticker}>
        <Ticker />
      </div>

      <div className={styles.scroller}>
        <div className={styles.scene}>
          <OfficeIllustration />
          <Desks
            desks={everyone.map((p, index) => ({ ...DESKS[index], index, lit: p.status !== 'away', mine: p.id === ME }))}
          />
          {LOUNGES.map(({ id, label, x, width }) => (
            <button
              key={id}
              type="button"
              className={styles.lounge}
              style={{
                left: `${x * UNIT}cqw`,
                top: `${LOUNGE_TOP * UNIT}cqw`,
                width: `${width * UNIT}cqw`,
                height: `${LOUNGE_HEIGHT * UNIT}cqw`,
              }}
              aria-pressed={me.zone === id}
              onClick={() => walkTo(id)}
            >
              <span className={styles.plate}>
                <span className={styles.name}>{label}</span> {everyone.filter((p) => p.zone === id).length} here
              </span>
            </button>
          ))}
          {everyone.map((person, i) => {
            const mine = person.id === ME
            if (!mine && person.status !== 'away') return null
            const { x, y, side } = DESKS[i]
            return (
              <DeskButton
                key={person.id}
                person={person}
                x={x * UNIT}
                y={y * UNIT}
                side={side}
                mine={mine}
                onClick={() => (mine ? walkTo('focus-hall') : setOpenId(person.id))}
              />
            )
          })}
          {everyone.map((person, i) => {
            const { x, y } = placeOf(i, person, taken)
            return (
              <SquareAvatar
                key={person.id}
                person={person}
                x={x * UNIT}
                y={y * UNIT}
                affinity={sharedWithMe(person).length > 0}
                showTime={false}
                onOpen={setOpenId}
              />
            )
          })}
        </div>
      </div>

      <p className={styles.legend}>
        <span>Choose your desk, the coffee machine, the sofas or the terrace to walk there.</span>
        <span>
          {statusOf('busy').emoji} {statusOf('busy').label}
        </span>
        <span>
          {statusOf('away').emoji} {statusOf('away').label}, lamp off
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
