import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import atlas from 'world-atlas/countries-50m.json'
import { CITIES } from '../../world/data/cities'
import type { Cause, Institution } from '../../world/types'

// World geography (Natural Earth) ships with the app: no tiles, no keys, works offline.
const topology = atlas as unknown as Topology<{ countries: GeometryCollection; land: GeometryCollection }>

export const MAP_WIDTH = 1000

// Turned 11° so the edge of the map falls in the Bering Strait instead of cutting through Russia.
const projection = geoNaturalEarth1().rotate([-11, 0]).fitWidth(MAP_WIDTH, { type: 'Sphere' })
const yOf = (lat: number) => projection([11, lat])![1]

// Cropped to the latitudes that matter: northern Greenland down to McMurdo Station.
export const MAP_TOP = yOf(84)
export const MAP_HEIGHT = yOf(-83) - MAP_TOP

const path = geoPath(projection).digits(1)
export const LAND_PATH = path(feature(topology, topology.objects.land))!
export const BORDERS_PATH = path(mesh(topology, topology.objects.countries, (a, b) => a !== b))!
export const GRATICULE_PATH = path(geoGraticule10())!

/** Closest two marks may be, in map units: a mark and its ring, with a little room between. */
export const MARK_SPACING = 22

/** Projected cities, nudged apart where they are closer than MARK_SPACING so no mark hides another. */
function spread() {
  const points = CITIES.map((c) => projection([c.lng, c.lat])!)
  for (let moved = true, round = 0; moved && round < 200; round++) {
    moved = false
    for (const a of points) {
      for (const b of points) {
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
        const d = Math.hypot(dx, dy)
        if (a === b || d >= MARK_SPACING) continue
        // Half the missing distance each, plus a hair so rounding cannot leave them touching.
        const push = (MARK_SPACING - d) / 2 + 0.01
        const [ux, uy] = d ? [dx / d, dy / d] : [1, 0]
        a[0] -= ux * push
        a[1] -= uy * push
        b[0] += ux * push
        b[1] += uy * push
        moved = true
      }
    }
  }
  return points
}

/** City positions as percentages of the map box. */
export const CITY_POSITIONS = new Map(
  spread().map(([x, y], i) => [CITIES[i].id, { left: (x / MAP_WIDTH) * 100, top: ((y - MAP_TOP) / MAP_HEIGHT) * 100 }]),
)

type LabelSide = 'top' | 'left' | 'right' | 'bottom'

/** The side of each light where its label fits in the map and covers the fewest other lights. */
export const LABEL_SIDES = new Map(
  [...CITY_POSITIONS].map(([id, { left: x, top: y }]) => {
    // Room for a name plus "Your city", in map percentages: [side, x from, y from, width, height].
    const boxes: [LabelSide, number, number, number, number][] = [
      ['top', x - 6, y - 6, 12, 5],
      ['left', x - 13, y - 2.5, 12, 5],
      ['right', x + 1, y - 2.5, 12, 5],
      ['bottom', x - 6, y + 1, 12, 5],
    ]
    const covered = boxes.map(([, bx, by, w, h]) =>
      bx < 0 || bx + w > 100 || by + h > 100
        ? Infinity
        : [...CITY_POSITIONS.values()].filter((p) => p.left > bx && p.left < bx + w && p.top > by && p.top < by + h).length,
    )
    return [id, boxes[covered.indexOf(Math.min(...covered))][0]]
  }),
)

/** City-local weekday and time, e.g. 'Mon 14:05'. */
export const localTime = (timezone: string, now = Date.now()) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(now).replace(',', '')

export function isNight(timezone: string, now = Date.now()) {
  const hour = Number(localTime(timezone, now).slice(4, 6))
  return hour < 7 || hour >= 19
}

/** The company's giving so far: everyone who supported a cause counts once; full causes are still in progress. */
export function givingTotals(causes: Cause[]) {
  const done = causes.filter((c) => c.state === 'done')
  return {
    causesDone: done.length,
    people: new Set(causes.flatMap((c) => c.supporters)).size,
    institutionsHelped: new Set(done.map((c) => c.institutionId)).size,
    citiesReached: new Set(done.flatMap((c) => (c.cityId ? [c.cityId] : []))).size,
  }
}

/** A city's institutions (based there, or with a cause there), each with its causes in the city. */
export function cityGiving(cityId: string, causes: Cause[], institutions: Institution[]) {
  const here = causes.filter((c) => c.cityId === cityId)
  const needing = here.filter((c) => c.state !== 'done').length
  return {
    institutions: institutions
      .filter((i) => i.cityId === cityId || here.some((c) => c.institutionId === i.id))
      .map((institution) => ({ institution, causes: here.filter((c) => c.institutionId === institution.id) })),
    /** Open or full causes here. */
    needing,
    done: here.length - needing,
  }
}
