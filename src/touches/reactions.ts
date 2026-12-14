import { create } from 'zustand'
import { toast } from '../ui/toast'
import { useWorld } from '../world/store'
import type { Person, ReactionId } from '../world/types'
import { eventSentence, firstName, REACTIONS } from './sentences'

const MINUTE = 60_000
/** Simulation time between two reactions from coworkers. */
const INCOMING_EVERY = [2 * MINUTE, 5 * MINUTE]

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]

/** The reaction now playing on someone's avatar (see ReactionBurst). */
export const useBurst = create<{ burst: { id: number; personId: string; emoji: string } | null }>(() => ({ burst: null }))
const BURST_MS = 2000
let nextBurstId = 1

const SENT: Record<ReactionId, (name: string) => string> = {
  wave: (name) => `You waved at ${name}. A little hello goes a long way`,
  coffee: (name) => `Your coffee invite is on its way to ${name}`,
  cheer: (name) => `${name} knows you're cheering for them`,
}

const ACCEPTED = [
  (name: string) => `${name} would love a coffee! Meet in the Café?`,
  (name: string) => `${name} says yes, what a lovely idea. See you in the Café!`,
]
const MAYBE_LATER = [
  (name: string) => `${name} says maybe later, and thank you for thinking of them`,
  (name: string) => `${name} can't right now, but would love to another time`,
]

/** Sends a reaction to a coworker; a coffee invite is answered 3 to 7 real seconds later, at any speed. */
export function sendReaction(person: Person, reaction: ReactionId) {
  const name = firstName(person)
  useWorld.getState().addEvent({ type: 'reaction', personId: person.id, reaction, toMe: false })
  toast(SENT[reaction](name), REACTIONS[reaction].emoji)
  const burst = { id: nextBurstId++, personId: person.id, emoji: REACTIONS[reaction].emoji }
  useBurst.setState({ burst })
  setTimeout(() => useBurst.setState((s) => (s.burst === burst ? { burst: null } : s)), BURST_MS)
  if (reaction !== 'coffee') return

  setTimeout(
    () => {
      const { me, people, addEvent } = useWorld.getState()
      if (!me) return
      const online = people.find((p) => p.id === person.id)!.zone !== 'away'
      const accepted = online && Math.random() < 0.7
      addEvent({ type: 'reply', personId: person.id, accepted })
      toast(pick(accepted ? ACCEPTED : MAYBE_LATER)(name), accepted ? '☕' : '💛')
    },
    3000 + Math.random() * 4000,
  )
}

/** Lets people in my square react to me now and then; call once at app start. */
export function startIncomingReactions() {
  const next = (clock: number) => clock + INCOMING_EVERY[0] + Math.random() * (INCOMING_EVERY[1] - INCOMING_EVERY[0])
  let nextAt = next(useWorld.getState().clock)

  useWorld.subscribe((s, prev) => {
    // A new profile or a restarted world starts the wait again.
    if (!s.me || !prev.me || s.clock < prev.clock) nextAt = next(s.clock)
    if (s.clock < nextAt) return
    nextAt = next(s.clock)
    const person = pick(s.people.filter((p) => p.inMySquare && p.zone !== 'away'))
    if (!person) return
    const reaction = pick(Object.keys(REACTIONS) as ReactionId[])
    const event = { type: 'reaction', personId: person.id, reaction, toMe: true } as const
    s.addEvent(event)
    toast(eventSentence(event, person, s.cities.find((c) => c.id === person.cityId)!), REACTIONS[reaction].emoji)
  })
}
