import { CITIES } from '../../world/data/cities'
import type { Cause, HelpedId, Institution } from '../../world/types'

/** Not done yet: open or full, as on the board of causes. */
export const isOpen = (cause: Cause) => cause.state !== 'done'

/**
 * Institutions helping `helps` (all when null) in `country` (everywhere when null) and in city `cityId` (anywhere when
 * null), those with open causes first, each with its open count.
 */
export function institutionList(
  institutions: Institution[],
  causes: Cause[],
  helps: HelpedId | null,
  country: string | null = null,
  cityId: string | null = null,
) {
  return institutions
    .filter((i) => helps === null || i.helps === helps)
    .filter((i) => country === null || CITIES.find((c) => c.id === i.cityId)?.country === country)
    .filter((i) => cityId === null || i.cityId === cityId)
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
