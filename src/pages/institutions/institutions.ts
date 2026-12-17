import { CITIES } from '../../world/data/cities'
import type { Cause, HelpedId, Institution } from '../../world/types'
import { countryOf, type Where } from '../causes/board'

/** Lower case, without accents, so 'sao paulo' finds São Paulo. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** Whether the search finds the institution by its name, its city's name or what it does. */
export const matchesSearch = (institution: Institution, search: string) =>
  [institution.name, CITIES.find((c) => c.id === institution.cityId)?.name ?? '', institution.does].some((text) =>
    fold(text).includes(fold(search)),
  )

/** 'Showing 1 result', 'Showing 3 results'. */
export const resultCount = (n: number) => `Showing ${n} ${n === 1 ? 'result' : 'results'}`

/** Not done yet: open or full, as on the board of causes. */
export const isOpen = (cause: Cause) => cause.state !== 'done'

/**
 * Institutions helping `helps` (all when null) in my city `myCityId`, in its country or everywhere, those with open
 * causes first, each with its open count, narrowed by `search`. Every institution has a city, so none is remote.
 */
export function institutionList(
  institutions: Institution[],
  causes: Cause[],
  helps: HelpedId | null,
  where: Exclude<Where, 'remote'> = 'everywhere',
  myCityId = '',
  search = '',
) {
  return institutions
    .filter((i) => helps === null || i.helps === helps)
    .filter((i) => where !== 'city' || i.cityId === myCityId)
    .filter((i) => where !== 'country' || countryOf(i.cityId) === countryOf(myCityId))
    .filter((i) => matchesSearch(i, search))
    .map((institution) => ({
      institution,
      open: causes.filter((c) => c.institutionId === institution.id && isOpen(c)).length,
    }))
    .sort((a, b) => Number(b.open > 0) - Number(a.open > 0))
}

/** An institution's open causes, soonest first; its done ones, newest first; and everyone who supported any, once each. */
export function institutionCauses(causes: Cause[], institutionId: string) {
  const own = causes.filter((c) => c.institutionId === institutionId)
  return {
    open: own.filter(isOpen).sort((a, b) => a.date.localeCompare(b.date)),
    done: own.filter((c) => !isOpen(c)).sort((a, b) => b.date.localeCompare(a.date)),
    supporters: [...new Set(own.flatMap((c) => c.supporters))],
  }
}
