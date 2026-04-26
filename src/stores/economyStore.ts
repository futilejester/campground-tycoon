import { create } from 'zustand'
import type { PlotType } from '../types'
import { PLOT_DEFS } from '../lib/placements'

const STARTING_CASH = 2000

interface EconomyState {
  cash: number
  plotPrices: Record<PlotType, number>
  reputation: number
  spend: (amount: number) => boolean
  earn: (amount: number) => void
  setPlotPrice: (type: PlotType, price: number) => void
  setReputation: (value: number) => void
  restore: (data: { cash: number; plotPrices: Record<PlotType, number>; reputation: number }) => void
  reset: () => void
}

const DEFAULT_PRICES: Record<PlotType, number> = {
  tent: PLOT_DEFS.tent.nightlyPrice,
  campervan: PLOT_DEFS.campervan.nightlyPrice,
  rv: PLOT_DEFS.rv.nightlyPrice,
}

export const useEconomyStore = create<EconomyState>((set, get) => ({
  cash: STARTING_CASH,
  plotPrices: { ...DEFAULT_PRICES },
  reputation: 3,
  spend: (amount) => {
    if (get().cash < amount) return false
    set((s) => ({ cash: s.cash - amount }))
    return true
  },
  earn: (amount) => set((s) => ({ cash: s.cash + amount })),
  setPlotPrice: (type, price) => set((s) => ({
    plotPrices: { ...s.plotPrices, [type]: Math.max(0, price) },
  })),
  setReputation: (value) => set({ reputation: Math.max(0, Math.min(5, value)) }),
  restore: (data) => set(data),
  reset: () => set({ cash: STARTING_CASH, plotPrices: { ...DEFAULT_PRICES }, reputation: 3 }),
}))