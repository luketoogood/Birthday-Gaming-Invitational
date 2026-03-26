import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

const VALID_GAMES = ['beyblade', 'wii-tennis', 'overcooked'];

// GET /api/round-robin?game=beyblade
export async function GET(req: NextRequest) {
  const game = req.nextUrl.searchParams.get('game');
  if (!game || !VALID_GAMES.includes(game)) {
    return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
  }
  const sql = getDb();

  const teams = await sql`SELECT id, name FROM teams ORDER BY id`;
  const results = await sql`
    SELECT r.home_team_id, r.away_team_id, r.home_score, r.away_score
    FROM round_robin_results r
    WHERE r.game = ${game}
  `;

  // Build standings
  const standings = teams.map(team => {
    let played = 0, wins = 0, draws = 0, losses = 0;
    for (const r of results) {
      if (r.home_team_id === team.id) {
        played++;
        if (r.home_score > r.away_score) wins++;
        else if (r.home_score === r.away_score) draws++;
        else losses++;
      } else if (r.away_team_id === team.id) {
        played++;
        if (r.away_score > r.home_score) wins++;
        else if (r.away_score === r.home_score) draws++;
        else losses++;
      }
    }
    const points = wins * 3 + draws;
    return { ...team, played, wins, draws, losses, points };
  });

  standings.sort((a, b) => b.points - a.points || b.wins - a.wins);

  return NextResponse.json({ teams, results, standings });
}

// POST /api/round-robin
export async function POST(req: NextRequest) {
  const sql = getDb();
  const body = await req.json();
  const { game, homeTeamId, awayTeamId, homeScore, awayScore, homeCode, awayCode } = body as {
    game: string;
    homeTeamId: number;
    awayTeamId: number;
    homeScore: number;
    awayScore: number;
    homeCode: string;
    awayCode: string;
  };

  if (!VALID_GAMES.includes(game)) {
    return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
  }

  // Validate both team codes
  const teams = await sql`
    SELECT id, code FROM teams WHERE id IN (${homeTeamId}, ${awayTeamId})
  `;
  const homeTeam = teams.find(t => t.id === homeTeamId);
  const awayTeam = teams.find(t => t.id === awayTeamId);

  if (!homeTeam || !awayTeam) {
    return NextResponse.json({ error: 'Team not found' }, { status: 404 });
  }
  if (!homeTeam.code || !awayTeam.code) {
    return NextResponse.json({ error: 'Codes not set up yet' }, { status: 400 });
  }
  if (homeTeam.code !== homeCode) {
    return NextResponse.json({ error: 'Invalid code for home team' }, { status: 401 });
  }
  if (awayTeam.code !== awayCode) {
    return NextResponse.json({ error: 'Invalid code for away team' }, { status: 401 });
  }

  await sql`
    INSERT INTO round_robin_results (game, home_team_id, away_team_id, home_score, away_score)
    VALUES (${game}, ${homeTeamId}, ${awayTeamId}, ${homeScore}, ${awayScore})
    ON CONFLICT (game, home_team_id, away_team_id)
    DO UPDATE SET home_score = ${homeScore}, away_score = ${awayScore}, played_at = NOW()
  `;

  return NextResponse.json({ ok: true });
}
