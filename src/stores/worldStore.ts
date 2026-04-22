import { create } from 'zustand'
import type { Grid } from '../types'
import { generateTerrain } from '../lib/terrain'

const GRID_WIDTH = 16
const GRID_HEIGHT = 16

interface WorldState {
  width: number
  height: number
  grid: Grid
  regenerate: () => void
}

export const useWorldStore = create<WorldState>((set) => ({
  width: GRID_WIDTH,
  height: GRID_HEIGHT,
  grid: generateTerrain(GRID_WIDTH, GRID_HEIGHT),
  regenerate: () => set({ grid: generateTerrain(GRID_WIDTH, GRID_HEIGHT) }),
}))