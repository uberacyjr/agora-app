import { useWorld } from '../../world/store'
import type { MyProfile, Person } from '../../world/types'

export const ME = 'me'

// The profile has no "entered at", so it is tracked here, at module level: it
// survives visits to other pages and restarts whenever my zone changes
// or the world restarts.
let zoneSince = useWorld.getState().clock
useWorld.subscribe((s, prev) => {
  if (s.me?.zone !== prev.me?.zone || s.clock < prev.clock) zoneSince = s.clock
// survives visits to other pages and restarts whenever my zone changes.
let zoneSince = useWorld.getState().clock
useWorld.subscribe((s, prev) => {
  if (s.me?.zone !== prev.me?.zone) zoneSince = s.clock
})

/** My profile as someone in the square. The profile has no mood yet, so I am always calm. */
export const meAsPerson = (me: MyProfile): Person => ({ ...me, id: ME, inMySquare: true, zoneSince, mood: 'calm' })
