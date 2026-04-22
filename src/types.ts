export type TerrainType = 'grass' | 'water' | 'tree' | 'sand' | 'path'

export interface Cell {
  x: number
  y: number
  terrain: TerrainType
}

export type Grid = Cell[][]