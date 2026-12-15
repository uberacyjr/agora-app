import { CITIES } from '../../world/data/cities'
import type { Cause, HelpedId, HelpKind, Institution } from '../../world/types'
import { EMPTY_INSTITUTION, institutionProblems, type InstitutionDraft } from '../institutions/institutionDraft'

export type Place = 'anywhere' | 'mine' | 'remote'

export interface Filters {
  /** My country's causes and the remote ones, or every cause. */
  scope: 'country' | 'everywhere'
  kind: HelpKind | 'all'
  helps: HelpedId | 'all'
  place: Place
}

export const NO_FILTERS: Filters = { scope: 'country', kind: 'all', helps: 'all', place: 'anywhere' }

export const countryOf = (cityId: string) => CITIES.find((c) => c.id === cityId)?.country

/** Keeps the causes that match every filter; `myCityId` is where "my city" is, and its country "my country". */
export function filterCauses(causes: Cause[], filters: Filters, institutions: Institution[], myCityId: string) {
  const myCountry = countryOf(myCityId)
  return causes.filter((c) => {
    if (filters.scope === 'country' && c.cityId !== null && countryOf(c.cityId) !== myCountry) return false
    if (filters.kind !== 'all' && c.kind !== filters.kind) return false
    if (filters.helps !== 'all' && institutions.find((i) => i.id === c.institutionId)?.helps !== filters.helps) return false
    if (filters.place === 'mine') return c.cityId === myCityId
    if (filters.place === 'remote') return c.cityId === null
    return true
  })
}

/** Open causes, closest date first; apart, full ones by date, then done ones, most recent first. */
export function orderBoard(causes: Cause[]) {
  const byDate = (a: Cause, b: Cause) => a.date.localeCompare(b.date)
  const inState = (state: Cause['state']) => causes.filter((c) => c.state === state).sort(byDate)
  return { open: inState('open'), apart: [...inState('full'), ...inState('done').reverse()] }
}

/** What the propose form holds; selects and fields are '' until chosen. */
export interface CauseDraft {
  /** An institution id, or NEW_INSTITUTION. */
  institutionId: string
  newName: string
  newHelps: HelpedId | ''
  newCityId: string
  /** The new institution's contact; each one optional. */
  newAddress: string
  newState: string
  newPhone: string
  newEmail: string
  title: string
  description: string
  kind: HelpKind | ''
  /** A city id, or REMOTE. */
  cityId: string
  /** 'YYYY-MM-DD'. */
  date: string
  needed: string
}

export const NEW_INSTITUTION = 'new'
export const REMOTE = 'remote'

export const EMPTY_DRAFT: CauseDraft = {
  institutionId: '',
  newName: '',
  newHelps: '',
  newCityId: '',
  newAddress: '',
  newState: '',
  newPhone: '',
  newEmail: '',
  title: '',
  description: '',
  kind: '',
  cityId: '',
  date: '',
  needed: '',
}

/** Today in the visitor's own time zone, 'YYYY-MM-DD'. */
export function today(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/**
 * A filled-in draft, two weeks from `todayDate`, for `institution` in its city (by default the homework club in Lisbon).
 * For NEW_INSTITUTION it fills in a new one too, with a fictional contact (example.org, a phone that rings nobody).
 */
export function exampleDraft(todayDate: string, institution: Pick<Institution, 'id' | 'cityId'> = { id: 'farolim', cityId: 'lisbon' }): CauseDraft {
  const date = new Date(`${todayDate}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + 14)
  return {
    ...EMPTY_DRAFT,
    institutionId: institution.id,
    ...(institution.id === NEW_INSTITUTION && {
      newName: 'Corner Library',
      newHelps: 'children',
      newCityId: institution.cityId,
      newAddress: 'Jirón de los Cuentos 5',
      newState: 'Lima Province',
      newPhone: '+51 000 000 109',
      newEmail: 'hello@corner-library.example.org',
    }),
    title: 'A Saturday of helping hands',
    description:
      'Four people to spend a Saturday morning wherever the institution needs them most: sorting donations, cooking, painting or simply keeping people company.',
    kind: 'hands',
    cityId: institution.cityId,
    date: date.toISOString().slice(0, 10),
    needed: '4',
  }
}

/** The new institution in a draft, as the institution form holds it. */
export const newInstitutionDraft = (draft: CauseDraft): InstitutionDraft => ({
  ...EMPTY_INSTITUTION,
  name: draft.newName,
  helps: draft.newHelps,
  cityId: draft.newCityId,
  address: draft.newAddress,
  state: draft.newState,
  phone: draft.newPhone,
  email: draft.newEmail,
})

/** What to fix, beside each field; empty when the draft can be proposed. A new institution must not share a name with one of `institutions`. */
export function problemsWith(
  draft: CauseDraft,
  todayDate: string,
  institutions: Institution[] = [],
): Partial<Record<keyof CauseDraft, string>> {
  const problems: Partial<Record<keyof CauseDraft, string>> = {}
  if (!draft.institutionId) problems.institutionId = 'Choose the institution, or add a new one.'
  if (draft.institutionId === NEW_INSTITUTION) {
    const found = institutionProblems(newInstitutionDraft(draft), institutions, false)
    for (const [name, problem] of Object.entries(found))
      problems[`new${name[0].toUpperCase()}${name.slice(1)}` as keyof CauseDraft] = problem
  }
  if (!draft.title.trim()) problems.title = 'Give the cause a short title.'
  if (!draft.description.trim()) problems.description = 'Say what is needed.'
  if (!draft.kind) problems.kind = 'Choose the kind of help.'
  if (!draft.cityId) problems.cityId = 'Choose a city, or remote.'
  if (!draft.date) problems.date = 'Choose the day.'
  else if (draft.date < todayDate) problems.date = 'That day has passed; choose today or later.'
  const needed = Number(draft.needed)
  if (!draft.needed.trim() || !Number.isInteger(needed) || needed < 2 || needed > 50)
    problems.needed = 'Ask for 2 to 50 people.'
  return problems
}

/** A day as people read it, e.g. 'Sat 9 Jan 2027'. */
export const formatDay = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
