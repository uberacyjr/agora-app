import type { JoinDate } from './types'

export type TenureTier = 'new' | 'olive' | 'bronze' | 'silver' | 'gold'

export const TENURE_TIERS: { id: TenureTier; label: string }[] = [
  { id: 'new', label: 'New to the company 🌱' },
  { id: 'olive', label: 'Olive laurel' },
  { id: 'bronze', label: 'Bronze laurel' },
  { id: 'silver', label: 'Silver laurel' },
  { id: 'gold', label: 'Gold laurel' },
]

export interface Tenure {
  months: number
  /** Time at the company, e.g. '3 years', '8 months'. */
  label: string
  tier: TenureTier
}

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`

/** Tiers: new < 6 months ≤ olive < 3 years ≤ bronze < 6 ≤ silver < 10 ≤ gold. */
export function tenure(joined: JoinDate, now = new Date()): Tenure {
  const months = Math.max(0, (now.getFullYear() - joined.year) * 12 + now.getMonth() + 1 - joined.month)
  const label =
    months === 0 ? 'Less than a month' : months < 12 ? plural(months, 'month') : plural(Math.floor(months / 12), 'year')
  const tier: TenureTier =
    months < 6 ? 'new' : months < 36 ? 'olive' : months < 72 ? 'bronze' : months < 120 ? 'silver' : 'gold'
  return { months, label, tier }
}

/** The join date `monthsAgo` months before `now`. */
export function monthsAgo(monthsAgo: number, now = new Date()): JoinDate {
  const index = now.getFullYear() * 12 + now.getMonth() - monthsAgo
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}
