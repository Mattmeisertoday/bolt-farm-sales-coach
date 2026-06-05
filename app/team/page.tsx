export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { getAllCalls, getRecentCalls } from '@/lib/db'
import CallHistoryTable from '@/components/CallHistoryTable'
import TrendChart from '@/components/TrendChart'
import RepComparisonChart from '@/components/RepComparisonChart'

const REPS = ['Shiloh', 'Stephanie', 'Brooke', 'Annelise']

export default async function TeamDashboard() {
  const [allCalls, recentCalls] = await Promise.all([getAllCalls(), getRecentCalls(10)])

  if (!allCalls.length) {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          Team Dashboard
        </h2>
        <p className="mb-6" style={{ color: 'var(--color-bark)' }}>No calls graded yet.</p>
        <Link href="/" className="inline-block px-6 py-3 rounded-xl text-white font-semibold" style={{ backgroundColor: 'var(--color-forest)' }}>
          Grade the First Call →
        </Link>
      </div>
    )
  }

  const teamAvg = Math.round(allCalls.reduce((sum, c) => sum + (c.overall_score / c.max_score) * 100, 0) / allCalls.length)
  const dates = allCalls.map((c) => new Date(c.call_date))
  const minDate = new Date(Math.min(...dates.map((d) => d.getTime())))
  const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())))
  const dateRange = `${minDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${maxDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

  // Rep comparison
  const repData = REPS.map((rep) => {
    const repCalls = allCalls.filter((c) => c.rep_name.toLowerCase() === rep.toLowerCase())
    if (!repCalls.length) return { name: rep, avg: 0 }
    const avg = repCalls.reduce((sum, c) => sum + (c.overall_score / c.max_score) * 100, 0) / repCalls.length
    return { name: rep, avg: Math.round(avg * 10) / 10 }
  }).filter((r) => r.avg > 0)

  // Weekly trend
  const weekMap: Record<string, { total: number; count: number }> = {}
  for (const call of allCalls) {
    const d = new Date(call.call_date)
    const weekStart = new Date(d)
    weekStart.setDate(d.getDate() - d.getDay())
    const key = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (!weekMap[key]) weekMap[key] = { total: 0, count: 0 }
    weekMap[key].total += (call.overall_score / call.max_score) * 100
    weekMap[key].count += 1
  }
  const weeklyTrend = Object.entries(weekMap)
    .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
    .map(([date, data]) => ({ date, pct: Math.round(data.total / data.count) }))

  // Category heatmap by rep
  const catByRep: Record<string, Record<string, { total: number; count: number; name: string }>> = {}
  for (const call of allCalls) {
    const repKey = call.rep_name
    if (!catByRep[repKey]) catByRep[repKey] = {}
    const cats = call.scorecard_json?.categories || []
    for (const cat of cats) {
      if (cat.score !== null && !cat.not_applicable) {
        if (!catByRep[repKey][cat.key]) catByRep[repKey][cat.key] = { total: 0, count: 0, name: cat.name }
        catByRep[repKey][cat.key].total += cat.score
        catByRep[repKey][cat.key].count += 1
      }
    }
  }
  // Collect all category keys
  const allCatKeys = Array.from(new Set(allCalls.flatMap((c) => (c.scorecard_json?.categories || []).map((cat: any) => cat.key))))

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <h2 className="text-3xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          Team Dashboard
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--color-bark)' }}>{dateRange}</p>
        <div className="flex gap-8">
          <div>
            <div className="text-3xl font-bold" style={{ color: 'var(--color-forest)', fontFamily: 'var(--font-display)' }}>{allCalls.length}</div>
            <div className="text-xs" style={{ color: 'var(--color-bark)' }}>Calls Graded</div>
          </div>
          <div>
            <div className="text-3xl font-bold" style={{
              color: teamAvg >= 75 ? 'var(--color-success)' : teamAvg >= 50 ? 'var(--color-amber)' : 'var(--color-alert)',
              fontFamily: 'var(--font-display)'
            }}>{teamAvg}%</div>
            <div className="text-xs" style={{ color: 'var(--color-bark)' }}>Team Avg Score</div>
          </div>
        </div>
      </div>

      {/* Rep comparison */}
      {repData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
          <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
            Rep Performance
          </h3>
          <RepComparisonChart data={repData} />
          <div className="mt-4 flex gap-4 flex-wrap">
            {REPS.map((rep) => (
              <Link key={rep} href={`/rep/${rep.toLowerCase()}`} className="text-sm font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>
                {rep} →
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Weekly trend */}
      {weeklyTrend.length > 1 && (
        <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
          <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
            Weekly Trend
          </h3>
          <TrendChart data={weeklyTrend} />
        </div>
      )}

      {/* Category heatmap */}
      {allCatKeys.length > 0 && Object.keys(catByRep).length > 0 && (
        <div className="bg-white rounded-2xl shadow-md p-8 overflow-x-auto" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
          <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
            Category Breakdown by Rep
          </h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/10">
                <th className="text-left py-2 pr-4 font-semibold" style={{ color: 'var(--color-bark)' }}>Category</th>
                {REPS.map((rep) => (
                  <th key={rep} className="py-2 px-3 text-center font-semibold" style={{ color: 'var(--color-bark)' }}>{rep}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allCatKeys.map((key) => {
                const catName = allCalls.flatMap((c) => c.scorecard_json?.categories || []).find((c: any) => c.key === key)?.name || key
                return (
                  <tr key={key} className="border-b border-black/5">
                    <td className="py-2 pr-4 font-medium">{catName}</td>
                    {REPS.map((rep) => {
                      const data = catByRep[rep]?.[key]
                      if (!data) return <td key={rep} className="py-2 px-3 text-center text-gray-300 text-xs">—</td>
                      const avg = data.total / data.count
                      const pct = avg * 10
                      const color = pct >= 75 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-amber)' : 'var(--color-alert)'
                      return (
                        <td key={rep} className="py-2 px-3 text-center font-bold text-sm" style={{ color }}>
                          {avg.toFixed(1)}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Recent calls */}
      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          Recent Calls
        </h3>
        <CallHistoryTable calls={recentCalls} />
      </div>

      <div className="text-sm">
        <Link href="/" className="font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>← Grade a Call</Link>
      </div>
    </div>
  )
}
