import { useEffect, useRef } from 'react'
import { useWorldStore } from '../stores/worldStore'
import { useTimeStore } from '../stores/timeStore'
import { useEconomyStore } from '../stores/economyStore'
import { useTouristStore } from '../stores/touristStore'
import { saveGame } from '../lib/persistence'

const AUTOSAVE_INTERVAL_MS = 3000

export function useAutosave(enabled: boolean) {
  const lastSerialised = useRef<string>('')

  useEffect(() => {
    if (!enabled) return

    const id = setInterval(async () => {
      const world = useWorldStore.getState()
      const time = useTimeStore.getState()
      const economy = useEconomyStore.getState()
      const tourists = useTouristStore.getState()

      const snapshot = {
        world: { width: world.width, height: world.height, grid: world.grid },
        time: {
          tick: time.tick, hour: time.hour, day: time.day,
          season: time.season, weather: time.weather, speed: time.speed,
        },
        economy: {
          cash: economy.cash, plotPrices: economy.plotPrices, reputation: economy.reputation,
        },
        tourists: {
          tourists: tourists.tourists, reviews: tourists.reviews, feed: tourists.feed,
        },
      }

      const serialised = JSON.stringify(snapshot)
      if (serialised === lastSerialised.current) return
      lastSerialised.current = serialised
      await saveGame(snapshot)
    }, AUTOSAVE_INTERVAL_MS)

    return () => clearInterval(id)
  }, [enabled])
}
