import { IsometricGrid } from './components/IsometricGrid'
import { useWorldStore } from './stores/worldStore'

function App() {
  const regenerate = useWorldStore((s) => s.regenerate)

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="border-b border-slate-800 px-8 py-4">
        <h1 className="text-2xl font-bold">🏕️ Campground Tycoon</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Week 9 · Milestone 1 · The world
        </p>
      </header>

      <div className="px-8 py-4">
        <button
          onClick={regenerate}
          className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-sm"
        >
          Regenerate terrain
        </button>
      </div>

      <div className="flex justify-center px-8 pb-16 overflow-auto">
        <IsometricGrid />
      </div>
    </div>
  )
}

export default App