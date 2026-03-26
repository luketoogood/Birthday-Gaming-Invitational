import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { placementPoints, jackboxPoints } from '@/lib/scoring';

const VALID_GAMES = ['pummel-party', 'jackbox'];

type PlacementRow = { round_number: number; team_id: number; place: number; team_name: string };

// GET /api/placement?game=pummel-party
export async function GET(req: NextRequest) {
  const game = req.nextUrl.searchParams.get('game');
  if (!game || !VALID_GAMES.includes(game)) {
    return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
  }
  const sql = getDb();

  const teams = await sql`SELECT id, name FROM teams ORDER BY id`;

  let results: PlacementRow[] = [];
  if (game === 'pummel-party') {
    results = (await sql`
      SELECT r.round_number, r.team_id, r.place, t.name as team_name
      FROM pummel_party_results r
      JOIN teams t ON t.id = r.team_id
      ORDER BY r.round_number, r.place
    `) as PlacementRow[];
  } else {
    results = (await sql`
      SELECT r.round_number, r.team_id, r.place, t.name as team_name
      FROM jackbox_results r
      JOIN teams t ON t.id = r.team_id
      ORDER BY r.round_number, r.place
    `) as PlacementRow[];
  }

  const rounds = [...new Set(results.map(r => r.round_number))].sort((a, b) => a - b);

  const pointsFn = game === 'jackbox' ? jackboxPoints : placementPoints;

  const standings = teams.map(team => {
    const teamResults = results.filter(r => r.team_id === team.id);
    const totalPoints = teamResults.reduce((sum, r) => sum + pointsFn(r.place), 0);
    const roundData = rounds.map(rnd => {
      const res = teamResults.find(r => r.round_number === rnd);
      return { round: rnd, place: res?.place ?? null, points: res ? pointsFn(res.place) : null };
    });
    return { ...team, totalPoints, rounds: roundData };
  });

  standings.sort((a, b) => b.totalPoints - a.totalPoints);

  return NextResponse.json({ standings, rounds, results });
}

// POST /api/placement — submit a full round of placements (host code required)
export async function POST(req: NextRequest) {
  const sql = getDb();
  const body = await req.json();
  const { game, roundNumber, placements, hostCode } = body as {
    game: string;
    roundNumber: number;
    placements: { teamId: number; place: number }[];
    hostCode: string;
  };

  if (!VALID_GAMES.includes(game)) {
    return NextResponse.json({ error: 'Invalid game' }, { status: 400 });
  }

  const setting = await sql`SELECT value FROM settings WHERE key = 'host_code'`;
  if (!setting.length) return NextResponse.json({ error: 'Host code not configured' }, { status: 400 });
  if (setting[0].value !== hostCode) return NextResponse.json({ error: 'Invalid host code' }, { status: 401 });

  if (game === 'pummel-party') {
    for (const { teamId, place } of placements) {
      await sql`
        INSERT INTO pummel_party_results (round_number, team_id, place)
        VALUES (${roundNumber}, ${teamId}, ${place})
        ON CONFLICT (round_number, team_id) DO UPDATE SET place = ${place}
      `;
    }
  } else {
    for (const { teamId, place } of placements) {
      await sql`
        INSERT INTO jackbox_results (round_number, team_id, place)
        VALUES (${roundNumber}, ${teamId}, ${place})
        ON CONFLICT (round_number, team_id) DO UPDATE SET place = ${place}
      `;
    }
  }

  return NextResponse.json({ ok: true });
}
