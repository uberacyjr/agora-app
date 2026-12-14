import { CITIES } from '../../world/data/cities'
import type { AvatarSpec, HobbyId } from '../../world/types'

export const STEPS = ['name', 'avatar', 'city', 'joined', 'task', 'hobbies'] as const
export type Step = (typeof STEPS)[number]

export const MAX_HOBBIES = 5

/** The answers so far; kept for the whole visit so going back never loses any. */
export interface Draft {
  name: string
  avatar: AvatarSpec
  /** What is typed in the city field; `cityId` is set once it names a city on the map. */
  cityQuery: string
  cityId: string | null
  /** 1–12, or null until chosen. */
  month: number | null
  year: number | null
  task: string
  hobbies: HobbyId[]
}

/** Lower case, no accents: 'São' and 'sao' match. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export const searchCities = (query: string) => CITIES.filter((c) => fold(c.name).includes(fold(query)))

export const cityNamed = (name: string) => CITIES.find((c) => fold(c.name) === fold(name))

/** A gentle message when the step's answer is missing or cannot be right; null when it is fine. */
export function problemWith(step: Step, draft: Draft, now = new Date()): string | null {
  if (step === 'name' && !draft.name.trim()) return 'We’d love to know what to call you.'
  if (step === 'city' && !draft.cityId) return 'Pick a city from the list, so we can light it up on the map.'
  if (step === 'joined') {
    const { month, year } = draft
    if (!month || !year) return 'Pick a month and a year. Your best guess is fine.'
    if (year * 12 + month > now.getFullYear() * 12 + now.getMonth() + 1)
      return 'That month is still to come. Could it be an earlier one?'
  }
  return null
}
