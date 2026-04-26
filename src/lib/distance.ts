import type { Grid, FacilityType } from '../types'
import { FACILITY_TYPES } from './placements'

export function facilitiesWithin(
  cx: number,
  cy: number,
  radius: number,
  grid: Grid
): FacilityType[] {
  const found: FacilityType[] = []
  for (let y = Math.max(0, cy - radius); y <= Math.min(grid.length - 1, cy + radius); y++) {
    for (let x = Math.max(0, cx - radius); x <= Math.min(grid[0].length - 1, cx + radius); x++) {
      if (x === cx && y === cy) continue
      const p = grid[y][x].placement
      if (p && (FACILITY_TYPES as string[]).includes(p)) {
        found.push(p as FacilityType)
      }
    }
  }
  return found
}
