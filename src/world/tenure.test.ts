import { describe, expect, it } from 'vitest'
import { monthsAgo, tenure } from './tenure'

const now = new Date(2026, 11, 14) // 14 December 2026
const tierAfter = (months: number) => tenure(monthsAgo(months, now), now).tier

describe('tenure', () => {
  it('gives the tier from the join date', () => {
    expect(tierAfter(5)).toBe('new')
    expect(tierAfter(6)).toBe('olive')
    expect(tierAfter(2 * 12 + 11)).toBe('olive')
    expect(tierAfter(3 * 12)).toBe('bronze')
    expect(tierAfter(6 * 12)).toBe('silver')
    expect(tierAfter(10 * 12)).toBe('gold')
  })

  it('labels the time at the company', () => {
    expect(tenure({ month: 12, year: 2023 }, now).label).toBe('3 years')
    expect(tenure({ month: 12, year: 2025 }, now).label).toBe('1 year')
    expect(tenure({ month: 4, year: 2026 }, now).label).toBe('8 months')
    expect(tenure({ month: 12, year: 2026 }, now).label).toBe('Less than a month')
  })

  it('counts across year boundaries', () => {
    expect(monthsAgo(12, now)).toEqual({ month: 12, year: 2025 })
    expect(monthsAgo(13, now)).toEqual({ month: 11, year: 2025 })
  })
})
