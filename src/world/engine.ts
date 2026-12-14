import { MOODS, ZONES } from './catalog'
import { CITIES } from './data/cities'
import { PEOPLE } from './data/people'
import type { ActivityEvent, City, MoodId, Person, ZoneId } from './types'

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
  nextMoveAt: number
  nextMoodAt: number
  nextDriftAt: number
}

export const EVENTS_CAP = 50

const SECOND = 1000
const MOVE_EVERY: [number, number] = [6 * SECOND, 18 * SECOND]
const MOOD_EVERY: [number, number] = [15 * SECOND, 40 * SECOND]
const DRIFT_EVERY = 3 * SECOND
const ZONE_WEIGHTS: Record<ZoneId, number> = { 'focus-hall': 40, cafe: 12, garden: 12, hearth: 16, away: 20 }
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
    weighted: <T extends string>(weights: Record<T, number>, exclude?: T) => {
      const entries = (Object.entries(weights) as [T, number][]).filter(([k]) => k !== exclude)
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

export function createSim(seed: number, now: number): SimState {
  const rng = makeRng(seed)
  const people: Person[] = PEOPLE.map((p) => ({
    ...p,
    zone: rng.weighted(ZONE_WEIGHTS),
    zoneSince: now - Math.floor(rng.next() * 90 * 60 * SECOND),
  }))
  // Each of the four zones starts with someone from my square in it.
  const square = people.filter((p) => p.inMySquare)
  const offset = Math.floor(rng.next() * square.length)
  SQUARE_ZONES.forEach((zone, i) => (square[(offset + i) % square.length].zone = zone))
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
    nextMoveAt: now + rng.between(MOVE_EVERY),
    nextMoodAt: now + rng.between(MOOD_EVERY),
    nextDriftAt: now + DRIFT_EVERY,
    rng: rng.state,
  }
}

/** Runs the world forward by `ms` of simulation time. */
export function advance(state: SimState, ms: number): SimState {
  const rng = makeRng(state.rng)
  const end = state.clock + ms
  let { people, cities, events, nextEventId, nextMoveAt, nextMoodAt, nextDriftAt } = state
  const newEvents: ActivityEvent[] = []

  const replace = (person: Person) => {
    people = people.map((p) => (p.id === person.id ? person : p))
  }

  for (;;) {
    const at = Math.min(nextMoveAt, nextMoodAt, nextDriftAt)
    if (at > end) break
    if (at === nextDriftAt) {
      cities = drift(cities, at, rng)
      nextDriftAt += DRIFT_EVERY
    } else if (at === nextMoveAt) {
      const person = pickPerson(people, rng)
      const zone = rng.weighted(ZONE_WEIGHTS, person.zone)
      const from = person.zone
      replace({ ...person, zone, zoneSince: at })
      const base = { id: nextEventId++, at, personId: person.id }
      newEvents.push(
        from === 'away'
          ? { ...base, type: 'joined', zone }
          : { ...base, type: ZONES.find((z) => z.id === zone)!.isBreak ? 'break' : 'moved', from, zone },
      )
      nextMoveAt += rng.between(MOVE_EVERY)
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
    nextMoveAt,
    nextMoodAt,
    nextDriftAt,
    rng: rng.state,
  }
}
