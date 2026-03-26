import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { placementPoints, guitarHeroPoints } from '@/lib/scoring';

export async function GET() {
  const sql = getDb();
  const teams = await sql`SELECT id, name FROM teams ORDER BY id`;

  // Round robin standings (beyblade, wii-tennis, overcooked)
  const rrResults = await sql`SELECT game, home_team_id, away_team_id, home_score, away_score FROM round_robin_results`;

  const rrGames = ['beyblade', 'wii-tennis', 'overcooked'];
  const rrPoints: Record<number, Record<string, number>> = {};
  for (const team of teams) {
    rrPoints[team.id] = {};
    for (const game of rrGames) rrPoints[team.id][game] = 0;
  }

  for (const r of rrResults) {
    const game = r.game;
    if (r.home_score > r.away_score) {
      rrPoints[r.home_team_id][game] = (rrPoints[r.home_team_id][game] ?? 0) + 3;
    } else if (r.home_score < r.away_score) {
      rrPoints[r.away_team_id][game] = (rrPoints[r.away_team_id][game] ?? 0) + 3;
    } else {
      rrPoints[r.home_team_id][game] = (rrPoints[r.home_team_id][game] ?? 0) + 1;
      rrPoints[r.away_team_id][game] = (rrPoints[r.away_team_id][game] ?? 0) + 1;
    }
  }

  // Guitar Hero team points
  type GHRow = { player_name: string; team_id: number; round1: number | null; round2: number | null; round3: number | null };
  const ghScores = await sql`SELECT player_name, team_id, round1, round2, round3 FROM guitar_hero_scores`;
  const ghWithTotals = (ghScores as GHRow[]).map(s => ({
    ...s,
    total: (s.round1 ?? 0) + (s.round2 ?? 0) + (s.round3 ?? 0),
    hasScores: s.round1 !== null || s.round2 !== null || s.round3 !== null,
  }));
  const ghRanked = [...ghWithTotals].filter(s => s.hasScores).sort((a, b) => b.total - a.total);
  const ghTeamPoints: Record<number, number> = {};
  for (const team of teams) {
    const players = ghWithTotals.filter(s => s.team_id === team.id);
    if (players.length >= 2 && players.every(p => p.hasScores)) {
      let pts = 0;
      for (const p of players) {
        const rank = ghRanked.findIndex(r => r.player_name === p.player_name) + 1;
        pts += guitarHeroPoints(rank);
      }
      ghTeamPoints[team.id] = pts;
    } else {
      ghTeamPoints[team.id] = 0;
    }
  }

  // Pummel Party points
  const ppResults = await sql`SELECT team_id, place FROM pummel_party_results`;
  const ppTeamPoints: Record<number, number> = {};
  for (const team of teams) ppTeamPoints[team.id] = 0;
  for (const r of ppResults) {
    ppTeamPoints[r.team_id] = (ppTeamPoints[r.team_id] ?? 0) + placementPoints(r.place);
  }

  // Jackbox points
  const jbResults = await sql`SELECT team_id, place FROM jackbox_results`;
  const jbTeamPoints: Record<number, number> = {};
  for (const team of teams) jbTeamPoints[team.id] = 0;
  for (const r of jbResults) {
    jbTeamPoints[r.team_id] = (jbTeamPoints[r.team_id] ?? 0) + placementPoints(r.place);
  }

  const standings = teams.map(team => {
    const beyblade = rrPoints[team.id]['beyblade'] ?? 0;
    const wiiTennis = rrPoints[team.id]['wii-tennis'] ?? 0;
    const overcooked = rrPoints[team.id]['overcooked'] ?? 0;
    const guitarHero = ghTeamPoints[team.id] ?? 0;
    const pummelParty = ppTeamPoints[team.id] ?? 0;
    const jackbox = jbTeamPoints[team.id] ?? 0;
    const total = beyblade + wiiTennis + overcooked + guitarHero + pummelParty + jackbox;
    return { ...team, beyblade, wiiTennis, overcooked, guitarHero, pummelParty, jackbox, total };
  });

  standings.sort((a, b) => b.total - a.total);

  return NextResponse.json(standings);
}
