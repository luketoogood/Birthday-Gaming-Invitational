import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const sql = getDb();
  const teams = await sql`SELECT id, name, member1, member2 FROM teams ORDER BY id`;
  return NextResponse.json(teams);
}
