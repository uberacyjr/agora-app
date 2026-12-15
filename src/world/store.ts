import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { advance, apply, createSim, ME, type MyAction, type SimState } from './engine'
import type { Cause, Institution, MyProfile } from './types'

export { ME }

/** What I give when proposing a cause; the rest is filled in. */
export type NewCause = Pick<Cause, 'title' | 'description' | 'cityId' | 'date' | 'kind' | 'needed'>
/** An institution not in the list yet: its name, who it helps and its city; what it does, its story, its contact and the check it had when added are optional. */
export type NewInstitution = Pick<Institution, 'name' | 'helps' | 'cityId'> &
  Partial<Pick<Institution, 'does' | 'story' | 'address' | 'state' | 'phone' | 'email' | 'verification'>>

export interface WorldState extends SimState {
  paused: boolean
  /** 1 = normal; 10 = ten times as many changes per real second. */
  speed: number
  /** My profile, persisted in localStorage; null until onboarding is done. */
  me: MyProfile | null
  /** Everything I did, in order, persisted with my profile and replayed over the world on reload. */
  actions: MyAction[]
  /** Advances the world by `realMs` × speed (no-op when paused). Called by startSimulation. */
  tick: (realMs: number) => void
  setPaused: (paused: boolean) => void
  setSpeed: (speed: number) => void
  /** Restarts the world from a fixed seed, with my actions; the same seed replays the same changes. */
  reseed: (seed: number, now?: number) => void
  /** Proposes a cause for an institution, by id, or for a new one; returns the new cause's id. */
  proposeCause: (cause: NewCause, institution: string | NewInstitution) => string
  /** Adds an institution without a cause; returns its id. */
  addInstitution: (institution: NewInstitution) => string
  /** Does nothing when I already support it, or it is full or done. */
  supportCause: (causeId: string) => void
  /** A full cause is open again; a done one keeps its supporters. */
  stopSupporting: (causeId: string) => void
  /** Only for a cause I proposed. */
  markDone: (causeId: string, achieved: string) => void
  setProfile: (me: MyProfile) => void
  /** Forgets my profile and everything I did. */
  resetProfile: () => void
}

const replay = <T extends SimState>(state: T, actions: MyAction[]) => actions.reduce(apply, state)

/** The institution with its id, the first `my-institution-<n>` not taken; `does` and `story` default to ''. */
function withId(institution: NewInstitution, taken: Institution[]): Institution {
  let n = 1
  while (taken.some((i) => i.id === `my-institution-${n}`)) n++
  return { does: '', story: '', ...institution, id: `my-institution-${n}` }
}

export const useWorld = create<WorldState>()(
  persist(
    (set, get) => {
      /** Records an action only when it changed something. */
      const act = (action: MyAction) => {
        const state = get()
        const next = apply(state, action)
        if (next !== state) set({ ...next, actions: [...state.actions, action] })
      }
      return {
        ...createSim(Math.floor(Math.random() * 2 ** 31), Date.now()),
        paused: false,
        speed: 1,
        me: null,
        actions: [],
        tick: (realMs) => {
          const { paused, speed } = get()
          if (!paused) set(advance(get(), realMs * speed))
        },
        setPaused: (paused) => set({ paused }),
        setSpeed: (speed) => set({ speed }),
        reseed: (seed, now = Date.now()) => set(replay(createSim(seed, now), get().actions)),
        proposeCause: (cause, institution) => {
          const n = get().actions.filter((a) => a.type === 'propose').length + 1
          const added = typeof institution === 'string' ? undefined : withId(institution, get().institutions)
          const id = `my-cause-${n}`
          act({
            type: 'propose',
            cause: { ...cause, id, institutionId: added?.id ?? (institution as string), proposedBy: ME, supporters: [], state: 'open' },
            institution: added,
          })
          return id
        },
        addInstitution: (institution) => {
          const added = withId(institution, get().institutions)
          act({ type: 'add-institution', institution: added })
          return added.id
        },
        supportCause: (causeId) => act({ type: 'support', causeId }),
        stopSupporting: (causeId) => act({ type: 'unsupport', causeId }),
        markDone: (causeId, achieved) => act({ type: 'done', causeId, achieved }),
        setProfile: (me) => set({ me }),
        resetProfile: () => set({ me: null, actions: [], ...createSim(get().seed, Date.now()) }),
      }
    },
    {
      name: 'agora-profile',
      partialize: (state) => ({ me: state.me, actions: state.actions }),
      version: 2,
      // Older profiles also held a join date, a task, hobbies, a status and a place; only these three remain.
      migrate: (saved) => {
        const { me } = saved as { me: MyProfile | null }
        return { me: me && { name: me.name, avatar: me.avatar, cityId: me.cityId }, actions: [] }
      },
      merge: (saved, current) => {
        const { me = null, actions = [] } = (saved ?? {}) as Partial<Pick<WorldState, 'me' | 'actions'>>
        return { ...replay(current, actions), me, actions }
      },
    },
  ),
)

const TICK_MS = 1000

/** Starts the world clock; call once at app start. */
export function startSimulation() {
  setInterval(() => useWorld.getState().tick(TICK_MS), TICK_MS)
}
