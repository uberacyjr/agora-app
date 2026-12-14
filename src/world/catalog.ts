import type { Hobby, Mood, Zone } from './types'

export const HOBBIES: Hobby[] = [
  { id: 'hiking', label: 'Hiking', emoji: '🥾' },
  { id: 'cooking', label: 'Cooking', emoji: '🍳' },
  { id: 'guitar', label: 'Guitar', emoji: '🎸' },
  { id: 'reading', label: 'Reading', emoji: '📚' },
  { id: 'yoga', label: 'Yoga', emoji: '🧘' },
  { id: 'gardening', label: 'Gardening', emoji: '🌱' },
  { id: 'board-games', label: 'Board games', emoji: '🎲' },
  { id: 'photography', label: 'Photography', emoji: '📷' },
  { id: 'running', label: 'Running', emoji: '🏃' },
  { id: 'painting', label: 'Painting', emoji: '🎨' },
  { id: 'video-games', label: 'Video games', emoji: '🎮' },
  { id: 'baking', label: 'Baking', emoji: '🥐' },
  { id: 'cycling', label: 'Cycling', emoji: '🚲' },
  { id: 'chess', label: 'Chess', emoji: '♟️' },
  { id: 'knitting', label: 'Knitting', emoji: '🧶' },
  { id: 'climbing', label: 'Climbing', emoji: '🧗' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'languages', label: 'Languages', emoji: '🗣️' },
  { id: 'dancing', label: 'Dancing', emoji: '💃' },
  { id: 'film', label: 'Film', emoji: '🎬' },
  { id: 'podcasts', label: 'Podcasts', emoji: '🎧' },
  { id: 'dogs', label: 'Dogs', emoji: '🐕' },
  { id: 'cats', label: 'Cats', emoji: '🐈' },
  { id: 'coffee', label: 'Coffee', emoji: '☕' },
]

export const ZONES: Zone[] = [
  { id: 'desks', label: 'Desks', emoji: '💻', isBreak: false },
  { id: 'meeting', label: 'Meeting', emoji: '🗣️', isBreak: false },
  { id: 'cafe', label: 'Café', emoji: '☕', isBreak: true },
  { id: 'garden', label: 'Garden', emoji: '🌿', isBreak: true },
  { id: 'away', label: 'Away', emoji: '🌙', isBreak: false },
]

export const MOODS: Mood[] = [
  { id: 'focused', label: 'Focused', emoji: '🎯' },
  { id: 'happy', label: 'Happy', emoji: '😊' },
  { id: 'calm', label: 'Calm', emoji: '🍃' },
  { id: 'busy', label: 'Busy', emoji: '⏳' },
  { id: 'tired', label: 'Tired', emoji: '😴' },
  { id: 'chatty', label: 'Up for a chat', emoji: '💬' },
]

/** Faces with varied skin tones and styles; used by mock people and offered in onboarding. */
export const AVATAR_FACES = [
  '🧑🏻', '🧑🏽', '🧑🏿', '👩🏼', '👩🏾', '👨🏻', '👨🏽', '👨🏿',
  '👩🏻‍🦱', '👨🏾‍🦱', '👩🏽‍🦰', '👨🏼‍🦰', '👩🏿‍🦳', '👨🏻‍🦳', '🧔🏽', '🧕🏾',
  '👳🏽', '👱🏼‍♀️', '👱🏻‍♂️', '🧓🏽',
]

/** Disc colours: soft tints of the palette, so the face always reads on them. */
export const AVATAR_COLORS = ['#f3ddd2', '#e3e7d3', '#e9d9a6', '#d6deea', '#efe8dc', '#e8d6e3']
