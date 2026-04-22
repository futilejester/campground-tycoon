import type { Cell, TerrainType } from '../types'

const TERRAIN_STYLES: Record<TerrainType, { base: string; emoji?: string }> = {
  grass: { base: 'bg-green-500' },
  water: { base: 'bg-sky-500' },
  sand:  { base: 'bg-yellow-200' },
  path:  { base: 'bg-amber-700' },
  tree:  { base: 'bg-green-600', emoji: '🌲' },
}

interface TileProps {
  cell: Cell
  screenX: number
  screenY: number
  width: number
  height: number
}

export function Tile({ cell, screenX, screenY, width, height }: TileProps) {
  const style = TERRAIN_STYLES[cell.terrain]

  return (
    <div
      className="absolute"
      style={{ left: screenX, top: screenY, width, height }}
    >
      <div
        className={`w-full h-full ${style.base} transition-colors`}
        style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
      />
      {style.emoji && (
        <div
          className="absolute left-0 w-full text-center text-2xl pointer-events-none"
          style={{ top: -height * 0.75 }}
        >
          {style.emoji}
        </div>
      )}
    </div>
  )
}