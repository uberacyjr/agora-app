import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { meAsPerson } from '../pages/square/me'
import { localHour } from '../world/engine'
import { useWorld } from '../world/store'
import type { ZoneId } from '../world/types'

// All times are simulation time, so a faster demo shows nudges sooner.
const MINUTE = 60_000
const GAP = 4 * MINUTE
const LONG_FOCUS = 20 * MINUTE
const CARE_EVERY = 45 * MINUTE
/** Local hours that count as the end of the afternoon: 17:00 to 18:59. */
const EVENING = [17, 18]

export type NudgeId = 'garden' | 'water' | 'stretch' | 'hearth'

/** `zone` is where the nudge's action walks me. */
export const NUDGES: Record<NudgeId, { emoji: string; message: string; action: string; zone: ZoneId }> = {
  garden: {
    emoji: '🌿',
    message: "You've been in the Focus Hall for a while. The Garden has fresh air and good company.",
    action: 'Walk to the Garden',
    zone: 'garden',
  },
  water: {
    emoji: '💧',
    message: 'A glass of water would do you good. There is always a jug in the Café.',
    action: 'Get a drink at the Café',
    zone: 'cafe',
  },
  stretch: {
    emoji: '🙆',
    message: 'Shoulders down, deep breath. How about a little stretch?',
    action: 'Stretch in the Garden',
    zone: 'garden',
  },
  hearth: {
    emoji: '🔥',
    message: 'The afternoon is drawing to a close. The Hearth is warm if you would like to wind down.',
    action: 'Wind down at the Hearth',
    zone: 'hearth',
  },
}

/** When watching began, and when each nudge was last shown. */
export interface NudgeLog {
  start: number
  shown: Partial<Record<NudgeId, number>>
}

/** The nudge to show now, if any. `hour` is my local hour. */
export function nextNudge(me: { zone: ZoneId; zoneSince: number }, hour: number, clock: number, log: NudgeLog): NudgeId | null {
  if (me.zone === 'away') return null
  const { start, shown } = log
  const last = (id: NudgeId) => shown[id] ?? -Infinity
  if (clock - Math.max(start, ...Object.values(shown)) < GAP) return null

  // Once an evening.
  if (EVENING.includes(hour) && me.zone !== 'hearth' && clock - last('hearth') > 12 * 60 * MINUTE) return 'hearth'
  // Once per stay in the Focus Hall.
  if (me.zone === 'focus-hall' && clock - me.zoneSince >= LONG_FOCUS && last('garden') < me.zoneSince) return 'garden'
  // Water and stretch take turns, unless I am already where one would take me.
  if (clock - Math.max(start, last('water'), last('stretch')) >= CARE_EVERY) {
    const turns: NudgeId[] = last('water') > last('stretch') ? ['stretch', 'water'] : ['water', 'stretch']
    return turns.find((id) => NUDGES[id].zone !== me.zone)!
  }
  return null
}

interface NudgesState {
  nudge: NudgeId | null
  muted: boolean
  dismiss: () => void
  setMuted: (muted: boolean) => void
}

export const useNudges = create<NudgesState>()(
  persist(
    (set) => ({
      nudge: null,
      muted: false,
      dismiss: () => set({ nudge: null }),
      setMuted: (muted) => set({ muted, nudge: null }),
    }),
    { name: 'agora-nudges', partialize: (state) => ({ muted: state.muted }) },
  ),
)

/** Watches the world for moments to nudge me; call once at app start. */
export function startNudges() {
  let log: NudgeLog = { start: useWorld.getState().clock, shown: {} }

  useWorld.subscribe((s, prev) => {
    // A new profile or a restarted world starts afresh.
    if (!s.me || !prev.me || s.clock < prev.clock) log = { start: s.clock, shown: {} }
    // Once I walk somewhere, the open nudge no longer fits.
    if (s.me?.zone !== prev.me?.zone) useNudges.getState().dismiss()
    if (!s.me || s.clock === prev.clock || useNudges.getState().muted) return

    const { cityId } = s.me
    const hour = localHour(s.clock, s.cities.find((c) => c.id === cityId)!.timezone)
    const nudge = nextNudge(meAsPerson(s.me), hour, s.clock, log)
    if (!nudge) return
    log.shown[nudge] = s.clock
    useNudges.setState({ nudge })
  })
}
