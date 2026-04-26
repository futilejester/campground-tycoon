import { useEffect } from 'react'
import { useTimeStore } from '../stores/timeStore'
import { SPEED_MS } from '../lib/time'
import { processGameTick } from '../lib/gameTick'

export function useGameLoop() {
  const speed = useTimeStore((s) => s.speed)

  useEffect(() => {
    if (speed === 0) return
    const ms = SPEED_MS[speed]
    const id = setInterval(() => {
      useTimeStore.getState().doTick()
      processGameTick()
    }, ms)
    return () => clearInterval(id)
  }, [speed])
}