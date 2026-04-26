import { get, set, del } from 'idb-keyval'
import type { Grid, PlotType, Tourist, Review, ChatterEntry, Speed, Season, Weather } from '../types'

const STORAGE_KEY = 'campground-tycoon-save'
const SAVE_VERSION = 1

interface SavedGame {
  version: number
  savedAt: number
  world: { width: number; height: number; grid: Grid }
  time: { tick: number; hour: number; day: number; season: Season; weather: Weather; speed: Speed }
  economy: { cash: number; plotPrices: Record<PlotType, number>; reputation: number }
  tourists: { tourists: Tourist[]; reviews: Review[]; feed: ChatterEntry[] }
}

export async function loadGame(): Promise<SavedGame | null> {
  try {
    const raw = await get<SavedGame>(STORAGE_KEY)
    if (!raw || typeof raw !== 'object') return null
    if (raw.version !== SAVE_VERSION) {
      console.warn('Save version mismatch, discarding old save')
      return null
    }
    return raw
  } catch (err) {
    console.warn('Failed to load save:', err)
    return null
  }
}

export async function saveGame(state: Omit<SavedGame, 'version' | 'savedAt'>): Promise<void> {
  try {
    const payload: SavedGame = {
      version: SAVE_VERSION,
      savedAt: Date.now(),
      ...state,
    }
    await set(STORAGE_KEY, payload)
  } catch (err) {
    console.warn('Failed to save game:', err)
  }
}

export async function clearSave(): Promise<void> {
  try {
    await del(STORAGE_KEY)
  } catch (err) {
    console.warn('Failed to clear save:', err)
  }
}
