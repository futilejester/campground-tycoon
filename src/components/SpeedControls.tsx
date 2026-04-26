import type { Speed } from '../types'
import { useTimeStore } from '../stores/timeStore'

const OPTIONS: { value: Speed; label: string }[] = [
  { value: 0, label: '⏸' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 5, label: '5×' },
]

export function SpeedControls() {
  const { speed, setSpeed } = useTimeStore()

  return (
    <div className="flex items-center gap-1 bg-slate-800 rounded p-1">
      {OPTIONS.map((opt) => {
        const active = speed === opt.value
        return (
          <button
            key={opt.value}
            onClick={() => setSpeed(opt.value)}
            className={[
              'px-3 py-1 rounded text-sm font-mono transition-colors min-w-[2.5rem]',
              active
                ? 'bg-sky-600 text-white'
                : 'text-slate-300 hover:bg-slate-700',
            ].join(' ')}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
