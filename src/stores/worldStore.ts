import { create } from 'zustand'
import type { Grid, PlacementType } from '../types'
import { generateTerrain } from '../lib/terrain'

const GRID_WIDTH = 16
const GRID_HEIGHT = 16

interface WorldState {
  width: number
  height: number
  grid: Grid
  regenerate: () => void
  placeAt: (x: number, y: number, placement: PlacementType) => void
  demolishAt: (x: number, y: number) => void
  canBuildAt: (x: number, y: number) => boolean
  restore: (data: { width: number; height: number; grid: Grid }) => void
  reset: () => void
}

export const useWorldStore = create<WorldState>((set, get) => ({
  width: GRID_WIDTH,
  height: GRID_HEIGHT,
  grid: generateTerrain(GRID_WIDTH, GRID_HEIGHT),

  regenerate: () => set({ grid: generateTerrain(GRID_WIDTH, GRID_HEIGHT) }),

  placeAt: (x, y, placement) => set((state) => {
    const grid = state.grid.map((row) => row.slice())
    grid[y][x] = { ...grid[y][x], placement }
    return { grid }
  }),

  demolishAt: (x, y) => set((state) => {
    const grid = state.grid.map((row) => row.slice())
    const cell = { ...grid[y][x] }
    delete cell.placement
    grid[y][x] = cell
    return { grid }
  }),

  canBuildAt: (x, y) => {
    const cell = get().grid[y]?.[x]
    return !!cell && cell.terrain === 'grass' && !cell.placement
  },

  restore: (data) => set({ width: data.width, height: data.height, grid: data.grid }),

  reset: () => set({
    width: GRID_WIDTH,
    height: GRID_HEIGHT,
    grid: generateTerrain(GRID_WIDTH, GRID_HEIGHT),
  }),
}))