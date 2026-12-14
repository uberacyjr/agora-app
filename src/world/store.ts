import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { advance, createSim, EVENTS_CAP, type SimState } from './engine'
import type { ActivityDetails, MyProfile } from './types'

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
  setProfile: (me: MyProfile) => void
  updateProfile: (changes: Partial<MyProfile>) => void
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
      setProfile: (me) => set({ me }),
      updateProfile: (changes) => {
        const { me } = get()
        if (me) set({ me: { ...me, ...changes } })
      },
      resetProfile: () => set({ me: null }),
    }),
    { name: 'agora-profile', partialize: (state) => ({ me: state.me }) },
  ),
)

const TICK_MS = 1000

/** Starts the world clock; call once at app start. */
export function startSimulation() {
  setInterval(() => useWorld.getState().tick(TICK_MS), TICK_MS)
}
