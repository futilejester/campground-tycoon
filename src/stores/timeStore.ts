import { create } from 'zustand'
import type { Season, Weather, Speed } from '../types'
import {
  HOURS_PER_DAY,
  MORNING_HOUR,
  getSeasonForDay,
  rollWeather,
} from '../lib/time'

interface TimeState {
  tick: number
  hour: number
  day: number
  season: Season
  weather: Weather
  speed: Speed
  doTick: () => void
  setSpeed: (speed: Speed) => void
  restore: (data: { tick: number; hour: number; day: number; season: Season; weather: Weather; speed: Speed }) => void
  reset: () => void
}

const startingSeason: Season = getSeasonForDay(1)

const initialState = {
  tick: 0,
  hour: MORNING_HOUR,
  day: 1,
  season: startingSeason,
  weather: rollWeather(startingSeason),
  speed: 0 as Speed,
}

export const useTimeStore = create<TimeState>((set) => ({
  ...initialState,

  doTick: () => set((state) => {
    const nextTick = state.tick + 1
    const nextHour = (state.hour + 1) % HOURS_PER_DAY
    const dayRolledOver = nextHour === 0
    const nextDay = dayRolledOver ? state.day + 1 : state.day
    const nextSeason = dayRolledOver ? getSeasonForDay(nextDay) : state.season
    const nextWeather = dayRolledOver ? rollWeather(nextSeason) : state.weather
    return {
      tick: nextTick,
      hour: nextHour,
      day: nextDay,
      season: nextSeason,
      weather: nextWeather,
    }
  }),

  setSpeed: (speed) => set({ speed }),

  restore: (data) => set({ ...data }),

  reset: () => set({
    ...initialState,
    weather: rollWeather(startingSeason),
  }),
}))