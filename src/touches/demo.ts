import { useWorld } from '../world/store'

const SPEED = 5
const SEED = 287
// Fixed, so every take has the same day and night, the same counts and the same support. It must lie in the past:
// a clock that goes backwards is how the rest of the app notices a restarted world.
// 100 s before 14:00 UTC, when mornings and afternoons begin in many cities and the counter climbs.
const START = Date.UTC(2026, 0, 13, 13, 58, 20)

/** Runs a fixed world at 5x, from the moment I am in; call once at app start. */
export function startDemo() {
  // Clock first: any other change would see the old, later clock.
  const restart = () => useWorld.getState().reseed(SEED, START)

  useWorld.getState().setSpeed(SPEED)
  restart()

  useWorld.subscribe((s, prev) => {
    // Onboarding takes a different time in every take, so the world starts after it.
    if (s.me && !prev.me) restart()
  })
}
