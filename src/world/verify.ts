import { useEffect, useReducer } from 'react'
import { CITIES } from './data/cities'
import type { Institution, Verification, VerificationCheck, VerificationStatus } from './types'

/** The badge text of each status; the emoji is decoration, the label is what is read. */
export const VERIFICATION_LABELS: Record<VerificationStatus, { label: string; emoji: string }> = {
  verified: { label: 'Verified institution', emoji: '✓' },
  'needs-fixes': { label: 'Needs fixes', emoji: '✎' },
  unconfirmed: { label: 'Could not confirm', emoji: '?' },
  checking: { label: 'Checking…', emoji: '⏳' },
}

/** Until the first verification arrives. */
export const CHECKING: Verification = { status: 'checking', checkedAt: null, checks: [] }

const DELAY_MS = 600

/** What the verifier looks at; an institution being added has no id yet. */
export type Checkable = Pick<Institution, 'name' | 'cityId' | 'address' | 'phone' | 'email' | 'verification'>

/** International calling code of each country in the city catalogue; Antarctica has none. */
const CALLING_CODES: Record<string, string> = {
  Argentina: '54', Australia: '61', Brazil: '55', Canada: '1', Colombia: '57', Egypt: '20', France: '33', Germany: '49',
  Ghana: '233', Greece: '30', India: '91', Ireland: '353', Japan: '81', Kenya: '254', Mexico: '52', Morocco: '212',
  Netherlands: '31', 'New Zealand': '64', Nigeria: '234', Peru: '51', Philippines: '63', Poland: '48', Portugal: '351',
  Singapore: '65', 'South Africa': '27', 'South Korea': '82', Spain: '34', Sweden: '46', Türkiye: '90',
  'United Arab Emirates': '971', 'United Kingdom': '44', 'United States': '1', Vietnam: '84',
}

const FREE_MAIL =
  /^(gmail\.com|googlemail\.com|icloud\.com|me\.com|aol\.com|proton\.me|protonmail\.com|live\.com|msn\.com|uol\.com\.br|bol\.com\.br|terra\.com\.br|(yahoo|ymail|hotmail|outlook|gmx|yandex)\.[a-z]{2,3}(\.[a-z]{2})?)$/

/** Lower case letters and digits only, accents dropped. */
const squash = (text: string) => text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')

function checkPhone(typed: string, country: string | undefined): VerificationCheck {
  const code = country && CALLING_CODES[country]
  // 00 is how much of the world dials +.
  const phone = typed.replace(/^00/, '+')
  const digits = phone.replace(/\D/g, '')
  if (!/^\+?[\d\s\-()]+$/.test(phone) || digits.length < 7 || digits.length > 15)
    return { what: 'phone', result: 'wrong', reason: 'A phone number has 7 to 15 digits, with only spaces, +, -, ( and ) between them.' }
  if (!code) return { what: 'phone', result: 'ok', reason: 'The number has a plausible length.' }
  if (!phone.startsWith('+'))
    return {
      what: 'phone',
      result: 'wrong',
      reason: `It has no country code; numbers in ${country} start with +${code}.`,
      found: `+${code} ${phone.replace(/^[\s(]*0+/, '')}`,
    }
  if (digits.startsWith(code)) return { what: 'phone', result: 'ok', reason: `+${code} is ${country}’s country code, and the number has a plausible length.` }
  // Another country's code, known to us or set apart by a space: the rest of the number is kept.
  const other = Object.values(CALLING_CODES).find((c) => digits.startsWith(c)) ?? phone.match(/^\+\s*(\d{1,3})[\s-]/)?.[1]
  const rest = other && (phone.match(new RegExp(`^\\+\\s*${other}[\\s\\-]+(.+)$`))?.[1] ?? digits.slice(other.length))
  return {
    what: 'phone',
    result: 'wrong',
    reason: `It starts with another country’s code; numbers in ${country} start with +${code}.`,
    ...(rest && { found: `+${code} ${rest}` }),
  }
}

function checkEmail(email: string, name: string): VerificationCheck {
  const domain = email.split('@')[1]?.toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { what: 'email', result: 'wrong', reason: 'It is not an email address like name@example.org.' }
  if (FREE_MAIL.test(domain))
    return { what: 'email', result: 'wrong', reason: `${domain} is a free-mail provider, not the institution’s own domain.` }
  const words = name.split(/[\s-]+/).map(squash)
  const initials = words.map((w) => w[0] ?? '').join('')
  if (!words.some((w) => w.length >= 4 && squash(domain).includes(w)) && !(initials.length >= 3 && squash(domain).includes(initials)))
    return { what: 'email', result: 'wrong', reason: `The domain ${domain} has nothing to do with the institution’s name.` }
  return { what: 'email', result: 'ok', reason: `${domain} matches the institution’s name.` }
}

/**
 * The simulated check of an institution added in the browser: plausibility rules over its own data, so the same data
 * always gives the same result. A wrong check carries `found` only when a rule knows the right value.
 */
export function checkInstitution(institution: Checkable): Verification {
  const country = CITIES.find((c) => c.id === institution.cityId)?.country
  const checks: VerificationCheck[] = [
    institution.address
      ? { what: 'address', result: 'ok', reason: `A street address in ${country ?? 'its city'}, as given.` }
      : { what: 'address', result: 'unknown', reason: 'No address was given, so there is nothing to look up.' },
  ]
  if (institution.phone) checks.push(checkPhone(institution.phone, country))
  if (institution.email) checks.push(checkEmail(institution.email, institution.name))
  if (!institution.phone && !institution.email)
    checks.push({ what: 'contact', result: 'unknown', reason: 'No phone or email was given, so there is no way to reach it.' })
  const status: VerificationStatus = checks.some((c) => c.result === 'wrong')
    ? 'needs-fixes'
    : checks.some((c) => c.result === 'unknown')
      ? 'unconfirmed'
      : 'verified'
  return { status, checkedAt: new Date().toISOString(), checks }
}

/**
 * The verifier: everything the app knows about whether an institution is real and its details are right.
 * In this preview it is simulated: a sample institution has its record from the sample data, and one added in the
 * browser is checked by `checkInstitution`. A real service (registries, public APIs, an AI reading them) replaces this function.
 */
export function verifyInstitution(institution: Checkable): Promise<Verification> {
  const verification = institution.verification ?? checkInstitution(institution)
  return new Promise((resolve) => setTimeout(() => resolve(verification), DELAY_MS))
}

/** Results by institution content, so each institution is checked once per load wherever it is shown. */
const pending = new Map<string, Promise<Verification>>()
const results = new Map<string, Verification>()

/** The institution's verification: its own record, or the verifier's, `CHECKING` until that arrives. */
export function useVerification(institution: Institution): Verification {
  const key = JSON.stringify(institution)
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    if (institution.verification || results.has(key)) return
    let live = true
    if (!pending.has(key)) pending.set(key, verifyInstitution(institution).then((v) => (results.set(key, v), v)))
    pending.get(key)!.then(() => {
      if (live) rerender()
    })
    return () => {
      live = false
    }
  }, [institution, key])
  return institution.verification ?? results.get(key) ?? CHECKING
}
