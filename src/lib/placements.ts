import type { PlotType, FacilityType, PlacementType } from '../types'

interface PlotDef {
  name: string
  emoji: string
  cost: number
  nightlyPrice: number
  tint: string
}

interface FacilityDef {
  name: string
  emoji: string
  cost: number
  dailyMaintenance: number
  tint: string
}

export const PLOT_DEFS: Record<PlotType, PlotDef> = {
  tent:      { name: 'Tent Site',      emoji: '⛺', cost: 50,  nightlyPrice: 20, tint: 'bg-emerald-700' },
  campervan: { name: 'Campervan Spot', emoji: '🚐', cost: 150, nightlyPrice: 40, tint: 'bg-amber-600' },
  rv:        { name: 'RV Hookup',      emoji: '🚙', cost: 300, nightlyPrice: 70, tint: 'bg-red-700' },
}

export const FACILITY_DEFS: Record<FacilityType, FacilityDef> = {
  restroom:   { name: 'Restroom',   emoji: '🚻', cost: 200, dailyMaintenance: 5,  tint: 'bg-slate-500' },
  shower:     { name: 'Showers',    emoji: '🚿', cost: 250, dailyMaintenance: 6,  tint: 'bg-sky-400' },
  firepit:    { name: 'Fire Pit',   emoji: '🔥', cost: 75,  dailyMaintenance: 1,  tint: 'bg-orange-500' },
  playground: { name: 'Playground', emoji: '🛝', cost: 400, dailyMaintenance: 8,  tint: 'bg-pink-500' },
  store:      { name: 'Camp Store', emoji: '🏪', cost: 500, dailyMaintenance: 12, tint: 'bg-violet-600' },
}

export const PLOT_TYPES: PlotType[] = ['tent', 'campervan', 'rv']
export const FACILITY_TYPES: FacilityType[] = ['restroom', 'shower', 'firepit', 'playground', 'store']

export function getPlacementDef(type: PlacementType) {
  return (type in PLOT_DEFS)
    ? PLOT_DEFS[type as PlotType]
    : FACILITY_DEFS[type as FacilityType]
}

export function getPlacementCost(type: PlacementType): number {
  return getPlacementDef(type).cost
}