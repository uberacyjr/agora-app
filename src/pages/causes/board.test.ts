import { describe, expect, it } from 'vitest'
import { INSTITUTIONS, sampleCauses } from '../../world/data/giving'
import type { Cause } from '../../world/types'
import {
  EMPTY_DRAFT,
  exampleDraft,
  filterCauses,
  NEW_INSTITUTION,
  NO_FILTERS,
  orderBoard,
  problemsWith,
  today,
  type Filters,
} from './board'

const causes = sampleCauses(Date.UTC(2026, 11, 14, 12))
const titles = (list: Cause[]) => list.map((c) => c.title)
const filter = (changes: Partial<Filters>, myCityId = 'lisbon') =>
  titles(filterCauses(causes, { ...NO_FILTERS, ...changes }, INSTITUTIONS, myCityId))

describe('filters', () => {
  it('keeps everything with no filter', () => {
    expect(filter({})).toHaveLength(causes.length)
  })

  it('filters by kind of help', () => {
    const things = filterCauses(causes, { ...NO_FILTERS, kind: 'things' }, INSTITUTIONS, 'lisbon')
    expect(things.length).toBeGreaterThan(0)
    expect(things.every((c) => c.kind === 'things')).toBe(true)
  })

  it('filters by who the institution helps', () => {
    expect(filter({ helps: 'older-people' })).toEqual(['A winter walk and fika', 'Video-call lessons'])
  })

  it('filters by my city, remote or anywhere', () => {
    expect(filter({ place: 'mine' })).toEqual(['Maths homework afternoons', 'A morning at the science museum'])
    expect(filter({ place: 'remote' })).toEqual(['English conversation by video', 'A website for the reading room'])
    expect(filter({ place: 'mine' }, 'tokyo')).toEqual([])
  })

  it('combines filters', () => {
    expect(filter({ kind: 'skills', helps: 'children', place: 'remote' })).toEqual(['A website for the reading room'])
    expect(filter({ kind: 'hands', place: 'remote' })).toEqual([])
  })
})

describe('order', () => {
  it('puts open causes first, closest date at the top, and full and done ones apart', () => {
    const { open, apart } = orderBoard(causes)
    expect(open.every((c) => c.state === 'open')).toBe(true)
    expect(open.map((c) => c.date)).toEqual(open.map((c) => c.date).sort())
    expect(titles(open).slice(0, 2)).toEqual(['Saturday community kitchen', 'English conversation by video'])
    expect(apart.map((c) => c.state)).toEqual(['full', 'full', 'done', 'done', 'done', 'done'])
    expect(titles(apart)).toEqual([
      'Winter coats for families',
      'A morning at the science museum',
      'Sleeping bag sorting evening',
      'Video-call lessons',
      'Cooking on a tight budget',
      'Timber for classroom ramps',
    ])
  })
})

describe('propose form checks', () => {
  const TODAY = '2026-12-14'
  const example = exampleDraft(TODAY)

  it('accepts the example', () => {
    expect(problemsWith(example, TODAY)).toEqual({})
    expect(example.date > TODAY).toBe(true)
  })

  it('fills the example in for the chosen institution, in its city, with room for a coworker to join', () => {
    const draft = exampleDraft(TODAY, { id: 'night-kettle', cityId: 'toronto' })
    expect([draft.institutionId, draft.cityId]).toEqual(['night-kettle', 'toronto'])
    // Me, a coworker, and the last place left for people.
    expect(Number(draft.needed)).toBeGreaterThanOrEqual(3)
  })

  it('does not accept empty fields', () => {
    expect(Object.keys(problemsWith(EMPTY_DRAFT, TODAY)).sort()).toEqual(
      ['cityId', 'date', 'description', 'institutionId', 'kind', 'needed', 'title'].sort(),
    )
    expect(Object.keys(problemsWith({ ...example, title: '  ', description: ' ' }, TODAY)).sort()).toEqual([
      'description',
      'title',
    ])
  })

  it('needs a name, who it helps and a city for a new institution', () => {
    const draft = { ...example, institutionId: NEW_INSTITUTION }
    expect(Object.keys(problemsWith(draft, TODAY)).sort()).toEqual(['newCityId', 'newHelps', 'newName'])
    expect(problemsWith({ ...draft, newName: 'Corner Library', newHelps: 'children', newCityId: 'lima' }, TODAY)).toEqual({})
  })

  it('fills in a new institution with a fictional contact when a new one is chosen', () => {
    const draft = exampleDraft(TODAY, { id: NEW_INSTITUTION, cityId: 'lima' })
    expect(problemsWith(draft, TODAY)).toEqual({})
    expect([draft.newAddress, draft.newState, draft.newPhone].every(Boolean)).toBe(true)
    expect(draft.newEmail).toMatch(/@[\w.-]+\.example\.org$/)
  })

  it('checks a new institution’s contact only where it is filled in', () => {
    const draft = { ...example, institutionId: NEW_INSTITUTION, newName: 'Corner Library', newHelps: 'children', newCityId: 'lima' } as const
    expect(problemsWith(draft, TODAY)).toEqual({})
    expect(problemsWith({ ...draft, newPhone: '+51 (1) 000-0109', newEmail: ' hello@corner.example.org ' }, TODAY)).toEqual({})
    for (const newPhone of ['call me', '+51 000 000 1O9', '555#0101'])
      expect(Object.keys(problemsWith({ ...draft, newPhone }, TODAY)), newPhone).toEqual(['newPhone'])
    for (const newEmail of ['hello', 'hello@corner', 'a b@corner.org', '@corner.org'])
      expect(Object.keys(problemsWith({ ...draft, newEmail }, TODAY)), newEmail).toEqual(['newEmail'])
  })

  it('refuses a new institution named like one already in the list', () => {
    const draft = { ...example, institutionId: NEW_INSTITUTION, newName: 'night  kettle', newHelps: 'homeless', newCityId: 'lima' } as const
    expect(problemsWith(draft, TODAY, INSTITUTIONS).newName).toContain('Night Kettle')
    expect(problemsWith(draft, TODAY)).toEqual({})
  })

  it('does not accept a past date, but accepts today', () => {
    expect(problemsWith({ ...example, date: '2026-12-13' }, TODAY).date).toBeTruthy()
    expect(problemsWith({ ...example, date: TODAY }, TODAY).date).toBeUndefined()
  })

  it.each(['1', '51', '0', '-3', '2.5', 'many', ''])('does not accept %s people', (needed) => {
    expect(problemsWith({ ...example, needed }, TODAY).needed).toBeTruthy()
  })

  it.each(['2', '50'])('accepts %s people', (needed) => {
    expect(problemsWith({ ...example, needed }, TODAY).needed).toBeUndefined()
  })

  it('knows today in the visitor’s time zone', () => {
    expect(today(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })
})
