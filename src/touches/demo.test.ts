import { expect, it, vi } from 'vitest'
import { ME, useWorld } from '../world/store'
import type { MyProfile } from '../world/types'
import { startDemo } from './demo'

vi.hoisted(() => vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } }))

const me: MyProfile = { name: 'Alex', avatar: { face: '🧑🏽', color: '#fff' }, cityId: 'lisbon' }
const world = () => useWorld.getState()

/** Real seconds go by, for the world and for the script. */
function wait(seconds: number) {
  for (let s = 0; s < seconds; s++) {
    world().tick(1000)
    vi.advanceTimersByTime(1000)
  }
}

/** The story of the README, with `pause` seconds before each step. */
function take(pause: number) {
  world().resetProfile()
  wait(pause)
  world().setProfile(me)
  wait(pause)
  world().supportCause('c1')
  wait(pause)
  const id = world().proposeCause(
    { title: 'A Saturday of helping hands', description: 'Four people.', cityId: 'lisbon', date: '2027-01-01', kind: 'hands', needed: 4 },
    'farolim',
  )
  world().supportCause(id)
  wait(pause)
  world().markDone(id, 'Done together.')
  wait(pause)
  // When it happened is the only thing a slower take changes.
  return { events: world().events.map((e) => [e.id, e.personId, e.causeId]), causes: world().causes }
}

it('tells the same story at any pace', () => {
  vi.useFakeTimers()
  startDemo()
  const quick = take(5)
  expect(take(40)).toEqual(quick)

  const mine = quick.causes.find((c) => c.proposedBy === ME)!
  expect(mine.state).toBe('done')
  // A coworker joined my cause before I marked it done.
  expect(mine.supporters).toHaveLength(2)
  expect(quick.events.map(([, , causeId]) => causeId)).toEqual([mine.id, 'c1', 'c2', 'c6'])
})
