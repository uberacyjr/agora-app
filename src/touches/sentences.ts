import { MOODS } from '../world/catalog'
import type { ActivityDetails, City, Person, ReactionId, StatusId } from '../world/types'

export const REACTIONS: Record<ReactionId, { label: string; emoji: string }> = {
  wave: { label: 'Wave', emoji: '👋' },
  coffee: { label: 'Invite for coffee', emoji: '☕' },
  cheer: { label: 'You got this', emoji: '💪' },
}

const DOING: Record<Exclude<StatusId, 'away'>, string> = {
  working: 'at their desk',
  busy: 'heads down for a while',
  coffee: 'having a coffee',
  break: 'taking a break',
}

export const firstName = (person: Person) => person.name.split(' ')[0]

/** An activity event as a short human sentence, e.g. 'Lena in Berlin is having a coffee'. */
export function eventSentence(event: ActivityDetails, person: Person, city: City): string {
  const name = firstName(person)
  switch (event.type) {
    case 'status':
      if (event.status === 'away') return `${name} in ${city.name} said goodbye for now`
      return `${name} in ${city.name} is ${event.from === 'away' ? 'back and ' : ''}${DOING[event.status]}`
    case 'mood':
      return event.mood === 'chatty'
        ? `${name} in ${city.name} is up for a chat`
        : `${name} in ${city.name} is feeling ${MOODS.find((m) => m.id === event.mood)!.label.toLowerCase()}`
    case 'reaction': {
      const from = `${name} from ${city.name}`
      if (event.reaction === 'wave') return event.toMe ? `${from} waved at you` : `You waved at ${name}`
      if (event.reaction === 'coffee') return event.toMe ? `${from} invited you for a coffee` : `You invited ${name} for a coffee`
      return event.toMe ? `${from} says “you got this”` : `You told ${name} “you got this”`
    }
    case 'reply':
      return event.accepted ? `${name} said yes to a coffee with you` : `${name} will join you for a coffee another time`
  }
}
