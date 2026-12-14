import { HOBBIES, ZONES } from '../../world/catalog'
import type { HobbyId, Person, ZoneId } from '../../world/types'

/** The illustration's own units; the page scales them to the width it has. */
export const SCENE = { width: 1200, height: 660 }

export const SQUARE_ZONES = ZONES.filter((z) => z.id !== 'away')

/** Places per zone: enough for the whole square (30 people and me) to gather in one. */
const PLACES = 32
const COLUMNS = 8

/** First place of each zone, and the odd step that scatters people over its places. */
const FLOORS: Record<Exclude<ZoneId, 'away'>, { x: number; y: number; step: number }> = {
  'focus-hall': { x: 92, y: 138, step: 13 },
  cafe: { x: 692, y: 138, step: 11 },
  garden: { x: 92, y: 468, step: 19 },
  hearth: { x: 692, y: 468, step: 21 },
}

/** Where people who go offline leave the square. */
const GATE = { x: 600, y: 640 }

/**
 * Where a person stands. Everyone owns one place per zone (the step is coprime
 * with PLACES), so two people never share one and nobody shifts when others move.
 */
export function placeOf(index: number, zone: ZoneId) {
  if (zone === 'away') return GATE
  const floor = FLOORS[zone]
  const place = (index * floor.step) % PLACES
  const column = place % COLUMNS
  const row = Math.floor(place / COLUMNS)
  return { x: floor.x + column * 58 + (row % 2) * 20, y: floor.y + row * 50 + (column % 2) * 10 }
}

export const sharedHobbies = (person: Person, mine: HobbyId[]) => person.hobbies.filter((h) => mine.includes(h))

export const hobbyOf = (id: HobbyId) => HOBBIES.find((h) => h.id === id)!

/** Brand names keep their capitals in a sentence. */
const BRANDS: HobbyId[] = ['crossfit', 'hyrox']

/** e.g. 'hiking and CrossFit' */
export const hobbyList = (ids: HobbyId[]) =>
  new Intl.ListFormat('en').format(
    ids.map((id) => (BRANDS.includes(id) ? hobbyOf(id).label : hobbyOf(id).label.toLowerCase())),
  )

/** e.g. '1 h 4 min 09 s' */
export function formatDuration(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(seconds / 3600)
  const min = Math.floor(seconds / 60) % 60
  const s = seconds % 60
  if (h) return `${h} h ${min} min ${String(s).padStart(2, '0')} s`
  return min ? `${min} min ${String(s).padStart(2, '0')} s` : `${s} s`
}
