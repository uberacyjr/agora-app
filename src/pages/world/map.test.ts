import { describe, expect, it } from 'vitest'
import { CITY_POSITIONS, isNight, light, localTime } from './map'

const NOW = Date.UTC(2026, 11, 14, 12, 5)

describe('world map', () => {
  it('places every city inside the map', () => {
    for (const [id, { left, top }] of CITY_POSITIONS) {
      expect(left, id).toBeGreaterThan(0)
      expect(left, id).toBeLessThan(100)
      expect(top, id).toBeGreaterThan(0)
      expect(top, id).toBeLessThan(100)
    }
  })

  it('makes a light larger and brighter as its count grows, and dimmer at night', () => {
    expect(light(300, false).scale).toBeGreaterThan(light(100, false).scale)
    expect(light(300, false).opacity).toBeGreaterThan(light(100, false).opacity)
    expect(light(300, true).opacity).toBeLessThan(light(300, false).opacity)
  })

  it('reads the local time of a city', () => {
    expect(localTime('Europe/Lisbon', NOW)).toBe('Mon 12:05')
    expect(isNight('Europe/Lisbon', NOW)).toBe(false)
    expect(localTime('Asia/Tokyo', NOW)).toBe('Mon 21:05')
    expect(isNight('Asia/Tokyo', NOW)).toBe(true)
  })
})
