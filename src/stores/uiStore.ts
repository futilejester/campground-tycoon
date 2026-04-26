import { create } from 'zustand'
import type { Tool } from '../types'

interface UIState {
  selectedTool: Tool | null
  setTool: (tool: Tool | null) => void
}

export const useUIStore = create<UIState>((set) => ({
  selectedTool: null,
  setTool: (tool) => set({ selectedTool: tool }),
}))
