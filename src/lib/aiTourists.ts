import type {
  Personality, PlotType, FacilityType,
  GeneratedTourist, Tourist, PlotDecision,
  Weather, Grid, Cell,
} from '../types'
import {
  generateTouristTemplate, decidePlotTemplate,
  generateReviewTemplate, generateChatterTemplate,
  starsFromSatisfaction,
} from './tourists'
import { facilitiesWithin } from './distance'
import { generateJson } from './ollama'
import { PLOT_TYPES } from './placements'

const PERSONALITIES: Personality[] = ['chill', 'fussy', 'adventurous', 'family', 'budget']
const PLOT_OPTIONS: PlotType[] = ['tent', 'campervan', 'rv']
const FACILITY_OPTIONS: FacilityType[] = ['restroom', 'shower', 'firepit', 'playground', 'store']

// ---- Tourist generation ----

interface RawTourist {
  name?: unknown
  personality?: unknown
  budget?: unknown
  preferred_plot?: unknown
  needs_facilities?: unknown
  avoids_facilities?: unknown
  weather_sensitivity?: unknown
  planned_stay_days?: unknown
}

function validateGenerated(raw: unknown): GeneratedTourist | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as RawTourist
  const name = typeof r.name === 'string' ? r.name.slice(0, 30) : null
  const personality = typeof r.personality === 'string' && (PERSONALITIES as string[]).includes(r.personality)
    ? (r.personality as Personality) : null
  const budget = typeof r.budget === 'number' && Number.isFinite(r.budget)
    ? Math.max(10, Math.min(200, Math.round(r.budget))) : null
  const preferredPlot = typeof r.preferred_plot === 'string' && (PLOT_OPTIONS as string[]).includes(r.preferred_plot)
    ? (r.preferred_plot as PlotType) : null
  const stayDays = typeof r.planned_stay_days === 'number' && Number.isFinite(r.planned_stay_days)
    ? Math.max(1, Math.min(7, Math.round(r.planned_stay_days))) : null
  const sensitivity = typeof r.weather_sensitivity === 'number' && Number.isFinite(r.weather_sensitivity)
    ? Math.max(0, Math.min(1, r.weather_sensitivity)) : null

  if (!name || !personality || budget === null || !preferredPlot || stayDays === null || sensitivity === null) {
    return null
  }

  const filterFacilities = (arr: unknown): FacilityType[] =>
    Array.isArray(arr)
      ? arr.filter((f): f is FacilityType => typeof f === 'string' && (FACILITY_OPTIONS as string[]).includes(f))
      : []

  return {
    name, personality, budget, preferredPlot,
    needsFacilities: filterFacilities(r.needs_facilities),
    avoidsFacilities: filterFacilities(r.avoids_facilities),
    weatherSensitivity: sensitivity,
    plannedStayDays: stayDays,
  }
}

export async function generateTouristAI(): Promise<GeneratedTourist> {
  const prompt = `Generate a fictional tourist arriving at a UK campground. Return ONLY a JSON object with these exact fields:
{
  "name": "first name and last name (string)",
  "personality": "one of: chill, fussy, adventurous, family, budget",
  "budget": "nightly budget in £ (number, 15-150)",
  "preferred_plot": "one of: tent, campervan, rv",
  "needs_facilities": "array of strings from: restroom, shower, firepit, playground, store",
  "avoids_facilities": "array of strings from: restroom, shower, firepit, playground, store",
  "weather_sensitivity": "number from 0.0 (loves any weather) to 1.0 (hates bad weather)",
  "planned_stay_days": "integer 1-5"
}

Make the personality consistent with the other fields. A "fussy" tourist has high standards and high weather sensitivity. A "budget" tourist has a low budget. An "adventurous" tourist prefers tents and tolerates weather. A "family" tourist needs a playground. A "chill" tourist is easy-going.`

  const raw = await generateJson(opts(prompt))
  return validateGenerated(raw) ?? generateTouristTemplate()
}

// ---- Plot decision ----

interface RawDecision {
  decision?: unknown
  plot_key?: unknown
  reason?: unknown
}

interface AvailablePlotInfo {
  key: string
  cell: Cell
  type: PlotType
  nightlyPrice: number
}

export async function decidePlotAI(
  tourist: GeneratedTourist,
  plots: AvailablePlotInfo[],
  grid: Grid,
  weather: Weather,
): Promise<PlotDecision> {
  if (plots.length === 0) return { decision: 'leave', reason: 'No plots available' }

  const plotSummaries = plots.map((p) => {
    const nearby = facilitiesWithin(p.cell.x, p.cell.y, 3, grid)
    return {
      key: p.key, type: p.type, price: p.nightlyPrice,
      nearby_facilities: Array.from(new Set(nearby)),
    }
  })

  const prompt = `You are a tourist deciding whether to stay at a campground.

YOU:
- Name: ${tourist.name}
- Personality: ${tourist.personality}
- Budget per night: £${tourist.budget}
- Prefer: ${tourist.preferredPlot}
- Need nearby: ${tourist.needsFacilities.join(', ') || 'nothing specific'}
- Avoid nearby: ${tourist.avoidsFacilities.join(', ') || 'nothing specific'}
- Weather today: ${weather}

AVAILABLE PLOTS:
${JSON.stringify(plotSummaries, null, 2)}

Pick the best plot for you, or leave if nothing suits. Return ONLY a JSON object:
{
  "decision": "stay" or "leave",
  "plot_key": "the key of the chosen plot if staying, otherwise omit",
  "reason": "one short sentence (max 12 words)"
}`

  const raw = await generateJson<RawDecision>(opts(prompt))
  if (!raw || typeof raw !== 'object') return decidePlotTemplate(tourist, plots, grid, weather)

  const decision = raw.decision === 'stay' || raw.decision === 'leave' ? raw.decision : null
  const reason = typeof raw.reason === 'string' ? raw.reason.slice(0, 80) : 'Made a decision'

  if (decision === 'leave') return { decision: 'leave', reason }
  if (decision === 'stay') {
    const key = typeof raw.plot_key === 'string' ? raw.plot_key : null
    const valid = key && plots.some((p) => p.key === key)
    if (!valid) return decidePlotTemplate(tourist, plots, grid, weather)
    return { decision: 'stay', plotKey: key, reason }
  }
  return decidePlotTemplate(tourist, plots, grid, weather)
}

// ---- Review ----

interface RawReview { stars?: unknown; text?: unknown }

export async function generateReviewAI(t: Tourist): Promise<{ stars: number; text: string }> {
  const expectedStars = starsFromSatisfaction(t.satisfaction)
  const prompt = `You are a tourist leaving a one-line review of a UK campground stay.

YOU:
- Name: ${t.name}
- Personality: ${t.personality}
- Final satisfaction: ${Math.round(t.satisfaction)}/100 (so a ${expectedStars}-star review feels right)
- Stayed ${t.daysStayed} night${t.daysStayed === 1 ? '' : 's'} in a ${t.assignedPlotType ?? 'plot'}

Write a short, in-character review reflecting your satisfaction and personality. Return ONLY a JSON object:
{
  "stars": "integer 1-5 matching your satisfaction",
  "text": "review text, 1 sentence, max 18 words, no quotes inside"
}`

  const raw = await generateJson<RawReview>(opts(prompt))
  if (!raw || typeof raw !== 'object') return generateReviewTemplate(t)

  const stars = typeof raw.stars === 'number' && raw.stars >= 1 && raw.stars <= 5
    ? Math.round(raw.stars) : expectedStars
  const text = typeof raw.text === 'string' && raw.text.trim().length > 0
    ? raw.text.trim().slice(0, 120) : null
  if (!text) return generateReviewTemplate(t)
  return { stars, text }
}

// ---- Chatter ----

interface RawChatter { text?: unknown }

export async function generateChatterAI(t: Tourist): Promise<string> {
  const mood = t.satisfaction >= 65 ? 'happy' : t.satisfaction >= 35 ? 'meh' : 'unhappy'
  const prompt = `You are a tourist staying at a UK campground. Say one short, in-character comment out loud.

YOU:
- Name: ${t.name}
- Personality: ${t.personality}
- Current mood: ${mood} (satisfaction ${Math.round(t.satisfaction)}/100)
- Plot type: ${t.assignedPlotType ?? 'plot'}

Return ONLY a JSON object:
{
  "text": "one short remark, max 14 words, in first person, no quotes inside"
}`

  const raw = await generateJson<RawChatter>(opts(prompt))
  if (!raw || typeof raw !== 'object') return generateChatterTemplate(t)
  const text = typeof raw.text === 'string' && raw.text.trim().length > 0
    ? raw.text.trim().slice(0, 100) : null
  return text ?? generateChatterTemplate(t)
}

// Common Ollama options
function opts(prompt: string) {
  return {
    prompt,
    system: 'You are a JSON-only API. Respond with valid JSON matching the requested schema. Do not include any other text.',
    timeoutMs: 60000,
  }
}
