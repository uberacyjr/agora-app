import { coworkerSupports } from '../world/engine'
import { ME, useWorld } from '../world/store'

const SPEED = 5
const SEED = 287
const DAY = 24 * 60 * 60 * 1000
// Yesterday at 13:58:20 UTC: always the same hour, so the map shows the same day and night, and the causes' dates line up
// with the propose form's today. It must lie in the past: a clock that goes backwards is how the rest of the app notices
// a restarted world.
const START = Math.floor(Date.now() / DAY) * DAY - DAY + Date.UTC(1970, 0, 1, 13, 58, 20)

/**
 * Coworkers who support a cause right after the presenter joins: [seconds later, person, cause]. One in São Paulo, where
 * the README's presenter is, one remote; neither is the cause the presenter supports, or a slower take would change who
 * comes first.
 */
const ON_JOIN: [number, string, string][] = [
  [3, 'p28', 'c16'],
  [8, 'p9', 'c4'],
]
/** Seconds until a coworker joins the cause the presenter supported, or proposed. */
const ANSWER_IN = 3

let pending: { timer: ReturnType<typeof setTimeout>; run: () => void }[] = []

function later(seconds: number, run: () => void) {
  const beat = {
    run,
    timer: setTimeout(() => {
      pending = pending.filter((b) => b !== beat)
      run()
    }, seconds * 1000),
  }
  pending.push(beat)
}

/** What is still to come happens now, so in every take it comes before the presenter's next step. */
function flush() {
  const due = pending
  pending = []
  for (const beat of due) {
    clearTimeout(beat.timer)
    beat.run()
  }
}

function drop() {
  for (const beat of pending) clearTimeout(beat.timer)
  pending = []
}

/** A coworker supports the cause: `personId`, or the first one after `from` in the list who does not support it yet. */
function support(causeId: string, personId?: string, from = 20) {
  const state = useWorld.getState()
  const cause = state.causes.find((c) => c.id === causeId)
  // Coworkers never take a cause's last place: that one is left for people.
  if (!cause || cause.state !== 'open' || cause.supporters.length >= cause.needed - 1) return
  const person = personId ?? state.people.slice(from).find((p) => !cause.supporters.includes(p.id))?.id
  if (person) useWorld.setState(coworkerSupports(state, person, causeId))
}

/**
 * Runs a fixed world at 5x, from the moment I am in; call once at app start. Coworkers do not follow the clock here but the
 * presenter: some support causes when they join, and one joins each cause they support or propose, a few seconds later.
 * A slower take tells the same story.
 */
export function startDemo() {
  const begin = () => {
    drop()
    // Clock first: any other change would see the old, later clock.
    useWorld.getState().reseed(SEED, START)
    for (const [seconds, personId, causeId] of ON_JOIN) later(seconds, () => support(causeId, personId))
  }

  useWorld.getState().setSpeed(SPEED)
  // Marking done closes the cause to newcomers, so the coworker still to come joins it first, before it closes.
  const { markDone } = useWorld.getState()
  useWorld.setState({
    markDone: (causeId, achieved) => {
      flush()
      markDone(causeId, achieved)
    },
  })
  useWorld.subscribe((s, prev) => {
    // The clock brings no coworkers: a new world, or a cause I propose, would schedule one.
    if (s.nextSupportAt !== Infinity) useWorld.setState({ nextSupportAt: Infinity })
    // Onboarding takes a different time in every take, so the world starts after it.
    if (s.me && !prev.me) return begin()
    if (!s.me) return drop()
    if (s.actions.length === prev.actions.length) return
    const action = s.actions[s.actions.length - 1]
    // Proposing also makes me its first supporter; one coworker answers both.
    if (action.type === 'propose' || (action.type === 'support' && s.causes.find((c) => c.id === action.causeId)?.proposedBy !== ME)) {
      const causeId = action.type === 'propose' ? action.cause.id : action.causeId
      flush()
      later(ANSWER_IN, () => support(causeId))
    }
  })
  if (useWorld.getState().me) begin()
  else useWorld.getState().reseed(SEED, START)
}
