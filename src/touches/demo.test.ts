import { expect, it, vi } from 'vitest'
import { useWorld } from '../world/store'
import type { MyProfile } from '../world/types'
import { startDemo } from './demo'

vi.hoisted(() => vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } }))

const me: MyProfile = { name: 'Alex', avatar: { face: '🧑🏽', color: '#fff' }, cityId: 'lisbon' }
const world = () => useWorld.getState()

/** Everything that happens in the first three minutes. */
function take() {
  const counts: number[] = []
  for (let second = 1; second <= 180; second++) {
    world().tick(1000)
    counts.push(world().globalCount)
  }
  return { events: world().events, causes: world().causes, counts }
}

it('plays the same world in every take', () => {
  // A visitor who already has a profile: the world starts right away.
  world().setProfile(me)
  startDemo()
  const first = take()
  // Onboarding again: the world waits for it, then starts over.
  world().resetProfile()
  for (let second = 0; second < 90; second++) world().tick(1000)
  world().setProfile(me)
  expect(take()).toEqual(first)

  expect(first.events.length).toBeGreaterThanOrEqual(3)
  expect(first.counts[39] - first.counts[18]).toBeGreaterThan(500)
})
