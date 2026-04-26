import { useEffect, useState } from 'react'
import { loadGame } from '../lib/persistence'
import { useWorldStore } from '../stores/worldStore'
import { useTimeStore } from '../stores/timeStore'
import { useEconomyStore } from '../stores/economyStore'
import { useTouristStore } from '../stores/touristStore'

export function useLoadGame(): { loaded: boolean } {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    loadGame().then((save) => {
      if (save) {
        useWorldStore.getState().restore(save.world)
        // Force speed to paused on load — never auto-resume time
        useTimeStore.getState().restore({ ...save.time, speed: 0 })
        useEconomyStore.getState().restore(save.economy)
        useTouristStore.getState().restore(save.tourists)
      }
      setLoaded(true)
    })
  }, [])

  return { loaded }
}
