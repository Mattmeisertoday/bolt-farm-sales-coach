import ScoreBar from './ScoreBar'

interface Category {
  key: string
  name: string
  phase: string
  score: number | null
  not_applicable: boolean
  rationale: string
  verification_check_fired: boolean
  verification_cap_applied: boolean
}

export default function CategoryRow({ cat }: { cat: Category }) {
  const isNA = cat.not_applicable || cat.score === null

  return (
    <div className="py-4 border-b border-black/8 last:border-0">
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm">{cat.name}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: 'var(--color-moss)' }}
            >
              {cat.phase}
            </span>
            {cat.verification_cap_applied && (
              <span
                className="text-xs px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: 'var(--color-alert)' }}
              >
                cap applied
              </span>
            )}
          </div>
          {!isNA && <ScoreBar score={cat.score!} max={10} />}
          {isNA && <span className="text-xs text-gray-400 italic">N/A</span>}
          <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--color-bark)' }}>
            {cat.rationale}
          </p>
        </div>
        {!isNA && (
          <div className="text-2xl font-bold shrink-0" style={{ color: 'var(--color-amber)', fontFamily: 'var(--font-display)' }}>
            {cat.score}
            <span className="text-sm font-normal text-gray-400">/10</span>
          </div>
        )}
      </div>
    </div>
  )
}
