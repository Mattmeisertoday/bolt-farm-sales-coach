'use client'

interface ScoreRingProps {
  score: number
  max: number
  size?: number
}

export default function ScoreRing({ score, max, size = 120 }: ScoreRingProps) {
  const pct = score / max
  const color = pct >= 0.75 ? 'var(--color-success)' : pct >= 0.5 ? 'var(--color-amber)' : 'var(--color-alert)'
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - pct)

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-xl font-bold" style={{ color, fontFamily: 'var(--font-display)' }}>
          {score}
        </div>
        <div className="text-xs text-gray-500">/ {max}</div>
      </div>
    </div>
  )
}
