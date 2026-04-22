import type { Grid, TerrainType } from '../types'

export function generateTerrain(width: number, height: number): Grid {
  const grid: Grid = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => ({ x, y, terrain: 'grass' as TerrainType }))
  )

  // Water patch
  const wx = 2 + Math.floor(Math.random() * 4)
  const wy = 2 + Math.floor(Math.random() * 4)
  const ww = 3 + Math.floor(Math.random() * 2)
  const wh = 2 + Math.floor(Math.random() * 2)
  for (let y = wy; y < Math.min(wy + wh, height); y++) {
    for (let x = wx; x < Math.min(wx + ww, width); x++) {
      grid[y][x].terrain = 'water'
    }
  }

  // Sand ring around water
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x].terrain === 'grass' && hasNeighbor(grid, x, y, 'water')) {
        grid[y][x].terrain = 'sand'
      }
    }
  }

  // Wobbly horizontal path
  let cy = Math.floor(height * 0.7)
  for (let x = 0; x < width; x++) {
    if (grid[cy][x].terrain === 'grass') grid[cy][x].terrain = 'path'
    if (Math.random() < 0.25) {
      cy = Math.max(0, Math.min(height - 1, cy + (Math.random() < 0.5 ? -1 : 1)))
    }
  }

  // Scatter trees
  for (let i = 0; i < 30; i++) {
    const tx = Math.floor(Math.random() * width)
    const ty = Math.floor(Math.random() * height)
    if (grid[ty][tx].terrain === 'grass') grid[ty][tx].terrain = 'tree'
  }

  return grid
}

function hasNeighbor(grid: Grid, x: number, y: number, terrain: TerrainType): boolean {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || nx >= grid[0].length || ny < 0 || ny >= grid.length) continue
      if (grid[ny][nx].terrain === terrain) return true
    }
  }
  return false
}