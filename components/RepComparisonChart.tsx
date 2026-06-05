'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'

interface RepData {
  name: string
  avg: number
}

const COLORS = ['#C8861A', '#4A6741', '#1C2E1E', '#6B4F3A']

export default function RepComparisonChart({ data }: { data: RepData[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B4F3A' }} />
        <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: '#6B4F3A' }} />
        <Tooltip formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Avg Score']} />
        <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
