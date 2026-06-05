export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCallsByRep } from '@/lib/db'
import CallHistoryTable from '@/components/CallHistoryTable'
import TrendChart from '@/components/TrendChart'

const VALID_REPS = ['shiloh', 'stephanie', 'brooke', 'annelise']

export default async function RepDashboard({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const nameLower = name.toLowerCase()
  if (!VALID_REPS.includes(nameLower)) notFound()

  const displayName = nameLower.charAt(0).toUpperCase() + nameLower.slice(1)
  const calls = await getCallsByRep(nameLower)

  if (!calls.length) {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          {displayName}&apos;s Dashboard
        </h2>
        <p className="mb-6" style={{ color: 'var(--color-bark)' }}>No calls graded yet.</p>
        <Link href="/" className="inline-block px-6 py-3 rounded-xl text-white font-semibold" style={{ backgroundColor: 'var(--color-forest)' }}>
          Grade Your First Call →
        </Link>
      </div>
    )
  }

  const avgPct = Math.round(calls.reduce((sum, c) => sum + (c.overall_score / c.max_score) * 100, 0) / calls.length)
  const scoreColor = avgPct >= 75 ? 'var(--color-success)' : avgPct >= 50 ? 'var(--color-amber)' : 'var(--color-alert)'

  // Trend data
  const trendData = [...calls].reverse().map((c) => ({
    date: new Date(c.call_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    pct: Math.round((c.overall_score / c.max_score) * 100),
  }))

  // Category averages
  const catScores: Record<string, { total: number; count: number; name: string }> = {}
  for (const call of calls) {
    const cats = call.scorecard_json?.categories || []
    for (const cat of cats) {
      if (cat.score !== null && cat.score !== undefined && !cat.not_applicable) {
        if (!catScores[cat.key]) catScores[cat.key] = { total: 0, count: 0, name: cat.name }
        catScores[cat.key].total += cat.score
        catScores[cat.key].count += 1
      }
    }
  }

  // Call type breakdown
  const typeCounts: Record<string, number> = {}
  for (const c of calls) {
    typeCounts[c.call_type] = (typeCounts[c.call_type] || 0) + 1
  }
  const typeLabels: Record<string, string> = {
    setter_handoff_direct_inbound: 'Setter/Inbound',
    concierge: 'Concierge',
    live_transfer_outbound: 'Live Transfer',
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
              {displayName}
            </h2>
            <p className="text-sm mb-4" style={{ color: 'var(--color-bark)' }}>Personal coaching dashboard</p>
            <div className="flex gap-6">
              <div>
                <div className="text-2xl font-bold" style={{ color: 'var(--color-forest)', fontFamily: 'var(--font-display)' }}>{calls.length}</div>
                <div className="text-xs" style={{ color: 'var(--color-bark)' }}>Calls Graded</div>
              </div>
              <div>
                <div className="text-2xl font-bold" style={{ color: scoreColor, fontFamily: 'var(--font-display)' }}>{avgPct}%</div>
                <div className="text-xs" style={{ color: 'var(--color-bark)' }}>Avg Score</div>
              </div>
            </div>
          </div>
          <div className="text-right text-sm space-y-1" style={{ color: 'var(--color-bark)' }}>
            {Object.entries(typeCounts).map(([type, count]) => (
              <div key={type}><span className="font-semibold">{count}</span> {typeLabels[type] || type}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Trend chart */}
      {trendData.length > 1 && (
        <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
          <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
            Score Trend
          </h3>
          <TrendChart data={trendData} />
        </div>
      )}

      {/* Category averages */}
      {Object.keys(catScores).length > 0 && (
        <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
          <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
            Category Averages
          </h3>
          <div className="space-y-4">
            {Object.entries(catScores)
              .sort((a, b) => (b[1].total / b[1].count) - (a[1].total / a[1].count))
              .map(([key, data]) => {
                const avg = data.total / data.count
                const pct = avg * 10
                const color = pct >= 75 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-amber)' : 'var(--color-alert)'
                return (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{data.name}</span>
                      <span className="font-bold" style={{ color }}>{avg.toFixed(1)}/10</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/8 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}

      {/* Call history */}
      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          Call History
        </h3>
        <CallHistoryTable calls={calls} />
      </div>

      <div className="flex gap-4 text-sm">
        <Link href="/" className="font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>← Grade a Call</Link>
        <Link href="/team" className="font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>Team Dashboard →</Link>
      </div>
    </div>
  )
}
