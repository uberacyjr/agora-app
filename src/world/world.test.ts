import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HELP_KINDS, HELPED } from './catalog'
import { CITIES } from './data/cities'
import { INSTITUTIONS, sampleCauses } from './data/giving'
import { PEOPLE } from './data/people'
import { advance, apply, createSim, ME, type MyAction, type SimState } from './engine'
import type { MyProfile } from './types'

const NOW = Date.UTC(2026, 11, 14, 12)
const TODAY = '2026-12-14'
const MINUTE = 60_000
const causes = sampleCauses(NOW)
const cityIds = new Set(CITIES.map((c) => c.id))
const personIds = new Set(PEOPLE.map((p) => p.id))

/** Advances one real second at a time, as the store's timer does. */
function run(state: SimState, seconds: number, speed = 1) {
  for (let i = 0; i < seconds; i++) state = advance(state, 1000 * speed)
  return state
}

describe('mock world', () => {
  it('has about 60 people and 40 cities that reference each other', () => {
    expect(PEOPLE.length).toBeGreaterThanOrEqual(55)
    expect(CITIES.length).toBeGreaterThanOrEqual(38)
    for (const p of PEOPLE) expect(cityIds.has(p.cityId), p.name).toBe(true)
    expect(new Set(CITIES.map((c) => c.continent)).size).toBe(7)
  })

  it('gives every sample institution a full contact that reaches nobody', () => {
    for (const i of INSTITUTIONS) {
      expect([i.address, i.state, i.phone, i.email].every(Boolean), i.name).toBe(true)
      expect(i.email, i.name).toMatch(/^[^\s@]+@([\w-]+\.)*example\.org$/)
      const country = CITIES.find((c) => c.id === i.cityId)!.country
      // US and Canada: the fictional 555-01xx range; elsewhere a subscriber number of zeros.
      expect(i.phone, i.name).toMatch(['Canada', 'United States'].includes(country) ? /^\+1 \d{3}-555-01\d\d$/ : /^\+\d+ 000 000 \d{3}$/)
    }
  })

  it('has sixteen institutions in six cities or more, on four continents or more, helping every kind of vulnerable people', () => {
    expect(INSTITUTIONS.length).toBe(16)
    expect(new Set(INSTITUTIONS.map((i) => i.id)).size).toBe(16)
    for (const i of INSTITUTIONS) {
      expect(cityIds.has(i.cityId), i.name).toBe(true)
      expect(i.does && i.story, i.name).toBeTruthy()
    }
    expect(new Set(INSTITUTIONS.map((i) => i.cityId)).size).toBeGreaterThanOrEqual(6)
    const continents = INSTITUTIONS.map((i) => CITIES.find((c) => c.id === i.cityId)!.continent)
    expect(new Set(continents).size).toBeGreaterThanOrEqual(4)
    expect(new Set(INSTITUTIONS.map((i) => i.helps))).toEqual(new Set(HELPED.map((h) => h.id)))
  })

  it('has twenty-six causes: sixteen open, two full and eight done, two of them remote, of every kind', () => {
    expect(causes.length).toBe(26)
    expect(new Set(causes.map((c) => c.id)).size).toBe(26)
    const count = (state: string) => causes.filter((c) => c.state === state).length
    expect([count('open'), count('full'), count('done')]).toEqual([16, 2, 8])
    expect(causes.filter((c) => c.cityId === null).length).toBe(2)
    expect(new Set(causes.map((c) => c.kind))).toEqual(new Set(HELP_KINDS.map((k) => k.id)))
  })

  it.each(['Brazil', 'Argentina', 'Peru', 'United States'])('has institutions and causes in %s, where coworkers vote', (country) => {
    const inCountry = (cityId: string | null) => CITIES.find((c) => c.id === cityId)?.country === country
    const institutions = INSTITUTIONS.filter((i) => inCountry(i.cityId))
    expect(institutions.length).toBeGreaterThanOrEqual(2)
    expect(new Set(institutions.map((i) => i.helps)).size).toBe(institutions.length)
    const own = causes.filter((c) => inCountry(c.cityId))
    expect(own.filter((c) => c.state === 'open').length).toBeGreaterThanOrEqual(2)
    expect(own.filter((c) => c.state === 'done').length).toBeGreaterThanOrEqual(1)
    for (const c of own) expect(institutions.some((i) => i.id === c.institutionId), c.title).toBe(true)
  })

  it('gives every cause an existing institution, city or remote, proposer and supporters', () => {
    const institutionIds = new Set(INSTITUTIONS.map((i) => i.id))
    for (const c of causes) {
      expect(institutionIds.has(c.institutionId), c.title).toBe(true)
      if (c.cityId !== null) expect(cityIds.has(c.cityId), c.title).toBe(true)
      expect(personIds.has(c.proposedBy), c.title).toBe(true)
      expect(new Set(c.supporters).size, c.title).toBe(c.supporters.length)
      for (const id of c.supporters) expect(personIds.has(id), c.title).toBe(true)
      if (c.state === 'full') expect(c.supporters.length, c.title).toBe(c.needed)
      else expect(c.supporters.length, c.title).toBeLessThanOrEqual(c.state === 'open' ? c.needed - 1 : c.needed)
      expect(Boolean(c.achieved), c.title).toBe(c.state === 'done')
      expect(Boolean(c.photo?.src && c.photo.alt), c.title).toBe(c.state === 'done')
    }
  })

  it('dates open and full causes from today on, and done ones in the past', () => {
    for (const c of causes) {
      if (c.state === 'done') expect(c.date < TODAY, c.title).toBe(true)
      else expect(c.date > TODAY, c.title).toBe(true)
    }
  })
})

describe('simulation', () => {
  it('in a few minutes has coworkers support open causes, and changes the global counter', () => {
    const start = createSim(7, NOW)
    const end = run(start, 10 * 60)
    expect(end.globalCount).not.toBe(start.globalCount)
    expect(end.events.length).toBeGreaterThanOrEqual(3)
    for (const e of end.events) {
      const cause = end.causes.find((c) => c.id === e.causeId)!
      expect(cause.supporters).toContain(e.personId)
    }
  })

  it('never takes the last place of a cause, nor supports twice', () => {
    let state = createSim(7, NOW)
    for (let i = 0; i < 24 * 60; i++) state = advance(state, MINUTE)
    state.causes.forEach((cause, i) => {
      const before = causes[i]
      expect(cause.state, cause.title).toBe(before.state)
      expect(new Set(cause.supporters).size, cause.title).toBe(cause.supporters.length)
      if (before.state === 'open') expect(cause.supporters.length, cause.title).toBe(cause.needed - 1)
      else expect(cause.supporters, cause.title).toEqual(before.supporters)
    })
  })

  it('keeps the global counter in the thousands at any hour', () => {
    for (let hour = 0; hour < 24; hour++) {
      const count = createSim(1, NOW + hour * 60 * MINUTE).globalCount
      expect(count).toBeGreaterThanOrEqual(1000)
      expect(count).toBeLessThan(10_000)
    }
  })

  it('replays the same support in the same order for the same seed and the same actions', () => {
    const actions: [number, MyAction][] = [
      [3, { type: 'support', causeId: 'c7' }],
      [5, { type: 'support', causeId: 'c1' }],
      [20, { type: 'unsupport', causeId: 'c1' }],
    ]
    const play = (seed: number) => {
      let state = createSim(seed, NOW)
      for (let minute = 0; minute < 60; minute++) {
        for (const [at, action] of actions) if (at === minute) state = apply(state, action)
        state = advance(state, MINUTE)
      }
      return state
    }
    const a = play(42)
    expect(a.events.length).toBeGreaterThan(10)
    expect(play(42).events).toEqual(a.events)
    expect(play(42).causes).toEqual(a.causes)
    expect(play(43).events).not.toEqual(a.events)
  })

  it('caps the activity list', () => {
    expect(run(createSim(5, NOW), 1200, 10).events.length).toBe(50)
  })
})

describe('store', () => {
  const profile: MyProfile = { name: 'Alex', avatar: { face: '🧑🏽', color: '#fff' }, cityId: 'lisbon' }
  const items = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => items.set(key, value) },
  })

  /** The store as a reload finds it. */
  async function reload() {
    vi.resetModules()
    return (await import('./store')).useWorld
  }
  const cause = (useWorld: Awaited<ReturnType<typeof reload>>, id: string) => useWorld.getState().causes.find((c) => c.id === id)!
  const mine = { title: 'Read aloud', description: 'One person to read aloud.', cityId: 'lisbon', date: '2027-01-10', kind: 'hands', needed: 1 } as const

  beforeEach(async () => {
    items.clear()
    const useWorld = await reload()
    useWorld.getState().reseed(1, NOW)
    useWorld.getState().setProfile(profile)
  })

  it('lets nobody support a cause twice, nor a full or done one', async () => {
    const useWorld = await reload()
    const world = useWorld.getState
    const before = cause(useWorld, 'c1').supporters.length
    world().supportCause('c1')
    world().supportCause('c1')
    expect(cause(useWorld, 'c1').supporters.length).toBe(before + 1)
    for (const id of ['c9', 'c11']) {
      const supporters = cause(useWorld, id).supporters
      world().supportCause(id)
      expect(cause(useWorld, id).supporters).toBe(supporters)
    }
    expect(world().actions).toEqual([{ type: 'support', causeId: 'c1' }])
  })

  it('fills a cause, accepts nobody else, and opens it again when someone stops supporting it', async () => {
    const useWorld = await reload()
    const world = useWorld.getState
    const id = world().proposeCause(mine, 'farolim')
    world().supportCause(id)
    expect(cause(useWorld, id)).toMatchObject({ state: 'full', supporters: [ME], institutionId: 'farolim' })
    world().tick(24 * 60 * MINUTE)
    expect(cause(useWorld, id).supporters).toEqual([ME])
    world().stopSupporting(id)
    expect(cause(useWorld, id)).toMatchObject({ state: 'open', supporters: [] })
  })

  it('has a coworker support a cause I propose within 20 seconds', async () => {
    const useWorld = await reload()
    const world = useWorld.getState
    const id = world().proposeCause({ ...mine, needed: 6 }, 'farolim')
    world().supportCause(id)
    for (let second = 0; second < 20; second++) world().tick(1000)
    expect(cause(useWorld, id).supporters[0]).toBe(ME)
    expect(cause(useWorld, id).supporters.length).toBeGreaterThan(1)
  })

  it('lets only the person who proposed a cause mark it as done', async () => {
    const useWorld = await reload()
    const world = useWorld.getState
    world().markDone('c1', 'Done')
    expect(cause(useWorld, 'c1').state).toBe('open')
    const id = world().proposeCause(mine, 'farolim')
    world().markDone(id, 'Twelve children heard a story.')
    expect(cause(useWorld, id)).toMatchObject({ state: 'done', achieved: 'Twelve children heard a story.' })
    world().supportCause(id)
    expect(cause(useWorld, id).supporters).toEqual([])
  })

  it('keeps what I proposed, supported and marked as done after a reload, until I start over', async () => {
    let useWorld = await reload()
    const world = () => useWorld.getState()
    const id = world().proposeCause({ ...mine, cityId: null }, { name: 'Corner Library', helps: 'children', cityId: 'lima' })
    world().supportCause(id)
    world().supportCause('c2')
    world().markDone(id, 'A story every evening.')

    useWorld = await reload()
    expect(world().me).toEqual(profile)
    const institution = world().institutions.find((i) => i.name === 'Corner Library')!
    expect(institution).toMatchObject({ helps: 'children', cityId: 'lima' })
    expect(cause(useWorld, id)).toMatchObject({ institutionId: institution.id, state: 'done', supporters: [ME], cityId: null })
    expect(cause(useWorld, 'c2').supporters).toContain(ME)

    world().resetProfile()
    expect(world().me).toBeNull()
    expect(world().causes.find((c) => c.id === id)).toBeUndefined()
    useWorld = await reload()
    expect(world().me).toBeNull()
    expect(world().institutions.length).toBe(INSTITUTIONS.length)
    expect(cause(useWorld, 'c2').supporters).not.toContain(ME)
  })

  it('keeps a new institution’s contact after a reload', async () => {
    let useWorld = await reload()
    const contact = { address: 'Jirón de los Cuentos 5', state: 'Lima Province', phone: '+51 000 000 109', email: 'hello@corner-library.example.org' }
    useWorld.getState().proposeCause(mine, { name: 'Corner Library', helps: 'children', cityId: 'lima', ...contact })
    useWorld = await reload()
    expect(useWorld.getState().institutions.find((i) => i.name === 'Corner Library')).toMatchObject(contact)
  })

  it('replays a state saved before institutions had contacts', async () => {
    const old = { ...causes[0], id: 'my-cause-1', institutionId: 'my-institution-1', proposedBy: ME, supporters: [ME] }
    const actions = [
      { type: 'propose', cause: old, institution: { id: 'my-institution-1', name: 'Corner Library', helps: 'children', cityId: 'lima', does: '', story: '' } },
      { type: 'support', causeId: 'c2' },
    ]
    items.set('agora-profile', JSON.stringify({ state: { me: profile, actions }, version: 2 }))
    const useWorld = await reload()
    expect(useWorld.getState().me).toEqual(profile)
    expect(useWorld.getState().actions).toEqual(actions)
    expect(useWorld.getState().institutions.find((i) => i.id === 'my-institution-1')).toEqual(actions[0].institution)
    expect(cause(useWorld, 'my-cause-1').institutionId).toBe('my-institution-1')
    expect(cause(useWorld, 'c2').supporters).toContain(ME)
  })

  it('adds an institution on its own, with what it does, its story and contact, and keeps it after a reload', async () => {
    let useWorld = await reload()
    const kente = {
      name: 'Kente Corner Seniors Club',
      helps: 'older-people',
      cityId: 'accra',
      does: 'Weekday lunches for older people.',
      story: 'It started with one table.',
      phone: '+233 00 000 0000',
      email: 'hello@kente-corner.example.org',
    } as const
    const id = useWorld.getState().addInstitution(kente)
    const other = useWorld.getState().proposeCause(mine, { name: 'Corner Library', helps: 'children', cityId: 'lima' })
    expect(useWorld.getState().institutions.find((i) => i.id === id)).toEqual({ ...kente, id })
    expect(useWorld.getState().actions[0]).toEqual({ type: 'add-institution', institution: { ...kente, id } })
    expect(cause(useWorld, other).institutionId).not.toBe(id)
    expect(useWorld.getState().causes.some((c) => c.institutionId === id)).toBe(false)

    useWorld = await reload()
    expect(useWorld.getState().institutions.find((i) => i.id === id)).toEqual({ ...kente, id })
    expect(useWorld.getState().institutions.length).toBe(INSTITUTIONS.length + 2)
    const next = useWorld.getState().addInstitution({ name: 'Another', helps: 'hungry', cityId: 'lima' })
    expect(new Set(useWorld.getState().institutions.map((i) => i.id)).size).toBe(INSTITUTIONS.length + 3)
    expect(useWorld.getState().institutions.find((i) => i.id === next)).toMatchObject({ does: '', story: '' })
  })

  it.each([0, 1])('opens a profile saved at version %i without onboarding', async (version) => {
    const old = { ...profile, task: 'Writing', hobbies: ['coffee'], joined: { month: 1, year: 2026 }, zone: 'cafe', status: 'coffee' }
    items.set('agora-profile', JSON.stringify({ state: { me: old }, version }))
    const useWorld = await reload()
    expect(useWorld.getState().me).toEqual(profile)
    expect(useWorld.getState().actions).toEqual([])
  })

  it('changes nothing while paused', async () => {
    const useWorld = await reload()
    useWorld.getState().setPaused(true)
    const before = useWorld.getState()
    useWorld.getState().tick(60_000)
    expect(useWorld.getState()).toBe(before)
  })
})
