import { sql } from '@vercel/postgres'

export interface ScoredCall {
  id: number
  rep_name: string
  call_type: string
  call_date: string
  transcript: string
  overall_score: number
  max_score: number
  scorecard_json: any
  summary_strengths: string[]
  summary_opportunities: string[]
  rubric_version: string
  created_at: string
}

export async function getCallById(id: number): Promise<ScoredCall | null> {
  const result = await sql`SELECT * FROM scored_calls WHERE id = ${id}`
  return result.rows[0] as ScoredCall || null
}

export async function getCallsByRep(repName: string): Promise<ScoredCall[]> {
  const result = await sql`
    SELECT * FROM scored_calls 
    WHERE LOWER(rep_name) = LOWER(${repName})
    ORDER BY call_date DESC, created_at DESC
  `
  return result.rows as ScoredCall[]
}

export async function getAllCalls(): Promise<ScoredCall[]> {
  const result = await sql`
    SELECT * FROM scored_calls 
    ORDER BY call_date DESC, created_at DESC
  `
  return result.rows as ScoredCall[]
}

export async function getRecentCalls(limit = 10): Promise<ScoredCall[]> {
  const result = await sql`
    SELECT * FROM scored_calls 
    ORDER BY created_at DESC 
    LIMIT ${limit}
  `
  return result.rows as ScoredCall[]
}
