import { useWorld } from '../world/store'
import { useNudges } from './nudges'
import { receiveReaction } from './reactions'

const SECOND = 1000
const SPEED = 5
const SEED = 5
// Fixed, so every take has the same day and night and the same counts. It must lie in the past:
// a clock that goes backwards is how the rest of the app notices a restarted world.
// 100 s before 14:00 UTC, when mornings and afternoons begin in many cities and the counter climbs.
const START = Date.UTC(2026, 0, 13, 13, 58, 20)

/** The coworker who walks in and then waves. */
let guestId: string

/** What happens and when, in real seconds from the start; at 20 s the counter starts its climb. */
const SCRIPT: { at: number; run: () => void }[] = [
  {
    at: 4,
    run: () => {
      const { people, clock, addEvent } = useWorld.getState()
      guestId = people.find((p) => p.inMySquare && p.zone === 'away')!.id
      useWorld.setState({
        people: people.map((p) => (p.id === guestId ? { ...p, zone: 'cafe', zoneSince: clock } : p)),
      })
      addEvent({ type: 'joined', personId: guestId, zone: 'cafe' })
    },
  },
  { at: 9, run: () => receiveReaction(useWorld.getState().people.find((p) => p.id === guestId)!, 'wave') },
  {
    at: 38,
    run: () => useNudges.setState({ nudge: useWorld.getState().me!.zone === 'garden' ? 'water' : 'stretch' }),
  },
]

/** Plays the script over a fixed world, in place of the random reactions and nudges; call once at app start. */
export function startDemo() {
  let next = 0
  const restart = () => {
    next = 0
    // Clock first: any other change would run the whole script against the old, later clock.
    useWorld.getState().reseed(SEED, START)
    useWorld.getState().updateProfile({ zone: 'cafe' })
  }

  useNudges.getState().setMuted(false)
  useWorld.getState().setSpeed(SPEED)
  restart()

  useWorld.subscribe((s, prev) => {
    // Onboarding takes a different time in every take, so the script starts after it.
    if (s.me && !prev.me) return restart()
    if (s.me?.zone !== prev.me?.zone) useNudges.getState().dismiss()
    while (s.me && next < SCRIPT.length && s.clock >= START + SCRIPT[next].at * SPEED * SECOND) SCRIPT[next++].run()
  })
}
