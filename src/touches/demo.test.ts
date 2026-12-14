import { expect, it, vi } from 'vitest'
import { useWorld } from '../world/store'
import type { MyProfile } from '../world/types'
import { startDemo } from './demo'
import { useNudges } from './nudges'

vi.hoisted(() => vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } }))

const me: MyProfile = {
  name: 'Alex',
  avatar: { face: '🧑🏽', color: '#fff' },
  cityId: 'lisbon',
  task: '',
  hobbies: [],
  joined: { month: 1, year: 2026 },
  zone: 'garden',
}
const world = () => useWorld.getState()

/** Everything that happens in the first minute. */
function take() {
  const counts: number[] = []
  const nudges: [number, string][] = []
  for (let second = 1; second <= 60; second++) {
    const before = useNudges.getState().nudge
    world().tick(1000)
    const { nudge } = useNudges.getState()
    if (nudge && nudge !== before) nudges.push([second, nudge])
    counts.push(world().globalCount)
  }
  return { events: world().events, counts, nudges }
}

it('plays the same script in every take', () => {
  vi.useFakeTimers()
  // A visitor who already has a profile: the script starts right away.
  world().setProfile(me)
  startDemo()
  const first = take()
  // Onboarding again: the script waits for it, then starts over.
  world().resetProfile()
  for (let second = 0; second < 90; second++) world().tick(1000)
  expect(useNudges.getState().nudge).toBeNull()
  world().setProfile(me)
  expect(take()).toEqual(first)

  const { events, counts, nudges } = first
  const wave = events.find((e) => e.type === 'reaction')!
  const joined = events.find((e) => e.type === 'joined' && e.personId === wave.personId)!
  expect(wave).toMatchObject({ reaction: 'wave', toMe: true })
  expect(joined.at).toBeLessThan(wave.at)
  expect(counts[39] - counts[18]).toBeGreaterThan(500)
  expect(nudges).toEqual([[38, 'stretch']])
  vi.useRealTimers()
})
