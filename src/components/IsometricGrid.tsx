import { useWorldStore } from '../stores/worldStore'
import { Tile } from './Tile'

const TILE_WIDTH = 64
const TILE_HEIGHT = 32

export function IsometricGrid() {
  const { grid, width, height } = useWorldStore()

  const offsetX = (height - 1) * (TILE_WIDTH / 2)
  const worldPixelWidth = (width + height - 1) * (TILE_WIDTH / 2) + TILE_WIDTH
  const worldPixelHeight = (width + height - 1) * (TILE_HEIGHT / 2) + TILE_HEIGHT

  return (
    <div
      className="relative"
      style={{ width: worldPixelWidth, height: worldPixelHeight }}
    >
      {grid.flat().map((cell) => {
        const screenX = (cell.x - cell.y) * (TILE_WIDTH / 2) + offsetX
        const screenY = (cell.x + cell.y) * (TILE_HEIGHT / 2)
        return (
          <Tile
            key={`${cell.x},${cell.y}`}
            cell={cell}
            screenX={screenX}
            screenY={screenY}
            width={TILE_WIDTH}
            height={TILE_HEIGHT}
          />
        )
      })}
    </div>
  )
}