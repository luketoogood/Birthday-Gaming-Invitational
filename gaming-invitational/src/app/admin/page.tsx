'use client';
import { useEffect, useState } from 'react';

interface Team {
  id: number;
  name: string;
  member1: string;
  member2: string;
  has_code: boolean;
}

export default function AdminPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [hostCodeSet, setHostCodeSet] = useState(false);
  const [loading, setLoading] = useState(true);

  const [hostCode, setHostCode] = useState('');
  const [existingHostCode, setExistingHostCode] = useState('');
  const [teamCodes, setTeamCodes] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetch('/api/admin')
      .then(r => r.json())
      .then(data => {
        setTeams(data.teams ?? []);
        setHostCodeSet(data.hostCodeSet);
        const codes: Record<number, string> = {};
        (data.teams ?? []).forEach((t: Team) => { codes[t.id] = ''; });
        setTeamCodes(codes);
        setLoading(false);
      });
  }, []);

  const submit = async () => {
    if (hostCode.length !== 4) { setError('Host code must be 4 digits'); return; }
    for (const t of teams) {
      if (!teamCodes[t.id] || teamCodes[t.id].length !== 4) {
        setError(`Code for ${t.name} must be 4 digits`);
        return;
      }
    }

    setSubmitting(true);
    setError('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostCode,
        teamCodes: teams.map(t => ({ teamId: t.id, code: teamCodes[t.id] })),
        existingHostCode: hostCodeSet ? existingHostCode : undefined,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error ?? 'Something went wrong'); }
    else {
      setSuccess('Codes saved! Keep them safe.');
      setHostCodeSet(true);
      setHostCode('');
      setExistingHostCode('');
      const codes: Record<number, string> = {};
      teams.forEach(t => { codes[t.id] = ''; });
      setTeamCodes(codes);
      setTeams(prev => prev.map(t => ({ ...t, has_code: true })));
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="mb-8">
        <p className="text-[#3a5e3a] text-xs tracking-[0.3em] uppercase mb-1">Host Only</p>
        <h1 className="text-3xl font-black" style={{ color: '#00ff87' }}>⚙ Admin Setup</h1>
      </div>

      {loading ? (
        <div className="text-center text-[#3a5e3a] animate-pulse">Loading...</div>
      ) : (
        <div className="rounded-xl border border-[#1a2e1a] overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
          <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
            <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">
              {hostCodeSet ? 'Update Codes' : 'Initial Setup'}
            </span>
          </div>
          <div className="p-6 flex flex-col gap-5">
            {hostCodeSet && (
              <div className="p-3 rounded-lg border border-[#1a2e1a] bg-[#0d150d] text-xs text-[#7a9e7a]">
                Codes are already configured. Enter your existing host code below to update them.
              </div>
            )}

            {/* Host code */}
            <div>
              <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">
                {hostCodeSet ? 'New Host Code' : 'Set Host Code'}
              </label>
              <input
                type="password"
                maxLength={4}
                inputMode="numeric"
                value={hostCode}
                onChange={e => setHostCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4-digit code"
                className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-xl font-mono tracking-widest focus:border-[#00ff87]/60 focus:outline-none"
              />
              <p className="text-[#3a5e3a] text-xs mt-1">Used for Pummel Party &amp; Jackbox score entry</p>
            </div>

            {/* Team codes */}
            <div>
              <label className="block text-xs text-[#3a5e3a] mb-3 uppercase tracking-wider">Team Codes</label>
              <div className="flex flex-col gap-3">
                {teams.map(team => (
                  <div key={team.id} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{team.name}</div>
                      <div className="text-xs text-[#3a5e3a]">{team.member1} &amp; {team.member2}</div>
                    </div>
                    <div className="relative">
                      <input
                        type="password"
                        maxLength={4}
                        inputMode="numeric"
                        value={teamCodes[team.id] ?? ''}
                        onChange={e => setTeamCodes(prev => ({ ...prev, [team.id]: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                        placeholder="••••"
                        className="w-24 bg-[#111] border border-[#1a2e1a] rounded-lg p-2 text-center text-lg font-mono tracking-widest focus:border-[#00ff87]/60 focus:outline-none"
                      />
                      {team.has_code && <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#00ff87]" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Existing host code (if updating) */}
            {hostCodeSet && (
              <div>
                <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">Current Host Code (to confirm)</label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={existingHostCode}
                  onChange={e => setExistingHostCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-xl font-mono tracking-widest focus:border-[#00ff87]/60 focus:outline-none"
                />
              </div>
            )}

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            {success && <p className="text-[#00ff87] text-sm text-center font-bold">{success}</p>}

            <button
              onClick={submit}
              disabled={submitting}
              className="w-full py-3 rounded-lg font-black text-[#0a0a0a] disabled:opacity-50 transition-all"
              style={{ backgroundColor: '#00ff87', boxShadow: submitting ? 'none' : '0 0 20px rgba(0,255,135,0.3)' }}
            >
              {submitting ? 'Saving...' : hostCodeSet ? 'UPDATE CODES' : 'SAVE CODES'}
            </button>

            <div className="border-t border-[#1a2e1a] pt-4">
              <p className="text-[#3a5e3a] text-xs leading-relaxed">
                <span className="text-[#7a9e7a] font-semibold">Important:</span> After saving, share each team&apos;s 4-digit code only with that team.
                Keep your host code private — it&apos;s needed to submit Pummel Party &amp; Jackbox results.
                All codes must be unique.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
