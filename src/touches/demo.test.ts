import { expect, it, vi } from 'vitest'
import { cityGiving, givingTotals } from '../pages/world/map'
import { ME, useWorld } from '../world/store'
import type { MyProfile } from '../world/types'
import { startDemo } from './demo'

vi.hoisted(() => vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } }))

const me: MyProfile = { name: 'Alex', avatar: { face: '🧑🏽', color: '#fff' }, cityId: 'sao-paulo' }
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
  // The World Map when the presenter arrives: São Paulo has no star yet.
  const before = { saoPaulo: cityGiving('sao-paulo', world().causes, world().institutions), totals: givingTotals(world().causes) }
  wait(pause)
  world().supportCause('c15')
  wait(pause)
  const id = world().proposeCause(
    { title: 'A Saturday of helping hands', description: 'Four people.', cityId: 'sao-paulo', date: '2027-01-01', kind: 'hands', needed: 4 },
    'bem-te-vi',
  )
  world().supportCause(id)
  wait(pause)
  world().markDone(id, 'Done together.')
  wait(pause)
  // When it happened is the only thing a slower take changes.
  const after = { saoPaulo: cityGiving('sao-paulo', world().causes, world().institutions), totals: givingTotals(world().causes) }
  return { events: world().events.map((e) => [e.id, e.personId, e.causeId]), causes: world().causes, before, after }
}

it('tells the same story at any pace', () => {
  vi.useFakeTimers()
  startDemo()
  const quick = take(5)
  expect(take(40)).toEqual(quick)
  // Faster than the coworkers: each still comes first, even before "Mark as done".
  expect(take(1)).toEqual(quick)

  const mine = quick.causes.find((c) => c.proposedBy === ME)!
  expect(mine.state).toBe('done')
  // A coworker joined my cause before I marked it done.
  expect(mine.supporters).toHaveLength(2)
  expect(quick.events.map(([, , causeId]) => causeId)).toEqual([mine.id, 'c15', 'c4', 'c16'])

  // The ending: São Paulo's star lights up, and the city is one more reached.
  expect(quick.before.saoPaulo.done).toBe(0)
  expect(quick.after.saoPaulo.done).toBe(1)
  expect(quick.after.totals.citiesReached).toBe(quick.before.totals.citiesReached + 1)
  expect(quick.after.totals.causesDone).toBe(quick.before.totals.causesDone + 1)
})
