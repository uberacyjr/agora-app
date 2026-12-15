import { useEffect, useRef, useState } from 'react'
import { DEMO } from '../../world/demo'
import type { NewInstitution } from '../../world/store'
import type { Verification } from '../../world/types'
import { verifyInstitution } from '../../world/verify'

/** What an AI would be doing, one step at a time; the result comes after the last. */
export const checkSteps = (name: string, city: string) => [
  `Searching registries of nonprofits for ${name}`,
  `Checking the address in ${city}`,
  'Checking that the phone belongs to the country',
  'Checking that the email is the institution’s own',
]
/** About 2.6 seconds in all; shorter in demo mode, so takes stay short. */
const STEP_MS = DEMO ? 300 : 650

export interface Check {
  key: string
  /** Steps shown so far, the last one in progress until `verification` arrives. */
  step: number
  verification: Verification | null
}

/** Runs the verifier on an institution being added, with its steps; `of` is the check of exactly that institution. */
export function useInstitutionCheck() {
  const [check, setCheck] = useState<Check | null>(null)
  const run = useRef(0)
  // Unmounted: a check still running must not set state.
  useEffect(() => () => void (run.current = -1), [])

  const start = (institution: NewInstitution) => {
    const mine = ++run.current
    const key = JSON.stringify(institution)
    const count = checkSteps('', '').length
    setCheck({ key, step: 1, verification: null })
    for (let step = 2; step <= count; step++)
      setTimeout(() => run.current === mine && setCheck({ key, step, verification: null }), (step - 1) * STEP_MS)
    const shown = new Promise((resolve) => setTimeout(resolve, count * STEP_MS))
    Promise.all([verifyInstitution(institution), shown]).then(([verification]) => {
      if (run.current === mine) setCheck({ key, step: count, verification })
    })
  }
  /** Null when no check ran for this institution, or the form changed since. */
  const of = (institution: NewInstitution) => (check?.key === JSON.stringify(institution) ? check : null)
  return { start, of }
}
