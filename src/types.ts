export type TerrainType = 'grass' | 'water' | 'tree' | 'sand' | 'path'

export type PlotType = 'tent' | 'campervan' | 'rv'
export type FacilityType = 'restroom' | 'shower' | 'firepit' | 'playground' | 'store'
export type PlacementType = PlotType | FacilityType
export type Tool = PlacementType | 'demolish'

export interface Cell {
  x: number
  y: number
  terrain: TerrainType
  placement?: PlacementType
}

export type Grid = Cell[][]

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy'
export type Speed = 0 | 1 | 2 | 5

export type Personality = 'chill' | 'fussy' | 'adventurous' | 'family' | 'budget'

export interface GeneratedTourist {
  name: string
  personality: Personality
  budget: number
  preferredPlot: PlotType
  needsFacilities: FacilityType[]
  avoidsFacilities: FacilityType[]
  weatherSensitivity: number
  plannedStayDays: number
}

export interface Tourist extends GeneratedTourist {
  id: string
  status: 'arriving' | 'staying' | 'leaving'
  assignedCell?: { x: number; y: number }
  assignedPlotType?: PlotType
  satisfaction: number
  arrivedDay: number
  daysStayed: number
}

export interface Review {
  id: string
  touristName: string
  personality: Personality
  stars: number
  text: string
  day: number
}

export interface ChatterEntry {
  id: string
  day: number
  hour: number
  kind: 'chatter' | 'arrival' | 'departure' | 'rejection' | 'review' | 'system'
  touristName?: string
  text: string
}

export interface PlotDecision {
  decision: 'stay' | 'leave'
  plotKey?: string
  reason: string
}