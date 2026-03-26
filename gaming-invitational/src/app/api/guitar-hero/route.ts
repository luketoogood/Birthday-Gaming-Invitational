import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// GET /api/guitar-hero
export async function GET() {
  const sql = getDb();
  const teams = await sql`SELECT id, name, member1, member2 FROM teams ORDER BY id`;
  const scores = await sql`
    SELECT g.*, t.name as team_name
    FROM guitar_hero_scores g
    JOIN teams t ON t.id = g.team_id
    ORDER BY g.player_name
  `;

  // Compute ranks by total score
  type ScoreRow = { player_name: string; team_id: number; team_name: string; round1: number | null; round2: number | null; round3: number | null };
  const withTotals = (scores as ScoreRow[]).map(s => ({
    ...s,
    best: s.round1 !== null || s.round2 !== null || s.round3 !== null
      ? Math.max(s.round1 ?? 0, s.round2 ?? 0, s.round3 ?? 0)
      : null,
    total: (s.round1 ?? 0) + (s.round2 ?? 0) + (s.round3 ?? 0),
    hasScores: s.round1 !== null || s.round2 !== null || s.round3 !== null,
  }));

  const ranked = [...withTotals]
    .filter(s => s.hasScores)
    .sort((a, b) => b.total - a.total);

  const withRanks = withTotals.map(s => {
    const idx = ranked.findIndex(r => r.player_name === s.player_name);
    const rank = idx === -1 ? null : idx + 1;
    const leaguePoints = rank !== null ? Math.max(1, 11 - rank) : null;
    return { ...s, rank, leaguePoints };
  });

  // Team Guitar Hero points
  const teamPoints = teams.map(team => {
    const players = withRanks.filter(s => s.team_id === team.id);
    const bothRanked = players.every(p => p.rank !== null) && players.length >= 2;
    const pts = bothRanked ? players.reduce((sum, p) => sum + (p.leaguePoints ?? 0), 0) : null;
    return { ...team, players, teamPoints: pts };
  });

  return NextResponse.json({ players: withRanks, teamPoints });
}

// POST /api/guitar-hero — submit one round score for a player
export async function POST(req: NextRequest) {
  const sql = getDb();
  const body = await req.json();
  const { playerName, teamId, round, score, teamCode } = body as {
    playerName: string;
    teamId: number;
    round: 1 | 2 | 3;
    score: number;
    teamCode: string;
  };

  if (![1, 2, 3].includes(round)) return NextResponse.json({ error: 'Invalid round' }, { status: 400 });

  const team = await sql`SELECT id, code FROM teams WHERE id = ${teamId}`;
  if (!team.length) return NextResponse.json({ error: 'Team not found' }, { status: 404 });
  if (!team[0].code) return NextResponse.json({ error: 'Codes not set up yet' }, { status: 400 });
  if (team[0].code !== teamCode) return NextResponse.json({ error: 'Invalid team code' }, { status: 401 });

  if (round === 1) {
    await sql`
      INSERT INTO guitar_hero_scores (player_name, team_id, round1, updated_at)
      VALUES (${playerName}, ${teamId}, ${score}, NOW())
      ON CONFLICT (player_name) DO UPDATE SET round1 = ${score}, updated_at = NOW()
    `;
  } else if (round === 2) {
    await sql`
      INSERT INTO guitar_hero_scores (player_name, team_id, round2, updated_at)
      VALUES (${playerName}, ${teamId}, ${score}, NOW())
      ON CONFLICT (player_name) DO UPDATE SET round2 = ${score}, updated_at = NOW()
    `;
  } else {
    await sql`
      INSERT INTO guitar_hero_scores (player_name, team_id, round3, updated_at)
      VALUES (${playerName}, ${teamId}, ${score}, NOW())
      ON CONFLICT (player_name) DO UPDATE SET round3 = ${score}, updated_at = NOW()
    `;
  }

  return NextResponse.json({ ok: true });
}
