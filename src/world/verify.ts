import { useEffect, useReducer } from 'react'
import type { Institution, Verification, VerificationStatus } from './types'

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

/**
 * The verifier: everything the app knows about whether an institution is real and its details are right.
 * In this preview it is simulated: a sample institution has its record from the sample data, and one added in the
 * browser cannot be looked up. A real service (registries, public APIs, an AI reading them) replaces this function.
 */
export function verifyInstitution(institution: Institution): Promise<Verification> {
  const verification: Verification = institution.verification ?? {
    status: 'unconfirmed',
    checkedAt: new Date().toISOString(),
    checks: [{ what: 'existence', result: 'unknown', reason: 'A coworker added it; there is no registry to look it up in yet.' }],
  }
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
