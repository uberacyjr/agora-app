import { MOODS, ZONES } from '../world/catalog'
import type { ActivityDetails, City, Person, ReactionId } from '../world/types'

export const REACTIONS: Record<ReactionId, { label: string; emoji: string }> = {
  wave: { label: 'Wave', emoji: '👋' },
  coffee: { label: 'Invite for coffee', emoji: '☕' },
  cheer: { label: 'You got this', emoji: '💪' },
}

export const firstName = (person: Person) => person.name.split(' ')[0]

/** An activity event as a short human sentence, e.g. 'Lena joined the Garden in Berlin'. */
export function eventSentence(event: ActivityDetails, person: Person, city: City): string {
  const name = firstName(person)
  const zone = 'zone' in event && ZONES.find((z) => z.id === event.zone)!.label
  switch (event.type) {
    case 'joined':
      return `${name} joined the ${zone} in ${city.name}`
    case 'break':
      return `${name} in ${city.name} is taking a break in the ${zone}`
    case 'moved':
      return event.zone === 'away' ? `${name} in ${city.name} said goodbye for now` : `${name} in ${city.name} moved to the ${zone}`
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
