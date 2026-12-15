import { describe, expect, it } from 'vitest'
import { cityNamed, problemWith, searchCities, STEPS, type Draft } from './onboarding'

const draft: Draft = {
  name: 'Ana',
  avatar: { face: '🧑🏽', color: '#f3ddd2' },
  cityQuery: 'Lisbon',
  cityId: 'lisbon',
}

describe('city search', () => {
  it('finds cities from part of their name, ignoring case and accents', () => {
    expect(searchCities('lis').map((c) => c.name)).toEqual(['Lisbon'])
    expect(searchCities('SAO').map((c) => c.id)).toEqual(['sao-paulo'])
    expect(searchCities('atlantis')).toEqual([])
  })

  it('recognises a city typed in full', () => {
    expect(cityNamed(' lisbon ')?.id).toBe('lisbon')
    expect(cityNamed('lis')).toBeUndefined()
  })
})

describe('problemWith', () => {
  it('needs a name and a city', () => {
    expect(problemWith('name', { ...draft, name: '  ' })).toBeTruthy()
    expect(problemWith('city', { ...draft, cityId: null })).toBeTruthy()
    expect(problemWith('name', draft)).toBeNull()
    expect(problemWith('city', draft)).toBeNull()
  })

  it('asks only for a name, an avatar and a city', () => {
    expect(STEPS).toEqual(['name', 'avatar', 'city'])
  })
})
