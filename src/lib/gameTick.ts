import { useTimeStore } from '../stores/timeStore'
import { useWorldStore } from '../stores/worldStore'
import { useEconomyStore } from '../stores/economyStore'
import { useTouristStore } from '../stores/touristStore'
import { MORNING_HOUR, SEASON_DEMAND_MULTIPLIER } from './time'
import { FACILITY_DEFS, FACILITY_TYPES } from './placements'
import {
  findAvailablePlots, rollArrivalCount, computeSatisfactionDelta, makeTouristId,
} from './tourists'
import {
  generateTouristAI, decidePlotAI, generateReviewAI, generateChatterAI,
} from './aiTourists'
import type { Tourist, ChatterEntry, FacilityType, Season, Weather } from '../types'

function makeFeedEntry(partial: Omit<ChatterEntry, 'id' | 'day' | 'hour'>): ChatterEntry {
  const { day, hour } = useTimeStore.getState()
  return { id: Math.random().toString(36).slice(2, 10), day, hour, ...partial }
}

function recomputeReputation() {
  const reviews = useTouristStore.getState().reviews
  if (reviews.length === 0) return
  const recent = reviews.slice(0, 20)
  const avg = recent.reduce((sum, r) => sum + r.stars, 0) / recent.length
  useEconomyStore.getState().setReputation(avg)
}

export function processGameTick() {
  const { hour, day, weather, season } = useTimeStore.getState()
  if (hour === MORNING_HOUR) handleMorning(day, season, weather)
  if (hour === 0) handleMidnight(day)
  handleHourlyDrift(weather)
  maybeGenerateChatter()
}

function handleMorning(day: number, season: Season, weather: Weather): void {
  const ts = useTouristStore.getState()
  const economy = useEconomyStore.getState()

  // Departures first, so their plots free up before arrivals
  for (const t of ts.tourists) {
    if (t.status !== 'staying') continue
    const done = t.daysStayed >= t.plannedStayDays
    const fleeing = t.satisfaction < 25
    if (done || fleeing) departTourist(t, fleeing, day)
  }

  const count = rollArrivalCount(economy.reputation, SEASON_DEMAND_MULTIPLIER[season])
  for (let i = 0; i < count; i++) spawnArrival(day, weather)
}

async function spawnArrival(day: number, weather: Weather) {
  const world = useWorldStore.getState()
  const economy = useEconomyStore.getState()
  const ts = useTouristStore.getState()

  const gen = await generateTouristAI()
  // Re-read state in case anything moved during the await
  const currentWorld = useWorldStore.getState()
  const currentTs = useTouristStore.getState()
  const plots = findAvailablePlots(currentWorld.grid, economy.plotPrices, currentTs.occupiedKeys())
  const decision = await decidePlotAI(gen, plots, currentWorld.grid, weather)

  if (decision.decision === 'leave' || !decision.plotKey) {
    ts.addFeed(makeFeedEntry({
      kind: 'rejection', touristName: gen.name,
      text: `${gen.name} (${gen.personality}) looked around and left — ${decision.reason.toLowerCase()}.`,
    }))
    return
  }

  const [xStr, yStr] = decision.plotKey.split(',')
  const x = Number(xStr); const y = Number(yStr)
  const plot = plots.find((p) => p.key === decision.plotKey)
  if (!plot) return

  // Final occupancy check — another arrival may have taken this plot during await
  if (useTouristStore.getState().occupiedKeys().has(decision.plotKey)) return

  const tourist: Tourist = {
    id: makeTouristId(), ...gen,
    status: 'staying',
    assignedCell: { x, y },
    assignedPlotType: plot.type,
    satisfaction: 60,
    arrivedDay: day,
    daysStayed: 0,
  }
  ts.addTourist(tourist)
  ts.addFeed(makeFeedEntry({
    kind: 'arrival', touristName: gen.name,
    text: `${gen.name} (${gen.personality}) checked into a ${plot.type} at (${x},${y}).`,
  }))
}

async function departTourist(tourist: Tourist, fleeing: boolean, day: number) {
  const ts = useTouristStore.getState()
  // Remove first so the plot frees up immediately for the morning's arrivals
  ts.removeTourist(tourist.id)
  ts.addFeed(makeFeedEntry({
    kind: 'departure', touristName: tourist.name,
    text: fleeing
      ? `${tourist.name} packed up early and left.`
      : `${tourist.name} checked out after ${tourist.daysStayed} night${tourist.daysStayed === 1 ? '' : 's'}.`,
  }))
  const { stars, text } = await generateReviewAI(tourist)
  ts.addReview({
    id: Math.random().toString(36).slice(2, 10),
    touristName: tourist.name, personality: tourist.personality,
    stars, text, day,
  })
  ts.addFeed(makeFeedEntry({
    kind: 'review', touristName: tourist.name,
    text: `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}  "${text}"`,
  }))
  recomputeReputation()
}

function handleMidnight(day: number) {
  const economy = useEconomyStore.getState()
  const world = useWorldStore.getState()
  const ts = useTouristStore.getState()

  let income = 0
  for (const t of ts.tourists) {
    if (t.status !== 'staying' || !t.assignedPlotType) continue
    income += economy.plotPrices[t.assignedPlotType]
    ts.updateTourist(t.id, { daysStayed: t.daysStayed + 1 })
  }
  if (income > 0) economy.earn(income)

  let expenses = 0
  for (const row of world.grid) {
    for (const cell of row) {
      const p = cell.placement
      if (p && (FACILITY_TYPES as string[]).includes(p)) {
        expenses += FACILITY_DEFS[p as FacilityType].dailyMaintenance
      }
    }
  }
  if (expenses > 0) economy.spend(expenses)

  if (income > 0 || expenses > 0) {
    ts.addFeed(makeFeedEntry({
      kind: 'system', text: `End of day ${day}: +£${income} rent, -£${expenses} upkeep.`,
    }))
  }
}

function handleHourlyDrift(weather: Weather) {
  const world = useWorldStore.getState()
  const economy = useEconomyStore.getState()
  const ts = useTouristStore.getState()

  for (const t of ts.tourists) {
    if (t.status !== 'staying' || !t.assignedPlotType) continue
    const price = economy.plotPrices[t.assignedPlotType]
    const delta = computeSatisfactionDelta(t, world.grid, weather, price)
    const next = Math.max(0, Math.min(100, t.satisfaction + delta))
    ts.updateTourist(t.id, { satisfaction: next })
  }
}

function maybeGenerateChatter() {
  const { hour } = useTimeStore.getState()
  if (hour < 8 || hour > 22) return
  if (hour % 2 !== 0) return
  const ts = useTouristStore.getState()
  const staying = ts.tourists.filter((t) => t.status === 'staying')
  if (staying.length === 0) return
  if (Math.random() > 0.4) return
  const speaker = staying[Math.floor(Math.random() * staying.length)]
  // Fire and forget — don't block the tick loop on the model
  generateChatterAI(speaker).then((text) => {
    ts.addFeed(makeFeedEntry({
      kind: 'chatter', touristName: speaker.name,
      text: `${speaker.name}: "${text}"`,
    }))
  })
}
