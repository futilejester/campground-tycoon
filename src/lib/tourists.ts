import type {
  PlotType, FacilityType, Personality,
  GeneratedTourist, Tourist,
  PlotDecision, Weather, Cell, Grid
} from '../types'
import { randomName } from './names'
import { PLOT_TYPES } from './placements'
import { facilitiesWithin } from './distance'

interface PersonalityProfile {
  budgetRange: [number, number]
  preferredPlot: PlotType[]
  needsFacilities: FacilityType[]
  avoidsFacilities: FacilityType[]
  weatherSensitivity: [number, number]
  stayDays: [number, number]
}

const PROFILES: Record<Personality, PersonalityProfile> = {
  chill:       { budgetRange: [30, 60],  preferredPlot: ['tent', 'campervan'], needsFacilities: ['firepit'],               avoidsFacilities: [],                      weatherSensitivity: [0.1, 0.4], stayDays: [2, 4] },
  fussy:       { budgetRange: [50, 90],  preferredPlot: ['campervan', 'rv'],   needsFacilities: ['restroom', 'shower'],    avoidsFacilities: ['firepit'],             weatherSensitivity: [0.5, 0.9], stayDays: [1, 3] },
  adventurous: { budgetRange: [20, 40],  preferredPlot: ['tent'],              needsFacilities: ['firepit'],               avoidsFacilities: ['store', 'playground'], weatherSensitivity: [0.0, 0.3], stayDays: [2, 5] },
  family:      { budgetRange: [50, 100], preferredPlot: ['campervan', 'rv'],   needsFacilities: ['restroom', 'playground'], avoidsFacilities: [],                     weatherSensitivity: [0.4, 0.7], stayDays: [2, 4] },
  budget:      { budgetRange: [15, 35],  preferredPlot: ['tent'],              needsFacilities: ['restroom'],              avoidsFacilities: [],                      weatherSensitivity: [0.2, 0.5], stayDays: [1, 2] },
}

const PERSONALITIES = Object.keys(PROFILES) as Personality[]

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
const randFloat = (min: number, max: number) => Math.random() * (max - min) + min
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]
const pickRange = ([min, max]: [number, number]) => randInt(min, max)
const pickRangeF = ([min, max]: [number, number]) => randFloat(min, max)

export function makeTouristId() {
  return Math.random().toString(36).slice(2, 10)
}

// ----- Tourist generation -----

export function generateTouristTemplate(): GeneratedTourist {
  const personality = pick(PERSONALITIES)
  const profile = PROFILES[personality]
  return {
    name: randomName(),
    personality,
    budget: pickRange(profile.budgetRange),
    preferredPlot: pick(profile.preferredPlot),
    needsFacilities: profile.needsFacilities.slice(),
    avoidsFacilities: profile.avoidsFacilities.slice(),
    weatherSensitivity: pickRangeF(profile.weatherSensitivity),
    plannedStayDays: pickRange(profile.stayDays),
  }
}

// ----- Plot selection -----

interface AvailablePlot {
  key: string
  cell: Cell
  type: PlotType
  nightlyPrice: number
}

export function findAvailablePlots(
  grid: Grid,
  plotPrices: Record<PlotType, number>,
  occupiedKeys: Set<string>
): AvailablePlot[] {
  const result: AvailablePlot[] = []
  for (const row of grid) {
    for (const cell of row) {
      const p = cell.placement
      if (!p || !(PLOT_TYPES as string[]).includes(p)) continue
      const key = `${cell.x},${cell.y}`
      if (occupiedKeys.has(key)) continue
      result.push({ key, cell, type: p as PlotType, nightlyPrice: plotPrices[p as PlotType] })
    }
  }
  return result
}

function scorePlot(t: GeneratedTourist, plot: AvailablePlot, grid: Grid, weather: Weather): number {
  if (plot.nightlyPrice > t.budget) return -Infinity
  let score = 50
  score += t.preferredPlot === plot.type ? 20 : -10

  const priceRatio = plot.nightlyPrice / t.budget
  if (priceRatio < 0.5) score += 15
  else if (priceRatio < 0.8) score += 5
  else if (priceRatio < 1.0) score -= 5

  const nearby = facilitiesWithin(plot.cell.x, plot.cell.y, 3, grid)
  for (const needed of t.needsFacilities) score += nearby.includes(needed) ? 8 : -5
  for (const avoided of t.avoidsFacilities) if (nearby.includes(avoided)) score -= 12

  if (weather === 'rainy' || weather === 'stormy') {
    const mult = (weather === 'stormy' ? 15 : 8) * t.weatherSensitivity
    if (plot.type === 'tent') score -= mult
    if (plot.type === 'rv') score += 3
  }
  return score
}

const STAY_THRESHOLD = 30

export function decidePlotTemplate(
  tourist: GeneratedTourist, plots: AvailablePlot[], grid: Grid, weather: Weather
): PlotDecision {
  if (plots.length === 0) return { decision: 'leave', reason: 'No plots available' }
  const scored = plots.map((p) => ({ p, s: scorePlot(tourist, p, grid, weather) })).sort((a, b) => b.s - a.s)
  const best = scored[0]
  if (best.s < STAY_THRESHOLD) return { decision: 'leave', reason: 'Nothing met expectations' }
  return { decision: 'stay', plotKey: best.p.key, reason: 'Best available match' }
}

// ----- Satisfaction drift -----

const WEATHER_DRIFT: Record<Weather, number> = {
  sunny: 0.15, cloudy: 0.05, rainy: -0.1, stormy: -0.3,
}

export function computeSatisfactionDelta(
  t: Tourist, grid: Grid, weather: Weather, nightlyPrice: number
): number {
  let delta = WEATHER_DRIFT[weather] * (0.5 + t.weatherSensitivity)
  if (t.assignedCell) {
    const nearby = facilitiesWithin(t.assignedCell.x, t.assignedCell.y, 3, grid)
    for (const needed of t.needsFacilities) delta += nearby.includes(needed) ? 0.1 : -0.15
    for (const avoided of t.avoidsFacilities) if (nearby.includes(avoided)) delta -= 0.25
  }
  const priceRatio = nightlyPrice / Math.max(t.budget, 1)
  if (priceRatio < 0.6) delta += 0.08
  else if (priceRatio > 0.95) delta -= 0.12
  delta += (Math.random() - 0.5) * 0.1
  return delta
}

// ----- Reviews -----

const REVIEW_TEMPLATES: Record<number, Record<Personality, string[]>> = {
  5: {
    chill:       ['Vibes only. Loved every minute.', 'Could have stayed a week. 10/10.'],
    fussy:       ['Genuinely impressed. Everything in order.', 'My standards are high. Met.'],
    adventurous: ['Pitched the tent, saw the stars, happy.', 'Perfect for a real outdoors break.'],
    family:      ['Kids had a blast. Loads to do.', 'Exactly what a family needs.'],
    budget:      ['Great value, no complaints.', 'Paid less than expected. Brilliant.'],
  },
  4: {
    chill:       ['Solid stay. Would come back.', 'Good spot, nice and easy.'],
    fussy:       ['Pretty good. A few small things.', 'Above average, honestly.'],
    adventurous: ['Decent. Wish it was a bit wilder.', 'Good enough for a weekend.'],
    family:      ['Kids enjoyed it. Parents survived.', 'Good family spot, minor quibbles.'],
    budget:      ['Cheap and cheerful.', 'Did the job at the right price.'],
  },
  3: {
    chill:       ['It was alright. No drama.', 'Fine, I guess.'],
    fussy:       ['Could be better. Needs work.', 'Average at best.'],
    adventurous: ['Too tame for my taste.', 'Not bad, not memorable.'],
    family:      ['Kids got bored by day two.', 'OK but we have seen better.'],
    budget:      ['Got what I paid for.', 'Nothing to write home about.'],
  },
  2: {
    chill:       ['Hm. Not my favourite.', 'A bit off.'],
    fussy:       ['Several issues. Disappointing.', 'Expected more for the price.'],
    adventurous: ['Felt like a car park with grass.', 'Not what I signed up for.'],
    family:      ['Kids not happy. Parents not happy.', "Wouldn't recommend for families."],
    budget:      ['Even for the price, not great.', 'Cheap, but maybe too cheap.'],
  },
  1: {
    chill:       ['Yeah... no.', 'Bad energy.'],
    fussy:       ['Absolutely not. Never again.', 'Appalling. A waste.'],
    adventurous: ['Horrible. I left early.', 'Worst site I have stayed at.'],
    family:      ['Kids cried. We left early.', 'Not safe or fun for families.'],
    budget:      ['Not worth any money.', 'Paid and regretted it.'],
  },
}

export function starsFromSatisfaction(s: number): number {
  if (s >= 80) return 5
  if (s >= 60) return 4
  if (s >= 40) return 3
  if (s >= 20) return 2
  return 1
}

export function generateReviewTemplate(t: Tourist): { stars: number; text: string } {
  const stars = starsFromSatisfaction(t.satisfaction)
  return { stars, text: pick(REVIEW_TEMPLATES[stars][t.personality]) }
}

// ----- Chatter -----

const CHATTER_TEMPLATES: Record<'happy' | 'meh' | 'sad', Record<Personality, string[]>> = {
  happy: {
    chill:       ['This place is good for the soul.', "Nap o'clock already."],
    fussy:       ['Actually, this is acceptable.', 'The facilities are on point.'],
    adventurous: ["Think I'll hike before lunch.", 'Stars are going to be wild tonight.'],
    family:      ["Kids won't stop giggling.", "Everyone's smiling for once."],
    budget:      ['Cannot believe what I paid for this.', 'Worth every penny so far.'],
  },
  meh: {
    chill:       ["It'll do.", 'Coffee helps.'],
    fussy:       ['Could be cleaner, but fine.', 'Not perfect.'],
    adventurous: ['Bit tame for my liking.', 'Could do with more wilderness.'],
    family:      ['Kids are getting restless.', 'Looking for something to do.'],
    budget:      ['Getting what I paid for.', 'Not bad for the money.'],
  },
  sad: {
    chill:       ["Something's off.", 'Not feeling it, honestly.'],
    fussy:       ['This is really not good enough.', 'I expected much better.'],
    adventurous: ['Might pack up early.', 'This is not my kind of place.'],
    family:      ['Kids are miserable.', "Wish we'd booked elsewhere."],
    budget:      ['Even for the price, poor.', 'Regretting this choice.'],
  },
}

export function generateChatterTemplate(t: Tourist): string {
  const mood: 'happy' | 'meh' | 'sad' =
    t.satisfaction >= 65 ? 'happy' : t.satisfaction >= 35 ? 'meh' : 'sad'
  return pick(CHATTER_TEMPLATES[mood][t.personality])
}

// ----- Arrival count -----

export function rollArrivalCount(reputation: number, seasonMultiplier: number): number {
  const base = 3
  const repMult = 0.5 + (reputation / 5) * 1.0
  const raw = base * seasonMultiplier * repMult * (0.7 + Math.random() * 0.6)
  return Math.max(0, Math.round(raw))
}
