import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToasts } from '../ui/toast'
import { MOODS, ZONES } from '../world/catalog'
import { useWorld } from '../world/store'
import type { ActivityDetails, MyProfile, ZoneId } from '../world/types'
import { NUDGES, nextNudge, startNudges, useNudges, type NudgeId, type NudgeLog } from './nudges'
import { sendReaction, startIncomingReactions } from './reactions'
import { eventSentence } from './sentences'

vi.hoisted(() => {
  const items = new Map<string, string>()
  const localStorage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  }
  vi.stubGlobal('window', { localStorage })
})

const MINUTE = 60_000
const me: MyProfile = {
  name: 'Alex',
  avatar: { face: '🧑🏽', color: '#fff' },
  cityId: 'lisbon',
  task: '',
  hobbies: [],
  joined: { month: 1, year: 2026 },
  zone: 'cafe',
}
const world = () => useWorld.getState()

startNudges()
startIncomingReactions()

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2026, 11, 14, 9) })
  world().resetProfile()
  world().reseed(1)
  world().setProfile(me)
  useNudges.setState({ muted: false, nudge: null })
})
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
  useToasts.setState({ toasts: [] })
})

/** Runs the world at 10x and returns every nudge shown, with its time. */
function watch(minutes: number) {
  const seen: { id: NudgeId; at: number }[] = []
  const stop = useNudges.subscribe((s, prev) => {
    if (s.nudge && s.nudge !== prev.nudge) seen.push({ id: s.nudge, at: world().clock })
  })
  for (let i = 0; i < minutes * 6; i++) world().tick(10_000)
  stop()
  return seen
}

describe('nudges', () => {
  it('suggests the Garden after a long stay in the Focus Hall, and walking there closes it', () => {
    world().updateProfile({ zone: 'focus-hall' })
    expect(watch(19)).toEqual([])
    expect(watch(2).map((n) => n.id)).toEqual(['garden'])
    world().updateProfile({ zone: NUDGES.garden.zone })
    expect(world().me!.zone).toBe('garden')
    expect(useNudges.getState().nudge).toBeNull()
  })

  it('stays away once dismissed', () => {
    world().updateProfile({ zone: 'focus-hall' })
    watch(21)
    useNudges.getState().dismiss()
    expect(watch(10)).toEqual([])
  })

  it('never shows two less than four minutes apart, over a whole day', () => {
    world().updateProfile({ zone: 'focus-hall' })
    const seen = watch(24 * 60)
    expect(new Set(seen.map((n) => n.id))).toEqual(new Set(['garden', 'water', 'stretch', 'hearth']))
    for (let i = 1; i < seen.length; i++) expect(seen[i].at - seen[i - 1].at).toBeGreaterThanOrEqual(4 * MINUTE)
  })

  it('keeps the gap when several are due at once', () => {
    const focused = { zone: 'focus-hall' as ZoneId, zoneSince: 0 }
    const log: NudgeLog = { start: 0, shown: {} }
    const clock = 100 * MINUTE
    expect(nextNudge(focused, 17, clock, log)).toBe('hearth')
    log.shown.hearth = clock
    expect(nextNudge(focused, 17, clock + 4 * MINUTE - 1, log)).toBeNull()
    expect(nextNudge(focused, 17, clock + 4 * MINUTE, log)).toBe('garden')
  })

  it('shows none while muted', () => {
    useNudges.getState().setMuted(true)
    expect(watch(24 * 60)).toEqual([])
    expect(JSON.parse(window.localStorage.getItem('agora-nudges')!).state).toEqual({ muted: true })
  })
})

describe('reactions', () => {
  it('sends each one with a toast and an event', () => {
    const person = world().people[0]
    for (const reaction of ['wave', 'coffee', 'cheer'] as const) {
      const toasts = useToasts.getState().toasts.length
      sendReaction(person, reaction)
      expect(world().events[0]).toMatchObject({ type: 'reaction', personId: person.id, reaction, toMe: false })
      expect(useToasts.getState().toasts.length).toBe(toasts + 1)
    }
  })

  it('always answers a coffee invite within 10 seconds, even when paused', () => {
    world().setPaused(true)
    for (const person of world().people) {
      sendReaction(person, 'coffee')
      vi.advanceTimersByTime(10_000)
      expect(world().events[0]).toMatchObject({ type: 'reply', personId: person.id })
    }
    world().setPaused(false)
  })

  it('come from coworkers, at least two minutes apart', () => {
    const reactions = new Map<number, number>()
    for (let i = 0; i < 3600; i++) {
      world().tick(1000)
      for (const e of world().events) if (e.type === 'reaction') reactions.set(e.id, e.at)
    }
    const times = [...reactions.values()]
    expect(times.length).toBeGreaterThan(8)
    for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeGreaterThanOrEqual(2 * MINUTE)
  })
})

describe('wording', () => {
  it('reads as a sentence and never mentions output, productivity or hours worked', () => {
    const person = world().people[0]
    const city = world().cities.find((c) => c.id === person.cityId)!
    const details = [
      ...ZONES.flatMap(({ id: zone }) => [
        { type: 'joined', zone },
        { type: 'moved', from: 'cafe', zone },
        { type: 'break', from: 'hearth', zone },
      ]),
      ...MOODS.map((m) => ({ type: 'mood', mood: m.id })),
      ...['wave', 'coffee', 'cheer'].flatMap((reaction) => [true, false].map((toMe) => ({ type: 'reaction', reaction, toMe }))),
      ...[true, false].map((accepted) => ({ type: 'reply', accepted })),
    ].map((d) => ({ ...d, personId: person.id }) as ActivityDetails)
    const sentences = details.map((d) => eventSentence(d, person, city))
    expect(sentences).toContain('Amara joined the Garden in Lagos')
    expect(sentences).toContain('Amara from Lagos waved at you')
    for (const text of [...sentences, ...Object.values(NUDGES).map((n) => `${n.message} ${n.action}`)]) {
      expect(text).not.toMatch(/undefined|output|productiv|hour|task|work|deliver|efficien/i)
    }
  })
})
