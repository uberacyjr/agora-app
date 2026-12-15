import type { HelpedId, HelpKind } from './types'

/** Who institutions help. */
export const HELPED: { id: HelpedId; label: string; emoji: string }[] = [
  { id: 'children', label: 'Children', emoji: '🧒' },
  { id: 'older-people', label: 'Older people', emoji: '🧓' },
  { id: 'disabilities', label: 'People with disabilities', emoji: '♿' },
  { id: 'refugees', label: 'Refugees and migrants', emoji: '🧳' },
  { id: 'homeless', label: 'People without a home', emoji: '🏠' },
  { id: 'hungry', label: 'Families short of food', emoji: '🍲' },
]

/** The three kinds of help a cause asks for. */
export const HELP_KINDS: { id: HelpKind; label: string; emoji: string; description: string }[] = [
  { id: 'hands', label: 'Hands', emoji: '🤝', description: 'Time and presence' },
  { id: 'skills', label: 'Skills', emoji: '💡', description: 'What you know how to do' },
  { id: 'things', label: 'Things', emoji: '📦', description: 'Goods to collect and bring' },
]

/** Faces with varied skin tones and styles; used by mock people and offered in onboarding. */
export const AVATAR_FACES = [
  '🧑🏻', '🧑🏽', '🧑🏿', '👩🏼', '👩🏾', '👨🏻', '👨🏽', '👨🏿',
  '👩🏻‍🦱', '👨🏾‍🦱', '👩🏽‍🦰', '👨🏼‍🦰', '👩🏿‍🦳', '👨🏻‍🦳', '🧔🏽', '🧕🏾',
  '👳🏽', '👱🏼‍♀️', '👱🏻‍♂️', '🧓🏽',
]

/** Disc colours: soft tints of the palette, so the face always reads on them. */
export const AVATAR_COLORS = ['#f3ddd2', '#e3e7d3', '#e9d9a6', '#d6deea', '#efe8dc', '#e8d6e3']
