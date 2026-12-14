import { describe, expect, it } from 'vitest'
import { cityNamed, problemWith, searchCities, type Draft } from './onboarding'

const now = new Date(2026, 11, 14) // 14 December 2026
const draft: Draft = {
  name: 'Ana',
  avatar: { face: '🧑🏽', color: '#f3ddd2' },
  cityQuery: 'Lisbon',
  cityId: 'lisbon',
  month: 12,
  year: 2026,
  task: '',
  hobbies: [],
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
  it('needs a name, a city and a join date', () => {
    expect(problemWith('name', { ...draft, name: '  ' }, now)).toBeTruthy()
    expect(problemWith('city', { ...draft, cityId: null }, now)).toBeTruthy()
    expect(problemWith('joined', { ...draft, month: null }, now)).toBeTruthy()
    expect(problemWith('joined', { ...draft, year: null }, now)).toBeTruthy()
  })

  it('refuses a join month in the future but accepts the current one', () => {
    expect(problemWith('joined', draft, new Date(2026, 10, 30))).toBeTruthy()
    expect(problemWith('joined', draft, now)).toBeNull()
  })

  it('lets the task and the hobbies be empty', () => {
    expect(problemWith('task', draft, now)).toBeNull()
    expect(problemWith('hobbies', draft, now)).toBeNull()
  })
})
