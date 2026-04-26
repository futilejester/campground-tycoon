import { useTouristStore } from '../stores/touristStore'
import { useEconomyStore } from '../stores/economyStore'
import { PLOT_DEFS } from '../lib/placements'
import type { ChatterEntry } from '../types'

const PERSONALITY_EMOJI: Record<string, string> = {
  chill: '😌', fussy: '🧐', adventurous: '🤠', family: '👨‍👩‍👧', budget: '🤑',
}

function SatisfactionBar({ value }: { value: number }) {
  const pct = Math.round(value)
  const color = pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
      <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  )
}

function FeedEntryRow({ entry }: { entry: ChatterEntry }) {
  const color = {
    arrival: 'text-emerald-300',
    departure: 'text-slate-400',
    rejection: 'text-slate-500',
    review: 'text-amber-300',
    chatter: 'text-sky-300',
    system: 'text-slate-500 italic',
  }[entry.kind]
  const hh = entry.hour.toString().padStart(2, '0')
  return (
    <div className={`text-xs ${color}`}>
      <span className="text-slate-600 font-mono mr-1.5">D{entry.day} {hh}:00</span>
      {entry.text}
    </div>
  )
}

export function GuestsPanel() {
  const tourists = useTouristStore((s) => s.tourists)
  const feed = useTouristStore((s) => s.feed)
  const reviews = useTouristStore((s) => s.reviews)
  const reputation = useEconomyStore((s) => s.reputation)

  const staying = tourists.filter((t) => t.status === 'staying')

  return (
    <aside className="w-80 border-l border-slate-800 bg-slate-950 flex flex-col min-h-0">
      <section className="p-4 border-b border-slate-800">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xs uppercase tracking-wider text-slate-500">Reputation</h2>
          <span className="text-xs text-slate-500">{reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
        </div>
        <div className="text-2xl text-amber-400 mt-1">
          {'★'.repeat(Math.round(reputation))}
          <span className="text-slate-700">{'★'.repeat(5 - Math.round(reputation))}</span>
          <span className="text-sm text-slate-400 ml-2 font-mono">{reputation.toFixed(1)}</span>
        </div>
      </section>

      <section className="p-4 border-b border-slate-800 min-h-0">
        <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-2">
          Guests · {staying.length}
        </h2>
        <div className="flex flex-col gap-3 max-h-64 overflow-y-auto">
          {staying.length === 0 && (
            <p className="text-xs text-slate-500 italic">Nobody here yet. Build plots and hit play.</p>
          )}
          {staying.map((t) => {
            const plotEmoji = t.assignedPlotType ? PLOT_DEFS[t.assignedPlotType].emoji : '?'
            return (
              <div key={t.id} className="text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{PERSONALITY_EMOJI[t.personality]}</span>
                  <span className="font-medium">{t.name}</span>
                  <span className="text-xs text-slate-500">{t.personality}</span>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <span>{plotEmoji} {t.assignedPlotType}</span>
                  <span>·</span>
                  <span>Day {t.daysStayed + 1} of {t.plannedStayDays}</span>
                </div>
                <div className="mt-1">
                  <SatisfactionBar value={t.satisfaction} />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="p-4 flex-1 min-h-0 flex flex-col">
        <h2 className="text-xs uppercase tracking-wider text-slate-500 mb-2">Activity</h2>
        <div className="flex flex-col gap-1.5 overflow-y-auto flex-1">
          {feed.length === 0 && (
            <p className="text-xs text-slate-500 italic">No activity yet.</p>
          )}
          {feed.map((entry) => (
            <FeedEntryRow key={entry.id} entry={entry} />
          ))}
        </div>
      </section>
    </aside>
  )
}