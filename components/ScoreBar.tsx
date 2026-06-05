'use client'

interface ScoreBarProps {
  score: number
  max?: number
  showLabel?: boolean
}

export default function ScoreBar({ score, max = 10, showLabel = true }: ScoreBarProps) {
  const pct = Math.round((score / max) * 100)
  const color = pct >= 75 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-amber)' : 'var(--color-alert)'
  
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full bg-black/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-semibold w-8 text-right" style={{ color }}>
          {score}
        </span>
      )}
    </div>
  )
}
