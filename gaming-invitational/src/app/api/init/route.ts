import { NextResponse } from 'next/server';
import { initDb, getDb } from '@/lib/db';

export async function GET() {
  try {
    await initDb();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// DELETE /api/init — wipe all game data and codes, keep tables and team names
export async function DELETE() {
  try {
    const sql = getDb();
    await sql`TRUNCATE round_robin_results, guitar_hero_scores, pummel_party_results, jackbox_results RESTART IDENTITY CASCADE`;
    await sql`DELETE FROM settings`;
    await sql`UPDATE teams SET code = NULL`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
