import { describe, expect, it } from 'vitest'
import { HOBBIES } from './catalog'
import { CITIES } from './data/cities'
import { PEOPLE } from './data/people'
import { advance, createSim, type SimState } from './engine'
import { tenure } from './tenure'

const square = PEOPLE.filter((p) => p.inMySquare)
const NOW = Date.UTC(2026, 11, 14, 12)
const MINUTE = 60_000

/** Advances one real second at a time, as the store's timer does. */
function run(state: SimState, seconds: number, speed = 1) {
  for (let i = 0; i < seconds; i++) state = advance(state, 1000 * speed)
  return state
}

describe('mock world', () => {
  it('has about 60 people and 40 cities that reference each other', () => {
    expect(PEOPLE.length).toBeGreaterThanOrEqual(55)
    expect(CITIES.length).toBeGreaterThanOrEqual(38)
    const cityIds = new Set(CITIES.map((c) => c.id))
    for (const p of PEOPLE) expect(cityIds.has(p.cityId), p.name).toBe(true)
    expect(new Set(CITIES.map((c) => c.continent)).size).toBe(7)
  })

  it('gives everyone 2 to 5 distinct catalogue hobbies and a join date', () => {
    const ids = new Set(HOBBIES.map((h) => h.id))
    for (const p of PEOPLE) {
      expect(p.hobbies.length, p.name).toBeGreaterThanOrEqual(2)
      expect(p.hobbies.length, p.name).toBeLessThanOrEqual(5)
      expect(new Set(p.hobbies).size, p.name).toBe(p.hobbies.length)
      for (const h of p.hobbies) expect(ids.has(h), `${p.name}: ${h}`).toBe(true)
      expect(p.joined.month).toBeGreaterThanOrEqual(1)
      expect(p.joined.month).toBeLessThanOrEqual(12)
    }
  })

  it('has a square of 20–30 where every hobby is shared by at least two people', () => {
    expect(square.length).toBeGreaterThanOrEqual(20)
    expect(square.length).toBeLessThanOrEqual(30)
    for (const h of HOBBIES) {
      expect(square.filter((p) => p.hobbies.includes(h.id)).length, h.id).toBeGreaterThanOrEqual(2)
    }
  })

  it('has at least two newcomers and one gold laurel in the square', () => {
    const tiers = square.map((p) => tenure(p.joined).tier)
    expect(tiers.filter((t) => t === 'new').length).toBeGreaterThanOrEqual(2)
    expect(tiers).toContain('gold')
  })
})

describe('simulation', () => {
  it('starts with people from my square in each of the four zones', () => {
    for (let seed = 0; seed < 50; seed++) {
      const zones = new Set(createSim(seed, NOW).people.filter((p) => p.inMySquare).map((p) => p.zone))
      for (const zone of ['focus-hall', 'cafe', 'garden', 'hearth'] as const) expect(zones.has(zone), `seed ${seed}: ${zone}`).toBe(true)
    }
  })

  it('in 60 seconds moves someone, changes the global counter and records 3+ events', () => {
    const start = createSim(7, NOW)
    const end = run(start, 60)
    expect(end.people.some((p, i) => p.zone !== start.people[i].zone)).toBe(true)
    expect(end.globalCount).not.toBe(start.globalCount)
    expect(end.events.length).toBeGreaterThanOrEqual(3)
  })

  it('keeps the global counter in the thousands at any hour', () => {
    for (let hour = 0; hour < 24; hour++) {
      const count = createSim(1, NOW + hour * 60 * MINUTE).globalCount
      expect(count).toBeGreaterThanOrEqual(1000)
      expect(count).toBeLessThan(10_000)
    }
  })

  it('at 10x speed produces about ten times as many events', () => {
    const normal = run(createSim(3, NOW), 300).nextEventId - 1
    const fast = run(createSim(3, NOW), 300 / 10, 10).nextEventId - 1
    const fastFull = run(createSim(3, NOW), 300, 10).nextEventId - 1
    expect(fast).toBe(normal)
    expect(fastFull / normal).toBeGreaterThan(8)
    expect(fastFull / normal).toBeLessThan(12)
  })

  it('replays the same changes for the same seed', () => {
    const a = run(createSim(42, NOW), 120)
    const b = run(createSim(42, NOW), 120)
    const c = run(createSim(43, NOW), 120)
    expect(b.events).toEqual(a.events)
    expect(b.people).toEqual(a.people)
    expect(c.events).not.toEqual(a.events)
  })

  it('caps the activity list', () => {
    expect(run(createSim(5, NOW), 600, 10).events.length).toBe(50)
  })
})

describe('store', () => {
  it('changes nothing while paused', async () => {
    const { useWorld } = await import('./store')
    useWorld.getState().setPaused(true)
    const before = useWorld.getState()
    useWorld.getState().tick(60_000)
    expect(useWorld.getState()).toBe(before)
  })
})
