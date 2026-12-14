import { MOODS } from './catalog'
import { CITIES } from './data/cities'
import { PEOPLE } from './data/people'
import { statusIn, withStatus } from './status'
import type { ActivityEvent, City, MoodId, Person, StatusId, ZoneId } from './types'

/** Pure simulation core: same seed + same sequence of `advance` calls = same world. */
export interface SimState {
  seed: number
  /** Simulation time, ms epoch. Starts at the real time and runs `speed` times faster. */
  clock: number
  people: Person[]
  cities: City[]
  /** Sum of every city's live count. */
  globalCount: number
  /** Newest first, capped at EVENTS_CAP. */
  events: ActivityEvent[]
  rng: number
  nextEventId: number
  nextStatusAt: number
  nextMoodAt: number
  nextDriftAt: number
}

export const EVENTS_CAP = 50

const SECOND = 1000
const STATUS_EVERY: [number, number] = [5 * SECOND, 15 * SECOND]
const MOOD_EVERY: [number, number] = [15 * SECOND, 40 * SECOND]
const DRIFT_EVERY = 3 * SECOND
/** The share of people with each status, at any moment. */
const STATUS_WEIGHTS: Record<StatusId, number> = { working: 46, busy: 13, coffee: 10, break: 17, away: 14 }
const BREAK_ZONES: ZoneId[] = ['garden', 'hearth']
const SQUARE_ZONES: ZoneId[] = ['focus-hall', 'cafe', 'garden', 'hearth']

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
    weighted: <T extends string>(weights: Record<T, number>) => {
      const entries = Object.entries(weights) as [T, number][]
      let r = next() * entries.reduce((sum, [, w]) => sum + w, 0)
      for (const [k, w] of entries) if ((r -= w) < 0) return k
      return entries[entries.length - 1][0]
    },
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

/** Picks someone, favouring my square so it stays lively. */
function pickPerson(people: Person[], rng: Rng) {
  const pool = rng.next() < 0.7 ? people.filter((p) => p.inMySquare) : people
  return rng.pick(pool)
}

/** A coworker with a new status; their time in the zone goes on when it doesn't move them. */
export function changeStatus(person: Person, status: StatusId, at: number, zone?: ZoneId): Person {
  const next = withStatus(person, status, zone)
  return next.zone === person.zone ? next : { ...next, zoneSince: at }
}

export function createSim(seed: number, now: number): SimState {
  const rng = makeRng(seed)
  const people: Person[] = PEOPLE.map((p) => {
    const since = now - Math.floor(rng.next() * 90 * 60 * SECOND)
    return withStatus({ ...p, status: 'away', zone: 'away', zoneSince: since }, rng.weighted(STATUS_WEIGHTS), rng.pick(BREAK_ZONES))
  })
  // Each of the four zones starts with someone from my square in it.
  const square = people.filter((p) => p.inMySquare)
  const offset = Math.floor(rng.next() * square.length)
  SQUARE_ZONES.forEach((zone, i) => {
    const person = square[(offset + i) % square.length]
    Object.assign(person, withStatus(person, statusIn(zone), zone))
  })
  const cities = CITIES.map((c) => ({
    ...c,
    count: Math.round(c.baseCount * activity(localHour(now, c.timezone)) * rng.between([0.9, 1.1])),
  }))
  return {
    seed,
    clock: now,
    people,
    cities,
    globalCount: total(cities),
    events: [],
    nextEventId: 1,
    nextStatusAt: now + rng.between(STATUS_EVERY),
    nextMoodAt: now + rng.between(MOOD_EVERY),
    nextDriftAt: now + DRIFT_EVERY,
    rng: rng.state,
  }
}

/** Runs the world forward by `ms` of simulation time. */
export function advance(state: SimState, ms: number): SimState {
  const rng = makeRng(state.rng)
  const end = state.clock + ms
  let { people, cities, events, nextEventId, nextStatusAt, nextMoodAt, nextDriftAt } = state
  const newEvents: ActivityEvent[] = []

  const replace = (person: Person) => {
    people = people.map((p) => (p.id === person.id ? person : p))
  }

  for (;;) {
    const at = Math.min(nextStatusAt, nextMoodAt, nextDriftAt)
    if (at > end) break
    if (at === nextDriftAt) {
      cities = drift(cities, at, rng)
      nextDriftAt += DRIFT_EVERY
    } else if (at === nextStatusAt) {
      let person: Person
      let status: StatusId
      // Draws both again when nothing would change: that is what keeps the mix at STATUS_WEIGHTS over time.
      do {
        person = pickPerson(people, rng)
        status = rng.weighted(STATUS_WEIGHTS)
      } while (status === person.status)
      replace(changeStatus(person, status, at, rng.pick(BREAK_ZONES)))
      newEvents.push({ id: nextEventId++, at, personId: person.id, type: 'status', from: person.status, status })
      nextStatusAt += rng.between(STATUS_EVERY)
    } else {
      const person = pickPerson(people, rng)
      const mood: MoodId = rng.pick(MOODS.filter((m) => m.id !== person.mood)).id
      replace({ ...person, mood })
      newEvents.push({ id: nextEventId++, at, personId: person.id, type: 'mood', mood })
      nextMoodAt += rng.between(MOOD_EVERY)
    }
  }

  if (newEvents.length) events = [...newEvents.reverse(), ...events].slice(0, EVENTS_CAP)
  return {
    ...state,
    clock: end,
    people,
    cities,
    globalCount: cities === state.cities ? state.globalCount : total(cities),
    events,
    nextEventId,
    nextStatusAt,
    nextMoodAt,
    nextDriftAt,
    rng: rng.state,
  }
}
