import type { Cause, City, Person } from '../world/types'

/** A coworker's support as a short human sentence, e.g. 'Lena in Berlin supports “Saturday community kitchen”'. */
export const eventSentence = (person: Person, city: City, cause: Cause) =>
  `${person.name.split(' ')[0]} in ${city.name} supports “${cause.title}”`
