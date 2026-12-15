import type { NewInstitution } from '../../world/store'
import type { HelpedId, Institution } from '../../world/types'

/** What a form holds for a new institution; selects and fields are '' until chosen. */
export interface InstitutionDraft {
  name: string
  helps: HelpedId | ''
  cityId: string
  /** One line. */
  does: string
  story: string
  address: string
  state: string
  phone: string
  email: string
}

export const EMPTY_INSTITUTION: InstitutionDraft = {
  name: '',
  helps: '',
  cityId: '',
  does: '',
  story: '',
  address: '',
  state: '',
  phone: '',
  email: '',
}

export const DOES_MAX = 140
export const STORY_MAX = 600

/** A fictional institution: an invented name and street, an example.org email and a phone that rings nobody. */
export const EXAMPLE_INSTITUTION: InstitutionDraft = {
  name: 'Kente Corner Seniors Club',
  helps: 'older-people',
  cityId: 'accra',
  does: 'Weekday lunches and company for older people who live alone.',
  story:
    'It started with one table and a radio in a neighbour’s yard. Today about forty older people come for lunch, draughts and a chat, and volunteers walk home those who need an arm.',
  address: '12 Palm Wine Lane, Osu',
  state: 'Greater Accra',
  phone: '+233 00 000 0000',
  email: 'hello@kente-corner.example.org',
}

const key = (name: string) => name.replace(/\s+/g, '').toLowerCase()

/** The institution already called `name`, ignoring case and spaces. */
export const sameName = (name: string, institutions: Institution[]) =>
  key(name) ? institutions.find((i) => key(i.name) === key(name)) : undefined

/**
 * What to fix, beside each field, in the form's order; empty when it can be added.
 * `does` is required only with `withStory` (the propose form asks for name, who it helps, city and contact).
 */
export function institutionProblems(draft: InstitutionDraft, institutions: Institution[], withStory = true) {
  const problems: Partial<Record<keyof InstitutionDraft, string>> = {}
  const twin = sameName(draft.name, institutions)
  if (!draft.name.trim()) problems.name = 'Write the institution’s name.'
  else if (twin) problems.name = `We already have ${twin.name}.`
  if (!draft.helps) problems.helps = 'Choose who it helps.'
  if (!draft.cityId) problems.cityId = 'Choose its city.'
  if (withStory && !draft.does.trim()) problems.does = 'Say in one line what it does.'
  else if (draft.does.trim().length > DOES_MAX) problems.does = `Keep it to one line, up to ${DOES_MAX} characters.`
  if (draft.story.trim().length > STORY_MAX) problems.story = `Keep the story to ${STORY_MAX} characters.`
  if (draft.phone.trim() && !/^[\d\s+\-()]+$/.test(draft.phone.trim()))
    problems.phone = 'Use only digits, spaces, +, -, ( and ).'
  if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
    problems.email = 'Write an email like name@example.org.'
  return problems
}

/** The draft as the store takes it: trimmed, with empty optional fields left out. */
export function toNewInstitution(draft: InstitutionDraft): NewInstitution {
  const optional = (value: string) => value.trim() || undefined
  return {
    name: draft.name.trim(),
    helps: draft.helps as HelpedId,
    cityId: draft.cityId,
    does: draft.does.trim(),
    story: draft.story.trim(),
    address: optional(draft.address),
    state: optional(draft.state),
    phone: optional(draft.phone),
    email: optional(draft.email),
  }
}
