import { CITIES } from '../../world/data/cities'
import type { AvatarSpec } from '../../world/types'

export const STEPS = ['name', 'avatar', 'city'] as const
export type Step = (typeof STEPS)[number]

/** The answers so far; kept for the whole visit so going back never loses any. */
export interface Draft {
  name: string
  avatar: AvatarSpec
  /** What is typed in the city field; `cityId` is set once it names a city on the map. */
  cityQuery: string
  cityId: string | null
}

/** Lower case, no accents: 'São' and 'sao' match. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export const searchCities = (query: string) => CITIES.filter((c) => fold(c.name).includes(fold(query)))

export const cityNamed = (name: string) => CITIES.find((c) => fold(c.name) === fold(name))

/** A gentle message when the step's answer is missing or cannot be right; null when it is fine. */
export function problemWith(step: Step, draft: Draft): string | null {
  if (step === 'name' && !draft.name.trim()) return 'We’d love to know what to call you.'
  if (step === 'city' && !draft.cityId) return 'Pick a city from the list, so we can light it up on the map.'
  return null
}
