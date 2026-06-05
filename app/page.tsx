'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const REPS = ['Shiloh', 'Stephanie', 'Brooke', 'Annelise']

export default function Home() {
  const router = useRouter()
  const [repName, setRepName] = useState('')
  const [transcript, setTranscript] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!repName || !transcript.trim()) {
      setError('Please select a rep and paste a transcript.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rep_name: repName, transcript }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Grading failed')
      router.push(`/scorecard/${data.id}`)
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-forest)' }}>
          Grade a Call
        </h2>
        <p style={{ color: 'var(--color-bark)' }}>Select a rep, paste the transcript, and get instant coaching feedback.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-8" style={{ border: '1px solid rgba(0,0,0,0.06)' }}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-forest)' }}>
              Rep Name
            </label>
            <select
              value={repName}
              onChange={(e) => setRepName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2"
              style={{ borderColor: 'rgba(0,0,0,0.12)', focusRingColor: 'var(--color-amber)' } as any}
              required
            >
              <option value="">Select a rep...</option>
              {REPS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--color-forest)' }}>
              Call Transcript
            </label>
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={12}
              placeholder="Paste your call transcript here..."
              className="w-full px-4 py-3 rounded-xl border text-sm resize-none focus:outline-none focus:ring-2 leading-relaxed"
              style={{ borderColor: 'rgba(0,0,0,0.12)' } as any}
              required
            />
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: 'rgba(185,74,44,0.1)', color: 'var(--color-alert)' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: loading ? 'var(--color-bark)' : 'var(--color-forest)' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing your call...
              </span>
            ) : (
              'Grade This Call →'
            )}
          </button>
        </form>
      </div>

      <div className="mt-8 flex justify-center gap-6 text-sm">
        {REPS.map((rep) => (
          <Link
            key={rep}
            href={`/rep/${rep.toLowerCase()}`}
            className="font-medium hover:underline"
            style={{ color: 'var(--color-moss)' }}
          >
            {rep}&apos;s Dashboard
          </Link>
        ))}
      </div>
    </div>
  )
}
