import { describe, expect, it } from 'vitest'
import { PEOPLE } from '../../world/data/people'
import type { Person } from '../../world/types'
import { formatDuration, hobbyList, placeOf, SCENE, sharedHobbies, SQUARE_ZONES } from './square'

// Avatars are 40px wide and the scene is never drawn narrower than 1000px.
const AVATAR = 40 * (SCENE.width / 1000)

describe('places', () => {
  it('never overlap with 30 people and me, whichever zones they are in', () => {
    const places = SQUARE_ZONES.flatMap((z) => Array.from({ length: 31 }, (_, i) => placeOf(i, z.id)))
    for (let a = 0; a < places.length; a++) {
      for (let b = 0; b < a; b++) {
        const distance = Math.hypot(places[a].x - places[b].x, places[a].y - places[b].y)
        expect(distance, `${a} and ${b}`).toBeGreaterThanOrEqual(AVATAR)
      }
    }
  })

  it('stay inside their own quarter of the square', () => {
    SQUARE_ZONES.forEach((zone, quarter) => {
      const left = (quarter % 2) * 600
      const top = Math.floor(quarter / 2) * 330
      for (let i = 0; i < 31; i++) {
        const { x, y } = placeOf(i, zone.id)
        expect(x - AVATAR / 2).toBeGreaterThan(left)
        expect(x + AVATAR / 2).toBeLessThan(left + 600)
        expect(y - AVATAR / 2).toBeGreaterThan(top)
        expect(y + AVATAR / 2).toBeLessThan(top + 330)
      }
    })
  })
})

describe('hobbies', () => {
  const amara = PEOPLE[0] as Person // hiking, cooking, dancing

  it('finds what we share, and nothing when I have none', () => {
    expect(sharedHobbies(amara, ['coffee', 'dancing', 'hiking'])).toEqual(['hiking', 'dancing'])
    expect(sharedHobbies(amara, [])).toEqual([])
  })

  it('reads as a sentence', () => {
    expect(hobbyList(['hiking'])).toBe('hiking')
    expect(hobbyList(['hiking', 'board-games'])).toBe('hiking and board games')
    expect(hobbyList(['gym', 'hiking'])).toBe('gym and hiking')
  })

  it('keeps the capitals of brand names', () => {
    expect(hobbyList(['crossfit', 'hyrox'])).toBe('CrossFit and Hyrox')
  })
})

describe('formatDuration', () => {
  it('always shows the seconds ticking', () => {
    expect(formatDuration(-500)).toBe('0 s')
    expect(formatDuration(59_000)).toBe('59 s')
    expect(formatDuration(62_000)).toBe('1 min 02 s')
    expect(formatDuration(3_849_000)).toBe('1 h 4 min 09 s')
  })
})
