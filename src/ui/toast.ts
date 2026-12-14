import { create } from 'zustand'

export interface Toast {
  id: number
  message: string
  emoji?: string
}

let nextId = 1

export const useToasts = create<{ toasts: Toast[] }>(() => ({ toasts: [] }))

/** Shows a short message in the toast container for a few seconds. */
export function toast(message: string, emoji?: string) {
  const id = nextId++
  useToasts.setState((s) => ({ toasts: [...s.toasts, { id, message, emoji }] }))
  setTimeout(() => useToasts.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000)
}
