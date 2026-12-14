import { describe, expect, it, vi } from 'vitest'
import { HOBBIES } from './catalog'
import { CITIES } from './data/cities'
import { PEOPLE } from './data/people'
import { advance, createSim, type SimState } from './engine'
import { tenure } from './tenure'
import type { MyProfile, StatusId, ZoneId } from './types'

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

  it('keeps every status and zone in agreement for 8 hours, with a believable mix', () => {
    const places: Record<StatusId, ZoneId[]> = {
      working: ['focus-hall'],
      busy: ['focus-hall'],
      coffee: ['cafe'],
      break: ['garden', 'hearth'],
      away: ['away'],
    }
    const seen: Record<StatusId, number> = { working: 0, busy: 0, coffee: 0, break: 0, away: 0 }
    const zones = new Set<ZoneId>()
    let state = createSim(7, NOW)
    for (let second = 0; second < 8 * 60 * 60; second += 10) {
      const astray = state.people.filter((p) => !places[p.status].includes(p.zone))
      expect(astray).toEqual([])
      for (const p of state.people) {
        seen[p.status]++
        zones.add(p.zone)
      }
      state = advance(state, 10_000)
    }
    expect(zones.size).toBe(5)
    const { working, ...others } = seen
    expect(Math.min(...Object.values(others))).toBeGreaterThan(0)
    expect(working).toBeGreaterThan(2 * Math.max(...Object.values(others)))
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
  const profile = {
    name: 'Alex',
    avatar: { face: '🧑🏽', color: '#fff' },
    cityId: 'lisbon',
    task: '',
    hobbies: [],
    joined: { month: 1, year: 2026 },
  } satisfies Partial<MyProfile>

  it('places me by my status, wherever it is set', async () => {
    const { ME, useWorld } = await import('./store')
    const world = () => useWorld.getState()
    const mine = () => [world().me!.status, world().me!.zone]
    world().setProfile(profile)
    expect(mine()).toEqual(['coffee', 'cafe'])
    world().setStatus(ME, 'break')
    expect(mine()).toEqual(['break', 'garden'])
    world().walkTo('hearth')
    expect(mine()).toEqual(['break', 'hearth'])
    world().walkTo('focus-hall')
    expect(mine()).toEqual(['working', 'focus-hall'])
    world().setStatus(ME, 'busy')
    world().walkTo('focus-hall')
    expect(mine()).toEqual(['busy', 'focus-hall'])
    world().setStatus(ME, 'away')
    expect(mine()).toEqual(['away', 'away'])
    world().walkTo('focus-hall')
    expect(mine()).toEqual(['working', 'focus-hall'])
    // A zone that doesn't fit the status is ignored.
    world().setStatus(ME, 'coffee', 'hearth')
    expect(mine()).toEqual(['coffee', 'cafe'])
  })

  it('sets a coworker, keeping their time in the zone when they stay in it', async () => {
    const { useWorld } = await import('./store')
    const { id } = useWorld.getState().people[0]
    const person = () => useWorld.getState().people[0]
    useWorld.getState().setStatus(id, 'break', 'hearth')
    expect(person()).toMatchObject({ status: 'break', zone: 'hearth' })
    useWorld.getState().setStatus(id, 'working')
    const since = person().zoneSince
    useWorld.getState().tick(60_000)
    useWorld.setState((s) => ({ people: s.people.map((p) => (p.id === id ? { ...p, status: 'working', zone: 'focus-hall', zoneSince: since } : p)) }))
    useWorld.getState().setStatus(id, 'busy')
    expect(person()).toMatchObject({ status: 'busy', zone: 'focus-hall', zoneSince: since })
    expect(useWorld.getState().events[0]).toMatchObject({ type: 'status', personId: id, from: 'working', status: 'busy' })
  })

  it.each([
    ['focus-hall', 'working'],
    ['cafe', 'coffee'],
    ['garden', 'break'],
    ['hearth', 'break'],
  ])('opens a profile saved in %s before statuses existed as %s', async (zone, status) => {
    const saved = JSON.stringify({ state: { me: { ...profile, zone } }, version: 0 })
    vi.stubGlobal('window', { localStorage: { getItem: () => saved, setItem: () => {} } })
    vi.resetModules()
    const { useWorld } = await import('./store')
    expect(useWorld.getState().me).toEqual({ ...profile, zone, status })
    vi.unstubAllGlobals()
  })

  it('changes nothing while paused', async () => {
    const { useWorld } = await import('./store')
    useWorld.getState().setPaused(true)
    const before = useWorld.getState()
    useWorld.getState().tick(60_000)
    expect(useWorld.getState()).toBe(before)
  })
})
