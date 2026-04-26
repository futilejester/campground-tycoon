import type { PlacementType, Tool } from '../types'
import { PLOT_DEFS, FACILITY_DEFS, PLOT_TYPES, FACILITY_TYPES } from '../lib/placements'
import { useUIStore } from '../stores/uiStore'
import { useEconomyStore } from '../stores/economyStore'
import { PricingControls } from './PricingControls'

export function Sidebar() {
  const { selectedTool, setTool } = useUIStore()
  const cash = useEconomyStore((s) => s.cash)

  const toggle = (tool: Tool) => setTool(selectedTool === tool ? null : tool)

  const renderButton = (type: PlacementType, def: { name: string; emoji: string; cost: number }) => {
    const active = selectedTool === type
    const affordable = cash >= def.cost
    return (
      <button
        key={type}
        onClick={() => toggle(type)}
        disabled={!affordable && !active}
        className={[
          'w-full text-left px-3 py-2 rounded transition-colors flex items-center gap-3',
          active ? 'bg-sky-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200',
          !affordable && !active ? 'opacity-40 cursor-not-allowed' : '',
        ].join(' ')}
      >
        <span className="text-xl">{def.emoji}</span>
        <span className="flex-1">
          <div className="text-sm font-medium">{def.name}</div>
          <div className="text-xs text-slate-400">£{def.cost}</div>
        </span>
      </button>
    )
  }

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950 p-4 flex flex-col gap-4 overflow-y-auto">
      <section>
        <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-2">Plots</h2>
        <div className="flex flex-col gap-1">
          {PLOT_TYPES.map((t) => renderButton(t, PLOT_DEFS[t]))}
        </div>
      </section>

      <section>
        <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-2">Facilities</h2>
        <div className="flex flex-col gap-1">
          {FACILITY_TYPES.map((t) => renderButton(t, FACILITY_DEFS[t]))}
        </div>
      </section>

      <section>
        <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-2">Tools</h2>
        <button
          onClick={() => toggle('demolish')}
          className={[
            'w-full text-left px-3 py-2 rounded transition-colors flex items-center gap-3',
            selectedTool === 'demolish'
              ? 'bg-red-600 text-white'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200',
          ].join(' ')}
        >
          <span className="text-xl">💥</span>
          <span className="text-sm font-medium">Demolish</span>
        </button>
      </section>

      <PricingControls />
    </aside>
  )
}