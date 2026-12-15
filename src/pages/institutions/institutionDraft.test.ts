import { describe, expect, it } from 'vitest'
import { INSTITUTIONS } from '../../world/data/giving'
import { EMPTY_INSTITUTION, EXAMPLE_INSTITUTION, institutionProblems, toNewInstitution } from './institutionDraft'

const problems = (changes: Partial<typeof EMPTY_INSTITUTION>) =>
  Object.keys(institutionProblems({ ...EXAMPLE_INSTITUTION, ...changes }, INSTITUTIONS))

describe('the add an institution form', () => {
  it('accepts the example, a fictional institution on example.org', () => {
    expect(institutionProblems(EXAMPLE_INSTITUTION, INSTITUTIONS)).toEqual({})
    expect(EXAMPLE_INSTITUTION.email).toMatch(/@[\w-]+\.example\.org$/)
    expect(INSTITUTIONS.map((i) => i.name)).not.toContain(EXAMPLE_INSTITUTION.name)
  })

  it('asks for the name, who it helps, the city and what it does, in the form’s order', () => {
    expect(Object.keys(institutionProblems(EMPTY_INSTITUTION, INSTITUTIONS))).toEqual(['name', 'helps', 'cityId', 'does'])
    expect(problems({ name: '  ', does: ' ' })).toEqual(['name', 'does'])
  })

  it('keeps what it does to one line of about 140 characters, and the story to about 600', () => {
    expect(problems({ does: 'x'.repeat(140), story: 'x'.repeat(600) })).toEqual([])
    expect(problems({ does: 'x'.repeat(141), story: 'x'.repeat(601) })).toEqual(['does', 'story'])
  })

  it('checks the contact only when it is filled in', () => {
    expect(problems({ story: '', address: '', state: '', phone: '', email: '' })).toEqual([])
    expect(problems({ phone: '+351 (21) 000-0000', email: ' hi@corner.example.org ' })).toEqual([])
    for (const phone of ['call me', '+351 21 000 0000 ext. 2', '21#000']) expect(problems({ phone }), phone).toEqual(['phone'])
    for (const email of ['hello', 'hello@', 'hello@corner', 'a b@corner.org']) expect(problems({ email }), email).toEqual(['email'])
  })

  it('refuses a name already taken, ignoring case and spaces, and says which', () => {
    const found = institutionProblems({ ...EXAMPLE_INSTITUTION, name: ' farolim  HOMEWORKclub ' }, INSTITUTIONS)
    expect(found.name).toContain('Farolim Homework Club')
    expect(problems({ name: 'Farolim Homework' })).toEqual([])
  })

  it('does not ask the propose form for what it does', () => {
    const draft = { ...EMPTY_INSTITUTION, name: 'Corner Library', helps: 'children', cityId: 'lima' } as const
    expect(institutionProblems(draft, INSTITUTIONS, false)).toEqual({})
  })

  it('trims what it gives the store and leaves out an empty contact', () => {
    const added = toNewInstitution({ ...EXAMPLE_INSTITUTION, name: ' Kente Corner ', address: ' ', phone: '' })
    expect(added).toMatchObject({ name: 'Kente Corner', does: EXAMPLE_INSTITUTION.does, state: 'Greater Accra' })
    expect(added.address).toBeUndefined()
    expect(added.phone).toBeUndefined()
  })
})
