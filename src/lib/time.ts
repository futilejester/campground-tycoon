import type { Season, Weather, Speed } from '../types'

export const HOURS_PER_DAY = 24
export const SEASON_LENGTH_DAYS = 12
export const MORNING_HOUR = 6

export const SPEED_MS: Record<Exclude<Speed, 0>, number> = {
  1: 1000,
  2: 500,
  5: 200,
}

const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter']

export function getSeasonForDay(day: number): Season {
  const idx = Math.floor((day - 1) / SEASON_LENGTH_DAYS) % 4
  return SEASONS[idx]
}

const SEASON_WEATHER_WEIGHTS: Record<Season, Record<Weather, number>> = {
  spring: { sunny: 2, cloudy: 4, rainy: 3, stormy: 1 },
  summer: { sunny: 6, cloudy: 2, rainy: 1, stormy: 1 },
  autumn: { sunny: 2, cloudy: 3, rainy: 3, stormy: 2 },
  winter: { sunny: 1, cloudy: 3, rainy: 2, stormy: 4 },
}

export function rollWeather(season: Season): Weather {
  const weights = SEASON_WEATHER_WEIGHTS[season]
  const total = Object.values(weights).reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (const [w, weight] of Object.entries(weights) as [Weather, number][]) {
    r -= weight
    if (r <= 0) return w
  }
  return 'sunny'
}

// Multipliers we'll use in later milestones — defined here so they're easy to tune
export const SEASON_DEMAND_MULTIPLIER: Record<Season, number> = {
  spring: 0.8,
  summer: 1.2,
  autumn: 0.7,
  winter: 0.4,
}

export const WEATHER_SATISFACTION_MODIFIER: Record<Weather, number> = {
  sunny: 0.1,
  cloudy: 0.0,
  rainy: -0.1,
  stormy: -0.25,
}

export const SEASON_LABELS: Record<Season, { name: string; emoji: string }> = {
  spring: { name: 'Spring', emoji: '🌸' },
  summer: { name: 'Summer', emoji: '🌞' },
  autumn: { name: 'Autumn', emoji: '🍂' },
  winter: { name: 'Winter', emoji: '❄️' },
}

export const WEATHER_LABELS: Record<Weather, { name: string; emoji: string }> = {
  sunny:  { name: 'Sunny',  emoji: '☀️' },
  cloudy: { name: 'Cloudy', emoji: '☁️' },
  rainy:  { name: 'Rainy',  emoji: '🌧️' },
  stormy: { name: 'Stormy', emoji: '⛈️' },
}

export function formatHour(hour: number): string {
  return `${hour.toString().padStart(2, '0')}:00`
}
