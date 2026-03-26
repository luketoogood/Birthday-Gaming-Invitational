import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// GET /api/admin — check if setup is complete (no codes exposed)
export async function GET() {
  const sql = getDb();
  const settings = await sql`SELECT key FROM settings WHERE key = 'host_code'`;
  const teams = await sql`SELECT id, name, member1, member2, (code IS NOT NULL) as has_code FROM teams ORDER BY id`;
  return NextResponse.json({ hostCodeSet: settings.length > 0, teams });
}

// POST /api/admin — set all codes (initial setup only, requires host code if already set)
export async function POST(req: NextRequest) {
  const sql = getDb();
  const body = await req.json();
  const { hostCode, teamCodes, existingHostCode } = body as {
    hostCode: string;
    teamCodes: { teamId: number; code: string }[];
    existingHostCode?: string;
  };

  // If host code already exists, verify it
  const existing = await sql`SELECT value FROM settings WHERE key = 'host_code'`;
  if (existing.length > 0) {
    if (existing[0].value !== existingHostCode) {
      return NextResponse.json({ error: 'Invalid host code' }, { status: 401 });
    }
  }

  if (!hostCode || hostCode.length !== 4 || !/^\d{4}$/.test(hostCode)) {
    return NextResponse.json({ error: 'Host code must be exactly 4 digits' }, { status: 400 });
  }

  for (const { code } of teamCodes) {
    if (!code || code.length !== 4 || !/^\d{4}$/.test(code)) {
      return NextResponse.json({ error: 'All team codes must be exactly 4 digits' }, { status: 400 });
    }
  }

  // Check all codes are unique
  const allCodes = [hostCode, ...teamCodes.map(t => t.code)];
  if (new Set(allCodes).size !== allCodes.length) {
    return NextResponse.json({ error: 'All codes must be unique' }, { status: 400 });
  }

  await sql`INSERT INTO settings (key, value) VALUES ('host_code', ${hostCode}) ON CONFLICT (key) DO UPDATE SET value = ${hostCode}`;

  for (const { teamId, code } of teamCodes) {
    await sql`UPDATE teams SET code = ${code} WHERE id = ${teamId}`;
  }

  return NextResponse.json({ ok: true });
}
