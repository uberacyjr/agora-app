import type { Person, ZoneId } from '../../world/types'

/** The floor's own units; the page scales them to the width it has. */
export const FLOOR = { width: 1340, height: 646 }

interface Point {
  x: number
  y: number
}

export interface DeskPlace extends Point {
  /** Whether the desk is above or below the person, who sits at `x`, `y`. */
  side: 'above' | 'below'
}

/** Two rows of pods; in each pod, people sit face to face across their desks. */
const DESK_ROWS: { y: number; side: DeskPlace['side'] }[] = [
  { y: 84, side: 'below' },
  { y: 186, side: 'above' },
  { y: 246, side: 'below' },
  { y: 348, side: 'above' },
]
const DESK_COLUMNS = 16

/** In the middle of the floor. */
const MY_DESK: Point = { x: 612, y: 186 }

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

const ALL_DESKS = DESK_ROWS.flatMap((row) =>
  Array.from({ length: DESK_COLUMNS }, (_, i): DeskPlace => ({ ...row, x: 100 + i * 66 + Math.floor(i / 4) * 50 })),
).sort((a, b) => distance(a, MY_DESK) - distance(b, MY_DESK))

/**
 * Everyone's desk, in the order of the floor's people: me, then my square around me, then the others.
 */
export const DESKS = ALL_DESKS.slice(0, 61)

/** Where no one sits; plants stand there. */
export const SPARE_DESKS = ALL_DESKS.slice(61)

export type LoungeId = Exclude<ZoneId, 'focus-hall' | 'away'>

/** The places to click, with the zone of the shared world that each one stands for. */
export const LOUNGES: { id: LoungeId; label: string; x: number; width: number }[] = [
  { id: 'cafe', label: 'Coffee machine', x: 12, width: 434 },
  { id: 'hearth', label: 'Sofas', x: 458, width: 424 },
  { id: 'garden', label: 'Terrace', x: 894, width: 434 },
]
export const LOUNGE_TOP = 396
export const LOUNGE_HEIGHT = 238

const GAP = 46
const LOUNGE_ROWS = [464, 510, 556, 602]

/** Standing places around a point: the nearest first, leaving a gap between people while there is room. */
function standing(left: number, around: Point) {
  const order = (p: Point & { odd: boolean }) => distance(p, around) + (p.odd ? 300 : 0)
  return LOUNGE_ROWS.flatMap((y, row) =>
    // The first row leaves room for the coffee bar, or the trees.
    Array.from({ length: row ? 8 : 3 }, (_, i) => ({ x: left + i * GAP, y, odd: (row + i) % 2 === 1 })),
  ).sort((a, b) => order(a) - order(b))
}

/** Three seats per sofa. */
export const SOFAS: DeskPlace[] = [
  { x: 552, y: LOUNGE_ROWS[0], side: 'below' },
  { x: 788, y: LOUNGE_ROWS[0], side: 'below' },
  { x: 552, y: LOUNGE_ROWS[3], side: 'above' },
  { x: 788, y: LOUNGE_ROWS[3], side: 'above' },
]

/** The places of each lounge, in the order people take them. */
export const SPOTS: Record<LoungeId, Point[]> = {
  cafe: standing(100, { x: 330, y: 464 }),
  garden: standing(924, { x: 1085, y: 533 }),
  hearth: [
    ...[0, -1, 1].flatMap((seat) => SOFAS.map(({ x, y }) => ({ x: x + seat * GAP, y }))),
    // Then the cushions on the rug.
    ...LOUNGE_ROWS.slice(1, 3).flatMap((y) => Array.from({ length: 8 }, (_, i) => ({ x: 509 + i * GAP, y }))),
  ],
}

/** Who has which place in which lounge, by person id. */
export type Taken = Record<string, { zone: ZoneId; spot: number }>

/**
 * Gives those who just arrived in a lounge its first free place. Everyone else stays where they are,
 * and when nobody came or left the result is `taken` itself.
 */
export function takeSpots(taken: Taken, people: Person[]): Taken {
  const staying = people.filter((p) => taken[p.id]?.zone === p.zone)
  const arriving = people.filter((p) => p.zone in SPOTS && !staying.includes(p))
  if (!arriving.length && staying.length === Object.keys(taken).length) return taken
  const next: Taken = Object.fromEntries(staying.map((p) => [p.id, taken[p.id]]))
  for (const { id, zone } of arriving) {
    const used = Object.values(next).filter((t) => t.zone === zone)
    let spot = 0
    while (used.some((t) => t.spot === spot)) spot++
    next[id] = { zone, spot }
  }
  return next
}

/** Where people who go offline leave the floor. */
export const DOOR: Point = { x: 1290, y: 66 }

/** Where the person at `index` of the floor's people is. */
export function placeOf(index: number, { id, zone }: Person, taken: Taken): Point {
  if (zone === 'away') return DOOR
  if (zone === 'focus-hall') return DESKS[index]
  const spots = SPOTS[zone]
  return spots[taken[id].spot % spots.length]
}
