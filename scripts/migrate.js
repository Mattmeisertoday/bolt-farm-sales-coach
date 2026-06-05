const { sql } = require('@vercel/postgres')
require('dotenv').config({ path: '.env.local' })

async function migrate() {
  console.log('Running migration...')
  await sql`
    CREATE TABLE IF NOT EXISTS scored_calls (
      id SERIAL PRIMARY KEY,
      rep_name VARCHAR(50) NOT NULL,
      call_type VARCHAR(50) NOT NULL,
      call_date DATE NOT NULL,
      transcript TEXT NOT NULL,
      overall_score INTEGER NOT NULL,
      max_score INTEGER NOT NULL,
      scorecard_json JSONB NOT NULL,
      summary_strengths TEXT[],
      summary_opportunities TEXT[],
      rubric_version VARCHAR(10),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `
  console.log('Migration complete.')
  process.exit(0)
}

migrate().catch(err => {
  console.error(err)
  process.exit(1)
})
