import { describe, expect, it } from 'vitest'
import { CITIES } from '../../world/data/cities'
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
  type Where,
} from './board'

const causes = sampleCauses(Date.UTC(2026, 11, 14, 12))
const titles = (list: Cause[]) => list.map((c) => c.title)
const EVERYWHERE: Filters = { ...NO_FILTERS, where: 'everywhere' }
const filter = (changes: Partial<Filters>, myCityId = 'lisbon') =>
  titles(filterCauses(causes, { ...EVERYWHERE, ...changes }, INSTITUTIONS, myCityId))
const REMOTE_TITLES = ['English conversation by video', 'A website for the reading room']

describe('my country', () => {
  it.each([
    ['sao-paulo', 'Brazil'],
    ['buenos-aires', 'Argentina'],
    ['lima', 'Peru'],
    ['new-york', 'United States'],
  ])('opens, for someone in %s, on two open causes of %s or more and the remote ones', (myCityId, country) => {
    const shown = filterCauses(causes, NO_FILTERS, INSTITUTIONS, myCityId)
    const own = shown.filter((c) => c.cityId !== null)
    expect(own.every((c) => CITIES.find((city) => city.id === c.cityId)!.country === country)).toBe(true)
    expect(own.filter((c) => c.state === 'open').length).toBeGreaterThanOrEqual(2)
    expect(titles(shown.filter((c) => c.cityId === null))).toEqual(REMOTE_TITLES)
  })

  it('counts every city of my country, not only mine', () => {
    expect(filter({ where: 'country' }, 'san-francisco')).toContain('Serving the Thursday dinner')
  })

  it('shows only the remote causes where my country has none', () => {
    expect(filter({ where: 'country' }, 'tokyo')).toEqual(REMOTE_TITLES)
  })

  it('combines with the other filters', () => {
    expect(filter({ where: 'country', kind: 'skills' }, 'sao-paulo')).toEqual([...REMOTE_TITLES, 'CV clinic for newcomers'])
    expect(filter({ where: 'city', helps: 'hungry' }, 'chicago')).toEqual(['Serving the Thursday dinner'])
  })

  it('shows a cause I propose in my country at once, and one elsewhere only everywhere', () => {
    const mine = (id: string, cityId: string): Cause => ({ ...causes[0], id, cityId })
    const all = [...causes, mine('here', 'lima'), mine('there', 'tokyo')]
    const ids = (where: Where) => filterCauses(all, { ...NO_FILTERS, where }, INSTITUTIONS, 'lima').map((c) => c.id)
    expect(ids('country')).toContain('here')
    expect(ids('country')).not.toContain('there')
    expect(ids('everywhere')).toEqual(expect.arrayContaining(['here', 'there']))
  })
})

describe('filters', () => {
  it('keeps everything everywhere, with no other filter', () => {
    expect(filter({})).toHaveLength(causes.length)
  })

  it('filters by kind of help', () => {
    const things = filterCauses(causes, { ...EVERYWHERE, kind: 'things' }, INSTITUTIONS, 'lisbon')
    expect(things.length).toBeGreaterThan(0)
    expect(things.every((c) => c.kind === 'things')).toBe(true)
  })

  it('filters by who the institution helps', () => {
    expect(filter({ helps: 'older-people' })).toEqual(['A winter walk and fika', 'Video-call lessons', 'A Sunday of songs and stories'])
  })

  it('filters by my city, without the remote causes, or only the remote ones', () => {
    expect(filter({ where: 'city' })).toEqual(['Maths homework afternoons', 'A morning at the science museum'])
    expect(filter({ where: 'remote' })).toEqual(REMOTE_TITLES)
    expect(filter({ where: 'city' }, 'tokyo')).toEqual([])
  })

  it('combines filters', () => {
    expect(filter({ kind: 'skills', helps: 'children', where: 'remote' })).toEqual(['A website for the reading room'])
    expect(filter({ kind: 'hands', where: 'remote' })).toEqual([])
  })
})

describe('order', () => {
  it('puts open causes first, closest date at the top, and full and done ones apart', () => {
    const { open, apart } = orderBoard(causes)
    expect(open.every((c) => c.state === 'open')).toBe(true)
    expect(open.map((c) => c.date)).toEqual(open.map((c) => c.date).sort())
    expect(titles(open).slice(0, 2)).toEqual(['Saturday community kitchen', 'English conversation by video'])
    expect(apart.map((c) => c.state)).toEqual(['full', 'full', 'done', 'done', 'done', 'done', 'done', 'done', 'done', 'done'])
    expect(titles(apart)).toEqual([
      'Winter coats for families',
      'A morning at the science museum',
      'Sleeping bag sorting evening',
      'Welcome kits for new homes',
      'Video-call lessons',
      'Football boots for the league',
      'Cooking on a tight budget',
      'Painting the kitchen',
      'Tax help for shelter guests',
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
