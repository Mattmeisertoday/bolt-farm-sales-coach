import Link from 'next/link'
import { ScoredCall } from '@/lib/db'

function callTypeBadge(type: string) {
  const map: Record<string, { label: string; color: string }> = {
    setter_handoff_direct_inbound: { label: 'Setter / Inbound', color: 'var(--color-moss)' },
    concierge: { label: 'Concierge', color: 'var(--color-amber)' },
    live_transfer_outbound: { label: 'Live Transfer', color: 'var(--color-bark)' },
  }
  const entry = map[type] || { label: type, color: 'gray' }
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
      style={{ backgroundColor: entry.color }}
    >
      {entry.label}
    </span>
  )
}

export default function CallHistoryTable({ calls }: { calls: ScoredCall[] }) {
  if (!calls.length) return null

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-black/10">
            <th className="text-left py-2 px-3 font-semibold" style={{ color: 'var(--color-bark)' }}>Date</th>
            <th className="text-left py-2 px-3 font-semibold" style={{ color: 'var(--color-bark)' }}>Rep</th>
            <th className="text-left py-2 px-3 font-semibold" style={{ color: 'var(--color-bark)' }}>Type</th>
            <th className="text-left py-2 px-3 font-semibold" style={{ color: 'var(--color-bark)' }}>Score</th>
            <th className="py-2 px-3"></th>
          </tr>
        </thead>
        <tbody>
          {calls.map((call) => {
            const pct = Math.round((call.overall_score / call.max_score) * 100)
            const color = pct >= 75 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-amber)' : 'var(--color-alert)'
            return (
              <tr key={call.id} className="border-b border-black/5 hover:bg-black/3 transition-colors">
                <td className="py-3 px-3 text-gray-600">
                  {new Date(call.call_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
                <td className="py-3 px-3 font-medium">{call.rep_name}</td>
                <td className="py-3 px-3">{callTypeBadge(call.call_type)}</td>
                <td className="py-3 px-3">
                  <span className="font-bold" style={{ color }}>
                    {call.overall_score}/{call.max_score}
                  </span>
                  <span className="text-xs text-gray-400 ml-1">({pct}%)</span>
                </td>
                <td className="py-3 px-3">
                  <Link
                    href={`/scorecard/${call.id}`}
                    className="text-xs font-medium hover:underline"
                    style={{ color: 'var(--color-amber)' }}
                  >
                    View →
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
