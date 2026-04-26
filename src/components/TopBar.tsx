import { useEconomyStore } from '../stores/economyStore'
import { useWorldStore } from '../stores/worldStore'
import { useTimeStore } from '../stores/timeStore'
import { useTouristStore } from '../stores/touristStore'
import { useUIStore } from '../stores/uiStore'
import { SEASON_LABELS, WEATHER_LABELS, formatHour } from '../lib/time'
import { clearSave } from '../lib/persistence'
import { SpeedControls } from './SpeedControls'

export function TopBar() {
  const cash = useEconomyStore((s) => s.cash)
  const regenerate = useWorldStore((s) => s.regenerate)
  const hasAnyPlacement = useWorldStore((s) =>
    s.grid.some((row) => row.some((cell) => !!cell.placement))
  )
  const { day, hour, season, weather } = useTimeStore()

  const seasonInfo = SEASON_LABELS[season]
  const weatherInfo = WEATHER_LABELS[weather]

  const handleReset = async () => {
    if (!confirm('Wipe everything and start a new campground? This cannot be undone.')) return
    await clearSave()
    useWorldStore.getState().reset()
    useTimeStore.getState().reset()
    useEconomyStore.getState().reset()
    useTouristStore.getState().reset()
    useUIStore.getState().setTool(null)
  }

  return (
    <header className="border-b border-slate-800 px-6 py-3 flex items-center justify-between gap-6">
      <div>
        <h1 className="text-xl font-bold">🏕️ Campground Tycoon</h1>
        <p className="text-xs text-slate-400">Milestone 6 · Persistence</p>
      </div>

      <div className="flex items-center gap-6 text-sm">
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500">Day</div>
          <div className="font-mono">{day}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500">Hour</div>
          <div className="font-mono">{formatHour(hour)}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500">Season</div>
          <div>{seasonInfo.emoji} {seasonInfo.name}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-500">Weather</div>
          <div>{weatherInfo.emoji} {weatherInfo.name}</div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <SpeedControls />
        <div className="text-right">
          <div className="text-xs uppercase tracking-wider text-slate-500">Cash</div>
          <div className="text-xl font-mono font-semibold text-emerald-400">
            £{cash.toLocaleString()}
          </div>
        </div>
        {!hasAnyPlacement && (
          <button
            onClick={regenerate}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-sm"
          >
            Regenerate
          </button>
        )}
        <button
          onClick={handleReset}
          className="px-3 py-1.5 bg-red-900 hover:bg-red-800 text-red-100 rounded text-sm"
          title="Wipe save and start fresh"
        >
          Reset
        </button>
      </div>
    </header>
  )
}