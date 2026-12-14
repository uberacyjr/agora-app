import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import atlas from 'world-atlas/countries-50m.json'
import { CITIES } from '../../world/data/cities'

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

/** City positions as percentages of the map box. */
export const CITY_POSITIONS = new Map(
  CITIES.map((c) => {
    const [x, y] = projection([c.lng, c.lat])!
    return [c.id, { left: (x / MAP_WIDTH) * 100, top: ((y - MAP_TOP) / MAP_HEIGHT) * 100 }]
  }),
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

const BUSIEST = Math.max(...CITIES.map((c) => c.baseCount))

/** Size (1 = the busiest city at its peak) and opacity of a city's light. */
export function light(count: number, night: boolean) {
  const share = Math.sqrt(count / BUSIEST)
  return { scale: 0.35 + 0.65 * share, opacity: Math.min(1, 0.55 + 0.45 * share) * (night ? 0.8 : 1) }
}
