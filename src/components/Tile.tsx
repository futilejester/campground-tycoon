import { useState } from 'react'
import type { Cell, TerrainType } from '../types'
import { useWorldStore } from '../stores/worldStore'
import { useUIStore } from '../stores/uiStore'
import { useEconomyStore } from '../stores/economyStore'
import { useTouristStore } from '../stores/touristStore'
import { getPlacementDef, getPlacementCost } from '../lib/placements'

const TERRAIN_STYLES: Record<TerrainType, { base: string; emoji?: string }> = {
  grass: { base: 'bg-green-500' },
  water: { base: 'bg-sky-500' },
  sand:  { base: 'bg-yellow-200' },
  path:  { base: 'bg-amber-700' },
  tree:  { base: 'bg-green-600', emoji: '🌲' },
}

const PERSONALITY_EMOJI: Record<string, string> = {
  chill: '😌', fussy: '🧐', adventurous: '🤠', family: '👨‍👩‍👧', budget: '🤑',
}

interface TileProps {
  cell: Cell
  screenX: number
  screenY: number
  width: number
  height: number
}

export function Tile({ cell, screenX, screenY, width, height }: TileProps) {
  const [hovered, setHovered] = useState(false)
  const selectedTool = useUIStore((s) => s.selectedTool)
  const { placeAt, demolishAt, canBuildAt } = useWorldStore()
  const { cash, spend } = useEconomyStore()
  const occupant = useTouristStore((s) =>
    s.tourists.find((t) =>
      t.status === 'staying' &&
      t.assignedCell?.x === cell.x &&
      t.assignedCell?.y === cell.y
    )
  )

  const terrain = TERRAIN_STYLES[cell.terrain]
  const placement = cell.placement ? getPlacementDef(cell.placement) : null
  const baseClass = placement ? placement.tint : terrain.base
  const topEmoji = placement?.emoji ?? terrain.emoji

  const isBuilding = selectedTool && selectedTool !== 'demolish'
  const isDemolishing = selectedTool === 'demolish'
  const canBuildHere = canBuildAt(cell.x, cell.y)
  const canDemolishHere = !!cell.placement && !occupant
  const canAfford = isBuilding ? cash >= getPlacementCost(selectedTool) : true

  let overlayClass = ''
  if (hovered && isBuilding) {
    overlayClass = canBuildHere && canAfford ? 'bg-white/40' : 'bg-red-500/40'
  } else if (hovered && isDemolishing) {
    overlayClass = canDemolishHere ? 'bg-red-500/40' : 'bg-red-500/20'
  } else if (hovered && !selectedTool) {
    overlayClass = 'bg-white/10'
  }

  const previewEmoji = hovered && isBuilding && canBuildHere && canAfford && selectedTool !== 'demolish'
    ? getPlacementDef(selectedTool).emoji
    : null

  const handleClick = () => {
    if (!selectedTool) return
    if (isDemolishing) {
      if (canDemolishHere) demolishAt(cell.x, cell.y)
      return
    }
    if (!canBuildHere) return
    const cost = getPlacementCost(selectedTool)
    if (spend(cost)) placeAt(cell.x, cell.y, selectedTool)
  }

  const tooltip = occupant
    ? `${occupant.name} (${occupant.personality}) · ${Math.round(occupant.satisfaction)}%`
    : undefined

  return (
    <div
      className="absolute"
      style={{ left: screenX, top: screenY, width, height }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      title={tooltip}
    >
      <div
        className={`w-full h-full ${baseClass} transition-colors ${selectedTool ? 'cursor-pointer' : ''}`}
        style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
      />
      {overlayClass && (
        <div
          className={`absolute inset-0 ${overlayClass} pointer-events-none`}
          style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
        />
      )}
      {topEmoji && (
        <div className="absolute left-0 w-full text-center text-2xl pointer-events-none"
          style={{ top: -height * 0.75 }}>
          {topEmoji}
        </div>
      )}
      {occupant && (
        <div className="absolute text-lg pointer-events-none"
          style={{ top: -height * 0.55, right: width * 0.1 }}>
          {PERSONALITY_EMOJI[occupant.personality]}
        </div>
      )}
      {previewEmoji && (
        <div className="absolute left-0 w-full text-center text-2xl pointer-events-none opacity-70"
          style={{ top: -height * 0.75 }}>
          {previewEmoji}
        </div>
      )}
    </div>
  )
}