import { describe, expect, it } from 'vitest'
import { PEOPLE } from '../../world/data/people'
import { withStatus } from '../../world/status'
import type { Person, StatusId, ZoneId } from '../../world/types'
import { DESKS, FLOOR, placeOf, takeSpots } from './office'

// Avatars are 40px wide and the floor is never drawn narrower than 1200px.
const AVATAR = 40 * (FLOOR.width / 1200)

/** The 60 coworkers and me, who stand first. */
const everyone = [{ ...PEOPLE[0], id: 'me' }, ...PEOPLE].map(
  (p): Person => withStatus({ ...p, status: 'working', zone: 'focus-hall', zoneSince: 0 }, 'working'),
)

/** Gives a status to the people from `from` up to `to`. */
const move = (people: Person[], from: number, to: number, status: StatusId, zone?: ZoneId) =>
  people.map((p, i) => (i >= from && i < to ? withStatus(p, status, zone) : p))

function expectNoOverlap(people: Person[]) {
  const taken = takeSpots({}, people)
  const places = people.map((p, i) => placeOf(i, p, taken))
  for (let a = 0; a < places.length; a++) {
    expect(places[a].x - AVATAR / 2).toBeGreaterThan(0)
    expect(places[a].x + AVATAR / 2).toBeLessThan(FLOOR.width)
    for (let b = 0; b < a; b++) {
      const distance = Math.hypot(places[a].x - places[b].x, places[a].y - places[b].y)
      expect(distance, `${a} and ${b}`).toBeGreaterThanOrEqual(AVATAR)
    }
  }
}

describe('places on the floor', () => {
  it('never overlap with everyone at their desk', () => {
    expect(everyone).toHaveLength(61)
    expectNoOverlap(everyone)
  })

  it('never overlap with 25 people at the coffee machine', () => {
    expectNoOverlap(move(everyone, 0, 25, 'coffee'))
    expectNoOverlap(move(everyone, 36, 61, 'coffee'))
  })

  it('never overlap with 25 people on the terrace and 25 on the sofas', () => {
    expectNoOverlap(move(move(everyone, 0, 25, 'break', 'garden'), 25, 50, 'break', 'hearth'))
  })

  it('seat my square in the desks nearest to mine', () => {
    const away = DESKS.map(({ x, y }) => Math.hypot(x - DESKS[0].x, y - DESKS[0].y))
    const mySquare = PEOPLE.flatMap((p, i) => (p.inMySquare ? [away[i + 1]] : []))
    const others = PEOPLE.flatMap((p, i) => (p.inMySquare ? [] : [away[i + 1]]))
    expect(Math.max(...mySquare)).toBeLessThanOrEqual(Math.min(...others))
  })
})

describe('takeSpots', () => {
  const four = move(everyone, 0, 4, 'coffee')
  const taken = takeSpots({}, four)

  it('keeps everyone in place when someone leaves, and gives the free place to the next one', () => {
    const left = takeSpots(taken, move(four, 1, 2, 'away'))
    expect(left).toEqual({ me: taken.me, p2: taken.p2, p3: taken.p3 })
    const joined = takeSpots(left, move(move(four, 1, 2, 'away'), 10, 11, 'coffee'))
    expect(joined).toEqual({ ...left, p10: taken.p1 })
  })

  it('moves someone who goes from the terrace to the sofas', () => {
    const terrace = move(everyone, 0, 1, 'break', 'garden')
    const sofas = move(everyone, 0, 1, 'break', 'hearth')
    expect(takeSpots(takeSpots({}, terrace), sofas)).toEqual({ me: { zone: 'hearth', spot: 0 } })
  })

  it('returns the same places when nobody came or left', () => {
    expect(takeSpots(taken, move(four, 5, 6, 'busy'))).toBe(taken)
  })
})
