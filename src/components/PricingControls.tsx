import type { PlotType } from '../types'
import { useEconomyStore } from '../stores/economyStore'
import { PLOT_DEFS, PLOT_TYPES } from '../lib/placements'

export function PricingControls() {
  const { plotPrices, setPlotPrice } = useEconomyStore()

  return (
    <section>
      <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-2">Pricing (per night)</h2>
      <div className="flex flex-col gap-1">
        {PLOT_TYPES.map((t: PlotType) => {
          const def = PLOT_DEFS[t]
          const price = plotPrices[t]
          return (
            <div key={t} className="flex items-center gap-2 bg-slate-800 rounded px-2 py-1.5">
              <span className="text-lg">{def.emoji}</span>
              <span className="flex-1 text-xs text-slate-300">{def.name}</span>
              <button
                onClick={() => setPlotPrice(t, price - 5)}
                className="w-6 h-6 bg-slate-700 hover:bg-slate-600 rounded text-xs"
              >−</button>
              <span className="w-12 text-right font-mono text-sm">£{price}</span>
              <button
                onClick={() => setPlotPrice(t, price + 5)}
                className="w-6 h-6 bg-slate-700 hover:bg-slate-600 rounded text-xs"
              >+</button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
