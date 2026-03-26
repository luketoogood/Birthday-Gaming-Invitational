import { neon } from '@neondatabase/serverless';

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(process.env.DATABASE_URL);
}

export async function initDb() {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS teams (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      member1 TEXT NOT NULL,
      member2 TEXT NOT NULL,
      code CHAR(4)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS round_robin_results (
      id SERIAL PRIMARY KEY,
      game TEXT NOT NULL,
      home_team_id INTEGER REFERENCES teams(id),
      away_team_id INTEGER REFERENCES teams(id),
      home_score INTEGER NOT NULL,
      away_score INTEGER NOT NULL,
      played_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(game, home_team_id, away_team_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS guitar_hero_scores (
      id SERIAL PRIMARY KEY,
      player_name TEXT NOT NULL,
      team_id INTEGER REFERENCES teams(id),
      round1 INTEGER,
      round2 INTEGER,
      round3 INTEGER,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(player_name)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS pummel_party_results (
      id SERIAL PRIMARY KEY,
      round_number INTEGER NOT NULL,
      team_id INTEGER REFERENCES teams(id),
      place INTEGER NOT NULL,
      UNIQUE(round_number, team_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS jackbox_results (
      id SERIAL PRIMARY KEY,
      round_number INTEGER NOT NULL,
      team_id INTEGER REFERENCES teams(id),
      place INTEGER NOT NULL,
      UNIQUE(round_number, team_id)
    )
  `;

  // Seed default teams if not present
  const existing = await sql`SELECT COUNT(*) as count FROM teams`;
  if (Number(existing[0].count) === 0) {
    await sql`
      INSERT INTO teams (name, member1, member2) VALUES
        ('Joe & Matt', 'Joe', 'Matt'),
        ('Luke & Santana', 'Luke', 'Santana'),
        ('Jack & Louis', 'Jack', 'Louis'),
        ('Mia & Lewis', 'Mia', 'Lewis'),
        ('Mollie & Josh', 'Mollie', 'Josh'),
        ('Vicky & Joe', 'Vicky', 'Joe A')
    `;
  }
}
