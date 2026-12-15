import { describe, expect, it } from 'vitest'
import { INSTITUTIONS, sampleCauses } from '../../world/data/giving'
import type { Cause } from '../../world/types'
import { CITY_POSITIONS, MAP_HEIGHT, MAP_WIDTH, cityGiving, givingTotals, isNight, localTime, MARK_SPACING } from './map'

const NOW = Date.UTC(2026, 11, 14, 12, 5)

describe('world map', () => {
  it('places every city inside the map', () => {
    for (const [id, { left, top }] of CITY_POSITIONS) {
      expect(left, id).toBeGreaterThan(0)
      expect(left, id).toBeLessThan(100)
      expect(top, id).toBeGreaterThan(0)
      expect(top, id).toBeLessThan(100)
    }
  })

  it('keeps marks apart where cities are close together', () => {
    const points = [...CITY_POSITIONS.values()].map((p) => [(p.left * MAP_WIDTH) / 100, (p.top * MAP_HEIGHT) / 100])
    for (const [i, a] of points.entries()) {
      for (const b of points.slice(i + 1)) expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThanOrEqual(MARK_SPACING)
    }
  })

  it('counts each supporter once, and full causes as in progress, not done', () => {
    const cause = (id: string, state: Cause['state'], supporters: string[], cityId: string | null = 'lisbon') =>
      ({ ...sampleCauses(NOW)[0], id, state, supporters, cityId }) as Cause
    const causes = [
      cause('a', 'done', ['p1', 'p2']),
      cause('b', 'full', ['p1', 'p3']),
      cause('c', 'open', ['p2', 'me']),
      cause('d', 'done', ['p1'], null),
    ]
    expect(givingTotals(causes)).toEqual({ causesDone: 2, people: 4, institutionsHelped: 1, citiesReached: 1 })
  })

  it('shows a city with open and done causes as both', () => {
    const lisbon = cityGiving('lisbon', [...sampleCauses(NOW), { ...sampleCauses(NOW)[0], id: 'x', state: 'done' }], INSTITUTIONS)
    expect(lisbon.needing).toBe(2)
    expect(lisbon.done).toBe(1)
    expect(lisbon.institutions.map((i) => i.institution.id)).toEqual(['farolim'])
    expect(cityGiving('madrid', sampleCauses(NOW), INSTITUTIONS)).toEqual({ institutions: [], needing: 0, done: 0 })
  })

  it('reads the local time of a city', () => {
    expect(localTime('Europe/Lisbon', NOW)).toBe('Mon 12:05')
    expect(isNight('Europe/Lisbon', NOW)).toBe(false)
    expect(localTime('Asia/Tokyo', NOW)).toBe('Mon 21:05')
    expect(isNight('Asia/Tokyo', NOW)).toBe(true)
  })
})
