import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { advance, changeStatus, createSim, EVENTS_CAP, type SimState } from './engine'
import { statusIn, withStatus } from './status'
import type { ActivityDetails, MyProfile, StatusId, ZoneId } from './types'

/** My id, wherever a person's id is expected. */
export const ME = 'me'

export interface WorldState extends SimState {
  paused: boolean
  /** 1 = normal; 10 = ten times as many changes per real second. */
  speed: number
  /** My profile, persisted in localStorage; null until onboarding is done. */
  me: MyProfile | null
  /** Advances the world by `realMs` × speed (no-op when paused). Called by startSimulation. */
  tick: (realMs: number) => void
  setPaused: (paused: boolean) => void
  setSpeed: (speed: number) => void
  /** Restarts the world from a fixed seed; the same seed replays the same changes. */
  reseed: (seed: number, now?: number) => void
  /** Records something that just happened between a coworker and me. */
  addEvent: (details: ActivityDetails) => void
  /**
   * Sets the status of anyone, or of `ME`, and with it where they are; the only way to change either.
   * `zone` chooses the Garden (default) or the Hearth for a break.
   */
  setStatus: (personId: string, status: StatusId, zone?: ZoneId) => void
  /** Walks me to a zone, by giving me the status that goes with it. */
  walkTo: (zone: ZoneId) => void
  /** A new profile starts on Coffee, in the Café. */
  setProfile: (me: Omit<MyProfile, 'status' | 'zone'>) => void
  resetProfile: () => void
}

export const useWorld = create<WorldState>()(
  persist(
    (set, get) => ({
      ...createSim(Math.floor(Math.random() * 2 ** 31), Date.now()),
      paused: false,
      speed: 1,
      me: null,
      tick: (realMs) => {
        const { paused, speed } = get()
        if (!paused) set(advance(get(), realMs * speed))
      },
      setPaused: (paused) => set({ paused }),
      setSpeed: (speed) => set({ speed }),
      reseed: (seed, now = Date.now()) => set(createSim(seed, now)),
      addEvent: (details) =>
        set((s) => ({
          events: [{ ...details, id: s.nextEventId, at: s.clock }, ...s.events].slice(0, EVENTS_CAP),
          nextEventId: s.nextEventId + 1,
        })),
      setStatus: (personId, status, zone) => {
        const { me, people, clock, addEvent } = get()
        if (personId === ME) {
          if (me) set({ me: withStatus(me, status, zone) })
          return
        }
        const { status: from } = people.find((p) => p.id === personId)!
        set({ people: people.map((p) => (p.id === personId ? changeStatus(p, status, clock, zone) : p)) })
        if (status !== from) addEvent({ type: 'status', personId, from, status })
      },
      walkTo: (zone) => {
        const { me, setStatus } = get()
        // Busy people are in the Focus Hall already, and stay Busy.
        if (me?.zone !== zone) setStatus(ME, statusIn(zone), zone)
      },
      setProfile: (me) => set({ me: { ...me, status: 'coffee', zone: 'cafe' } }),
      resetProfile: () => set({ me: null }),
    }),
    {
      name: 'agora-profile',
      partialize: (state) => ({ me: state.me }),
      version: 1,
      // Profiles saved before version 1 have a zone but no status.
      migrate: (saved) => {
        const { me } = saved as Pick<WorldState, 'me'>
        return { me: me && withStatus(me, statusIn(me.zone), me.zone) }
      },
    },
  ),
)

const TICK_MS = 1000

/** Starts the world clock; call once at app start. */
export function startSimulation() {
  setInterval(() => useWorld.getState().tick(TICK_MS), TICK_MS)
}
