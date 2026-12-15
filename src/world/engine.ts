import { CITIES } from './data/cities'
import { INSTITUTIONS, sampleCauses } from './data/giving'
import { PEOPLE } from './data/people'
import type { ActivityEvent, Cause, City, Institution, Person } from './types'

/** My id, wherever a person's id is expected. */
export const ME = 'me'

/** Pure simulation core: same seed + same sequence of `advance` calls and of my actions = same world. */
export interface SimState {
  seed: number
  /** Simulation time, ms epoch. Starts at the real time and runs `speed` times faster. */
  clock: number
  people: Person[]
  cities: City[]
  /** Sum of every city's live count. */
  globalCount: number
  institutions: Institution[]
  causes: Cause[]
  /** Newest first, capped at EVENTS_CAP. */
  events: ActivityEvent[]
  rng: number
  nextEventId: number
  nextSupportAt: number
  nextDriftAt: number
}

/** What I can do; the store keeps the list, so a reload replays it over a new world. */
export type MyAction =
  | { type: 'propose'; cause: Cause; institution?: Institution }
  | { type: 'add-institution'; institution: Institution }
  | { type: 'support' | 'unsupport'; causeId: string }
  | { type: 'done'; causeId: string; achieved: string }

export const EVENTS_CAP = 50

const SECOND = 1000
const SUPPORT_EVERY: [number, number] = [45 * SECOND, 180 * SECOND]
const DRIFT_EVERY = 3 * SECOND
/** A cause I propose gets its first coworker this soon, so I see it come alive. */
const FIRST_COWORKER_IN = 10 * SECOND

/** mulberry32, with its state kept in SimState so runs can be replayed. */
function makeRng(state: number) {
  let a = state >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    between: ([min, max]: [number, number]) => min + next() * (max - min),
    pick: <T,>(items: readonly T[]) => items[Math.floor(next() * items.length)],
    get state() {
      return a
    },
  }
}
type Rng = ReturnType<typeof makeRng>

const hourFormats = new Map<string, Intl.DateTimeFormat>()
export function localHour(clock: number, timezone: string) {
  let format = hourFormats.get(timezone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: 'numeric', hourCycle: 'h23' })
    hourFormats.set(timezone, format)
  }
  return Number(format.format(clock))
}

/** Share of a city's people working at a local hour. */
function activity(hour: number) {
  if (hour < 7) return 0.05
  if (hour < 9) return 0.45
  if (hour < 12) return 1
  if (hour < 14) return 0.75
  if (hour < 17) return 1
  if (hour < 19) return 0.5
  if (hour < 23) return 0.2
  return 0.08
}

function drift(cities: City[], clock: number, rng: Rng): City[] {
  return cities.map((city) => {
    const target = city.baseCount * activity(localHour(clock, city.timezone))
    const noise = (rng.next() * 2 - 1) * Math.max(1, city.baseCount * 0.01)
    return { ...city, count: Math.max(0, Math.round(city.count + (target - city.count) * 0.15 + noise)) }
  })
}

const total = (cities: City[]) => cities.reduce((sum, c) => sum + c.count, 0)

/** The cause with one more supporter; unchanged when it is not open or they already support it. */
function supported(cause: Cause, personId: string): Cause {
  if (cause.state !== 'open' || cause.supporters.includes(personId)) return cause
  const supporters = [...cause.supporters, personId]
  return { ...cause, supporters, state: supporters.length === cause.needed ? 'full' : 'open' }
}

function changed(cause: Cause, action: Exclude<MyAction, { type: 'propose' | 'add-institution' }>): Cause {
  switch (action.type) {
    case 'support':
      return supported(cause, ME)
    case 'unsupport':
      if (cause.state === 'done' || !cause.supporters.includes(ME)) return cause
      return { ...cause, supporters: cause.supporters.filter((id) => id !== ME), state: 'open' }
    case 'done':
      if (cause.state === 'done' || cause.proposedBy !== ME) return cause
      return { ...cause, state: 'done', achieved: action.achieved }
  }
}

/** A coworker supports a cause now, with its event; `state` itself when it is not open or they already support it. */
export function coworkerSupports<T extends SimState>(state: T, personId: string, causeId: string): T {
  const cause = state.causes.find((c) => c.id === causeId)
  const next = cause && supported(cause, personId)
  if (!cause || next === cause) return state
  const event: ActivityEvent = { id: state.nextEventId, at: state.clock, type: 'support', personId, causeId }
  return {
    ...state,
    causes: state.causes.map((c) => (c === cause ? next! : c)),
    events: [event, ...state.events].slice(0, EVENTS_CAP),
    nextEventId: state.nextEventId + 1,
  }
}

/** Applies one of my actions; returns `state` itself when the action is not allowed. */
export function apply<T extends SimState>(state: T, action: MyAction): T {
  if (action.type === 'propose') {
    const { cause, institution } = action
    return {
      ...state,
      institutions: institution ? [...state.institutions, institution] : state.institutions,
      causes: [...state.causes, cause],
      nextSupportAt: Math.min(state.nextSupportAt, state.clock + FIRST_COWORKER_IN),
    }
  }
  if (action.type === 'add-institution') {
    if (state.institutions.some((i) => i.id === action.institution.id)) return state
    return { ...state, institutions: [...state.institutions, action.institution] }
  }
  const cause = state.causes.find((c) => c.id === action.causeId)
  const next = cause && changed(cause, action)
  if (!cause || next === cause) return state
  return { ...state, causes: state.causes.map((c) => (c === cause ? next! : c)) }
}

export function createSim(seed: number, now: number): SimState {
  const rng = makeRng(seed)
  const cities = CITIES.map((c) => ({
    ...c,
    count: Math.round(c.baseCount * activity(localHour(now, c.timezone)) * rng.between([0.9, 1.1])),
  }))
  return {
    seed,
    clock: now,
    people: PEOPLE,
    cities,
    globalCount: total(cities),
    institutions: INSTITUTIONS,
    causes: sampleCauses(now),
    events: [],
    nextEventId: 1,
    nextSupportAt: now + rng.between(SUPPORT_EVERY),
    nextDriftAt: now + DRIFT_EVERY,
    rng: rng.state,
  }
}

/** Runs the world forward by `ms` of simulation time. */
export function advance(state: SimState, ms: number): SimState {
  const rng = makeRng(state.rng)
  const end = state.clock + ms
  let { cities, causes, events, nextEventId, nextSupportAt, nextDriftAt } = state
  const newEvents: ActivityEvent[] = []

  for (;;) {
    const at = Math.min(nextSupportAt, nextDriftAt)
    if (at > end) break
    if (at === nextDriftAt) {
      cities = drift(cities, at, rng)
      nextDriftAt += DRIFT_EVERY
    } else {
      // A coworker supports an open cause, but never takes its last place: that one is left for people.
      const roomy = causes.filter((c) => c.state === 'open' && c.supporters.length < c.needed - 1)
      // A cause of mine that no coworker supports yet goes first.
      const waiting = roomy.filter((c) => c.proposedBy === ME && c.supporters.every((id) => id === ME))
      if (roomy.length) {
        const cause = rng.pick(waiting.length ? waiting : roomy)
        const person = rng.pick(state.people.filter((p) => !cause.supporters.includes(p.id)))
        causes = causes.map((c) => (c === cause ? supported(c, person.id) : c))
        newEvents.push({ id: nextEventId++, at, type: 'support', personId: person.id, causeId: cause.id })
      }
      nextSupportAt += rng.between(SUPPORT_EVERY)
    }
  }

  if (newEvents.length) events = [...newEvents.reverse(), ...events].slice(0, EVENTS_CAP)
  return {
    ...state,
    clock: end,
    cities,
    globalCount: cities === state.cities ? state.globalCount : total(cities),
    causes,
    events,
    nextEventId,
    nextSupportAt,
    nextDriftAt,
    rng: rng.state,
  }
}
