import { useEffect } from 'react'
import { IsometricGrid } from './components/IsometricGrid'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { GuestsPanel } from './components/GuestsPanel'
import { useGameLoop } from './hooks/useGameLoop'
import { useAutosave } from './hooks/useAutosave'
import { useLoadGame } from './hooks/useLoadGame'
import { warmupOllama } from './lib/ollama'

function App() {
  const { loaded } = useLoadGame()
  useGameLoop()
  useAutosave(loaded)

  useEffect(() => { warmupOllama() }, [])

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300">
        <div className="text-sm animate-pulse">Loading campground…</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 overflow-auto flex items-start justify-center p-8">
          <IsometricGrid />
        </main>
        <GuestsPanel />
      </div>
    </div>
  )
}

export default App