export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCallById } from '@/lib/db'
import ScoreRing from '@/components/ScoreRing'
import CategoryRow from '@/components/CategoryRow'

function callTypeLabel(t: string) {
  const map: Record<string, string> = {
    setter_handoff_direct_inbound: 'Setter / Inbound',
    concierge: 'Concierge',
    live_transfer_outbound: 'Live Transfer',
  }
  return map[t] || t
}

export default async function ScorecardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const call = await getCallById(Number(id))
  if (!call) notFound()

  const sc = call.scorecard_json
  const pct = Math.round((call.overall_score / call.max_score) * 100)
  const scoreColor = pct >= 75 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-amber)' : 'var(--color-alert)'

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>
        ← Submit Another Call
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
              {call.rep_name}
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs px-3 py-1 rounded-full text-white font-medium" style={{ backgroundColor: 'var(--color-moss)' }}>
                {callTypeLabel(call.call_type)}
              </span>
              <span className="text-sm" style={{ color: 'var(--color-bark)' }}>
                {new Date(call.call_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="text-sm font-bold" style={{ color: scoreColor }}>
                {call.overall_score} / {call.max_score}
              </span>
            </div>
          </div>
          <ScoreRing score={call.overall_score} max={call.max_score} size={110} />
        </div>
      </div>

      {/* Cross-check flags */}
      {sc.cross_check_flags?.length > 0 && (
        <div className="rounded-xl px-5 py-4" style={{ backgroundColor: 'rgba(185,74,44,0.1)', border: '1px solid rgba(185,74,44,0.2)' }}>
          <p className="text-sm font-semibold mb-2" style={{ color: 'var(--color-alert)' }}>Verification Flags</p>
          {sc.cross_check_flags.map((f: string, i: number) => (
            <p key={i} className="text-sm" style={{ color: 'var(--color-alert)' }}>{f}</p>
          ))}
        </div>
      )}

      {/* Outcome notes */}
      {sc.outcome_notes && (
        <div className="rounded-xl px-5 py-4 bg-white shadow-sm" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
          <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-forest)' }}>Outcome Assessment</p>
          <p className="text-sm italic leading-relaxed" style={{ color: 'var(--color-bark)' }}>{sc.outcome_notes}</p>
        </div>
      )}

      {/* Strengths & Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(58,125,68,0.08)', border: '1px solid rgba(58,125,68,0.15)' }}>
          <h3 className="font-semibold mb-4 text-sm" style={{ color: 'var(--color-success)' }}>Top Strengths</h3>
          <div className="space-y-3">
            {sc.strengths?.map((s: any, i: number) => (
              <div key={i}>
                <p className="text-sm font-medium">{s.category} <span className="font-bold">({s.score}/10)</span></p>
                <p className="text-sm mt-0.5" style={{ color: 'var(--color-bark)' }}>{s.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Opportunities */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(200,134,26,0.08)', border: '1px solid rgba(200,134,26,0.2)' }}>
          <h3 className="font-semibold mb-4 text-sm" style={{ color: 'var(--color-amber)' }}>Coaching Opportunities</h3>
          <div className="space-y-3">
            {sc.opportunities?.map((o: any, i: number) => (
              <div key={i}>
                <p className="text-sm font-medium">{o.category} <span className="font-bold">({o.score}/10)</span></p>
                <p className="text-sm mt-0.5 italic" style={{ color: 'var(--color-bark)' }}>{o.coaching_point}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <h3 className="font-bold text-lg mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          Category Breakdown
        </h3>
        {sc.categories?.map((cat: any) => (
          <CategoryRow key={cat.key} cat={cat} />
        ))}
      </div>

      {/* Nav */}
      <div className="flex gap-4 text-sm">
        <Link href={`/rep/${call.rep_name.toLowerCase()}`} className="font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>
          {call.rep_name}&apos;s Dashboard →
        </Link>
        <Link href="/team" className="font-medium hover:underline" style={{ color: 'var(--color-moss)' }}>
          Team Dashboard →
        </Link>
      </div>
    </div>
  )
}
