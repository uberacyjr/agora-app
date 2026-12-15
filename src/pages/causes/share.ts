import { HELP_KINDS, HELPED } from '../../world/catalog'
import { CITIES } from '../../world/data/cities'
import { INSTITUTIONS } from '../../world/data/giving'
import type { Cause, Institution } from '../../world/types'
import { formatDay } from './board'

/** The id a shared preview gets; it never reaches the store. */
export const SHARED_ID = 'shared'

/**
 * A cause proposed in someone's browser, compact for a link: title, description, city (null when remote), date,
 * kind, needed, and the institution's sample id, or the institution itself (name, helps, city, does).
 */
type Payload = [string, string, string | null, string, string, number, string | [string, string, string, string]]

const toBase64Url = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')

const fromBase64Url = (text: string) =>
  new TextDecoder('utf-8', { fatal: true }).decode(
    Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)),
  )

const isSample = (institution: Institution) => INSTITUTIONS.some((i) => i.id === institution.id)

/** The cause and, unless it is a sample one, its institution, as a URL-safe string. */
export function encodeShared(cause: Cause, institution: Institution): string {
  const payload: Payload = [
    cause.title,
    cause.description,
    cause.cityId,
    cause.date,
    cause.kind,
    cause.needed,
    isSample(institution) ? institution.id : [institution.name, institution.helps, institution.cityId, institution.does],
  ]
  return toBase64Url(JSON.stringify(payload))
}

/** The shared cause and its institution, or null when the text is damaged or names something unknown. */
export function decodeShared(text: string): { cause: Cause; institution: Institution } | null {
  let p: unknown
  try {
    p = JSON.parse(fromBase64Url(text))
  } catch {
    return null
  }
  const str = (v: unknown) => typeof v === 'string' && v.trim() !== ''
  const city = (v: unknown) => CITIES.some((c) => c.id === v)
  if (!Array.isArray(p) || p.length !== 7) return null
  const [title, description, cityId, date, kind, needed, inst] = p
  if (!str(title) || typeof description !== 'string' || !(cityId === null || city(cityId))) return null
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)) || !HELP_KINDS.some((k) => k.id === kind)) return null
  if (!Number.isInteger(needed) || needed < 1) return null

  let institution: Institution | undefined
  if (typeof inst === 'string') institution = INSTITUTIONS.find((i) => i.id === inst)
  else if (Array.isArray(inst) && inst.length === 4) {
    const [name, helps, instCity, does] = inst
    if (str(name) && HELPED.some((h) => h.id === helps) && city(instCity) && typeof does === 'string')
      institution = { id: SHARED_ID, name, helps, cityId: instCity, does, story: '' }
  }
  if (!institution) return null

  return {
    cause: {
      id: SHARED_ID,
      institutionId: institution.id,
      title,
      description,
      cityId,
      date,
      kind,
      needed,
      proposedBy: '',
      supporters: [],
      state: 'open',
    },
    institution,
  }
}

/**
 * The link to a cause: a sample one by its id, a proposed one (`ownCause`) carried inside the link.
 * `origin` and `base` are the site's, like 'https://example.github.io' and '/agora-app/'.
 */
export function shareLink(cause: Cause, institution: Institution, ownCause: boolean, demo: boolean, origin: string, base: string) {
  const query = ownCause ? `shared=${encodeShared(cause, institution)}` : `cause=${encodeURIComponent(cause.id)}`
  return `${origin}${base}causes?${query}${demo ? '&demo' : ''}`
}

/** One line naming the cause, the institution, the place and the day, then the link. */
export function shareMessage(cause: Cause, institution: Institution, link: string) {
  const place = cause.cityId ? `in ${CITIES.find((c) => c.id === cause.cityId)!.name}` : 'remotely'
  return `${cause.title}, with ${institution.name}, ${place} on ${formatDay(cause.date)}. Lend a hand on Agora:\n${link}`
}
