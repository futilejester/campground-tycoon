import { create } from 'zustand'
import type { Tourist, Review, ChatterEntry } from '../types'

const MAX_REVIEWS = 50
const MAX_CHATTER = 80

interface TouristState {
  tourists: Tourist[]
  reviews: Review[]
  feed: ChatterEntry[]
  addTourist: (t: Tourist) => void
  updateTourist: (id: string, updates: Partial<Tourist>) => void
  removeTourist: (id: string) => void
  addReview: (r: Review) => void
  addFeed: (c: ChatterEntry) => void
  occupiedKeys: () => Set<string>
  restore: (data: { tourists: Tourist[]; reviews: Review[]; feed: ChatterEntry[] }) => void
  reset: () => void
}

export const useTouristStore = create<TouristState>((set, get) => ({
  tourists: [],
  reviews: [],
  feed: [],
  addTourist: (t) => set((s) => ({ tourists: [...s.tourists, t] })),
  updateTourist: (id, updates) => set((s) => ({
    tourists: s.tourists.map((t) => (t.id === id ? { ...t, ...updates } : t)),
  })),
  removeTourist: (id) => set((s) => ({ tourists: s.tourists.filter((t) => t.id !== id) })),
  addReview: (r) => set((s) => ({ reviews: [r, ...s.reviews].slice(0, MAX_REVIEWS) })),
  addFeed: (c) => set((s) => ({ feed: [c, ...s.feed].slice(0, MAX_CHATTER) })),
  occupiedKeys: () => {
    const s = new Set<string>()
    for (const t of get().tourists) {
      if (t.assignedCell && t.status === 'staying') s.add(`${t.assignedCell.x},${t.assignedCell.y}`)
    }
    return s
  },
  restore: (data) => set(data),
  reset: () => set({ tourists: [], reviews: [], feed: [] }),
}))