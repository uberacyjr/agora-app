/**
 * Shared contract of the simulated world. Every screen reads these types
 * through `useWorld` (src/world/store.ts); see the README section "The shared world".
 */

/** An avatar is a face emoji on a coloured disc; pick from AVATAR_FACES / AVATAR_COLORS. */
export interface AvatarSpec {
  face: string
  color: string
}

/** A coworker: anyone can support a cause. */
export interface Person {
  id: string
  name: string
  avatar: AvatarSpec
  cityId: string
}

export interface City {
  id: string
  name: string
  country: string
  continent: 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania' | 'Antarctica'
  lat: number
  lng: number
  /** IANA timezone, e.g. 'Europe/Lisbon'. */
  timezone: string
  /** People working there at the busiest local hour. */
  baseCount: number
  /** Live number of people working right now; drifts with the city's local time. */
  count: number
}

/** The vulnerable people an institution helps; labels in HELPED. */
export type HelpedId = 'children' | 'older-people' | 'disabilities' | 'refugees' | 'homeless' | 'hungry'

/** A nonprofit organisation that helps vulnerable people. */
export interface Institution {
  id: string
  name: string
  /** What it does, in one line; empty for one proposed by name only. */
  does: string
  helps: HelpedId
  cityId: string
  /** A short story; empty for one proposed by name only. */
  story: string
  /** The contact, every part optional; city and country come from `cityId`. The street line. */
  address?: string
  /** Shown as "State / region"; free text, as the city catalogue has none. */
  state?: string
  phone?: string
  email?: string
  /** Written in the sample data; an added institution gets its own from `verifyInstitution` (src/world/verify.ts). */
  verification?: Verification
}

/** Checking: no result yet. Labels in VERIFICATION_LABELS (src/world/verify.ts). */
export type VerificationStatus = 'verified' | 'needs-fixes' | 'unconfirmed' | 'checking'

/** One thing checked about an institution: ok, wrong (found a different value), or unknown (could not tell). */
export interface VerificationCheck {
  /** What was checked, e.g. 'existence', 'address', 'phone', 'email'. */
  what: string
  result: 'ok' | 'wrong' | 'unknown'
  /** Why, in one short sentence. */
  reason: string
  /** The value the check found, when it differs from the institution's. */
  found?: string
}

/** What the verifier says about an institution; the same contract for the simulated and a real verifier. */
export interface Verification {
  status: VerificationStatus
  /** ISO date-time of the check; null while checking. */
  checkedAt: string | null
  checks: VerificationCheck[]
}

/** Hands: time and presence; Skills: what people know how to do; Things: goods to collect. Labels in HELP_KINDS. */
export type HelpKind = 'hands' | 'skills' | 'things'

/** Full: every place taken; done: marked as done by whoever proposed it. */
export type CauseState = 'open' | 'full' | 'done'

/** Something an institution needs; it belongs to the whole company. */
export interface Cause {
  id: string
  institutionId: string
  title: string
  description: string
  /** null when it is remote. */
  cityId: string | null
  /** Day it happens, 'YYYY-MM-DD'. */
  date: string
  kind: HelpKind
  /** How many people it needs. */
  needed: number
  /** Person id, or ME. */
  proposedBy: string
  /** Person ids, and ME; never more than `needed`. */
  supporters: string[]
  state: CauseState
  /** What was achieved, in one line; only when done. */
  achieved?: string
  /** A photo of what was achieved; only sample done causes have one. */
  photo?: { src: string; alt: string }
}

/** support: a coworker supported a cause. */
export type ActivityDetails = { type: 'support'; personId: string; causeId: string }

/** `at` is simulation time (ms epoch). */
export type ActivityEvent = { id: number; at: number } & ActivityDetails

export interface MyProfile {
  name: string
  avatar: AvatarSpec
  cityId: string
}
