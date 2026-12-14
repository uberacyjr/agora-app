/**
 * Shared contract of the simulated world. Every screen reads these types
 * through `useWorld` (src/world/store.ts); see the README section "The shared world".
 */

export type HobbyId =
  | 'hiking' | 'cooking' | 'guitar' | 'reading' | 'yoga' | 'gardening'
  | 'board-games' | 'photography' | 'running' | 'painting' | 'video-games' | 'baking'
  | 'cycling' | 'chess' | 'knitting' | 'climbing' | 'travel' | 'languages'
  | 'dancing' | 'film' | 'podcasts' | 'dogs' | 'cats' | 'coffee'
  | 'gym' | 'crossfit' | 'hyrox'

export interface Hobby {
  id: HobbyId
  label: string
  emoji: string
}

/** The square's four zones, plus `away` (offline, never drawn in the square). `cafe` and `garden` are breaks. */
export type ZoneId = 'focus-hall' | 'cafe' | 'garden' | 'hearth' | 'away'

export interface Zone {
  id: ZoneId
  label: string
  /** One-line meaning, shown with the zone's name. */
  description: string
  emoji: string
  isBreak: boolean
}

export type MoodId = 'focused' | 'happy' | 'calm' | 'busy' | 'tired' | 'chatty'

export interface Mood {
  id: MoodId
  label: string
  emoji: string
}

/** An avatar is a face emoji on a coloured disc; pick from AVATAR_FACES / AVATAR_COLORS. */
export interface AvatarSpec {
  face: string
  color: string
}

/** Month is 1–12. */
export interface JoinDate {
  month: number
  year: number
}

export interface Person {
  id: string
  name: string
  avatar: AvatarSpec
  cityId: string
  /** True for the 20–30 coworkers who share my square. */
  inMySquare: boolean
  zone: ZoneId
  /** Simulation time (ms epoch, see WorldState.clock) when the person entered `zone`. */
  zoneSince: number
  /** Missing for me: the profile doesn't ask for it. */
  mood?: MoodId
  task: string
  hobbies: HobbyId[]
  joined: JoinDate
}

export interface City {
  id: string
  name: string
  country: string
  continent: 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania' | 'Antarctica'
  lat: number
  lng: number
  /** IANA timezone, e.g. 'Europe/Lisbon'. */
  timezone: string
  /** People working there at the busiest local hour. */
  baseCount: number
  /** Live number of people working right now; drifts with the city's local time. */
  count: number
}

export type ReactionId = 'wave' | 'coffee' | 'cheer'

/**
 * joined: came online (left `away`); break: went to a break zone; moved: any other zone change;
 * reaction: between `personId` and me, `toMe` or from me; reply: `personId` answered my coffee invite.
 */
export type ActivityDetails = { personId: string } & (
  | { type: 'joined'; zone: ZoneId }
  | { type: 'moved'; from: ZoneId; zone: ZoneId }
  | { type: 'break'; from: ZoneId; zone: ZoneId }
  | { type: 'mood'; mood: MoodId }
  | { type: 'reaction'; reaction: ReactionId; toMe: boolean }
  | { type: 'reply'; accepted: boolean }
)

/** `at` is simulation time (ms epoch). */
export type ActivityEvent = { id: number; at: number } & ActivityDetails

export interface MyProfile {
  name: string
  avatar: AvatarSpec
  cityId: string
  task: string
  /** 0 to 5 hobbies. */
  hobbies: HobbyId[]
  joined: JoinDate
  zone: ZoneId
}
