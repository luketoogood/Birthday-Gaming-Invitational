'use client';
import { useEffect, useState, useCallback } from 'react';

interface Player {
  player_name: string;
  team_id: number;
  team_name: string;
  round1: number | null;
  round2: number | null;
  round3: number | null;
  best: number | null;
  total: number;
  hasScores: boolean;
  rank: number | null;
  leaguePoints: number | null;
}

interface TeamPoints {
  id: number;
  name: string;
  member1: string;
  member2: string;
  players: Player[];
  teamPoints: number | null;
}

const PLAYERS_BY_TEAM: { team: string; players: string[] }[] = [
  { team: 'Joe & Matt', players: ['Joe', 'Mattie'] },
  { team: 'Luke & Santana', players: ['Luke', 'Santana'] },
  { team: 'Jack & Louis', players: ['Jack', 'Louis'] },
  { team: 'Mia & Lewis', players: ['Mia', 'Lewis'] },
  { team: 'Mollie & Josh', players: ['Mollie', 'Josh'] },
  { team: 'Vicky & Joe', players: ['Vicky', 'Joe A'] },
];

const MEDAL = ['🥇', '🥈', '🥉'];

export default function GuitarHeroPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teamPoints, setTeamPoints] = useState<TeamPoints[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modal, setModal] = useState(false);
  const [selTeam, setSelTeam] = useState('');
  const [selPlayer, setSelPlayer] = useState('');
  const [selTeamId, setSelTeamId] = useState<number | null>(null);
  const [selRound, setSelRound] = useState<1 | 2 | 3>(1);
  const [score, setScore] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = useCallback(() => {
    fetch('/api/guitar-hero')
      .then(r => r.json())
      .then(data => {
        setPlayers(data.players ?? []);
        setTeamPoints(data.teamPoints ?? []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const openModal = (teamName: string, playerName: string, teamId: number) => {
    setSelTeam(teamName);
    setSelPlayer(playerName);
    setSelTeamId(teamId);
    const existing = players.find(p => p.player_name === playerName);
    const nextRound = existing?.round1 == null ? 1 : existing?.round2 == null ? 2 : 3;
    setSelRound(nextRound as 1 | 2 | 3);
    setScore('');
    setTeamCode('');
    setError('');
    setSuccess('');
    setModal(true);
  };

  const submit = async () => {
    if (!selTeamId) return;
    if (teamCode.length !== 4) { setError('Team code must be 4 digits'); return; }
    const s = parseInt(score);
    if (isNaN(s) || s < 0) { setError('Enter a valid score'); return; }
    setSubmitting(true);
    setError('');
    const res = await fetch('/api/guitar-hero', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName: selPlayer, teamId: selTeamId, round: selRound, score: s, teamCode }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error ?? 'Something went wrong'); }
    else {
      setSuccess('Score saved!');
      fetchData();
      setTimeout(() => { setModal(false); setSuccess(''); }, 1200);
    }
  };

  const allPlayers = [...players].filter(p => p.hasScores).sort((a, b) => b.total - a.total);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <p className="text-[#3a5e3a] text-xs tracking-[0.3em] uppercase mb-1">Individual Leaderboard</p>
        <h1 className="text-3xl md:text-4xl font-black" style={{ color: '#00ff87' }}>🎸 Guitar Hero</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Player Leaderboard */}
        <div className="rounded-xl border border-[#1a2e1a] overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
          <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
            <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Player Rankings</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#111] border-b border-[#1a2e1a]">
                  <th className="px-4 py-3 text-[#3a5e3a] text-left w-8">#</th>
                  <th className="px-4 py-3 text-[#3a5e3a] text-left">Player</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">R1</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">R2</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">R3</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">Best</th>
                  <th className="px-3 py-3 text-[#00ff87] text-center font-bold">Total</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-[#3a5e3a] animate-pulse">Loading...</td></tr>
                ) : allPlayers.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-[#3a5e3a]">No scores yet</td></tr>
                ) : allPlayers.map((p, i) => (
                  <tr key={p.player_name} className={`border-b border-[#1a2e1a] ${i === 0 ? 'bg-[#001a0d]' : 'hover:bg-[#111]'}`}>
                    <td className="px-4 py-3 text-center">
                      {i < 3 ? MEDAL[i] : <span className="text-[#3a5e3a]">{i + 1}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold" style={{ color: i === 0 ? '#00ff87' : undefined }}>{p.player_name}</div>
                      <div className="text-[#3a5e3a] text-xs">{p.team_name}</div>
                    </td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{p.round1 ?? '—'}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{p.round2 ?? '—'}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{p.round3 ?? '—'}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{p.best ?? '—'}</td>
                    <td className="px-3 py-3 text-center font-black" style={{ color: i === 0 ? '#00ff87' : '#e8ffe8' }}>{p.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Team Points + Score Entry */}
        <div className="flex flex-col gap-6">
          {/* Team Points */}
          <div className="rounded-xl border border-[#1a2e1a] overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
            <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
              <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Team League Points</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#111] border-b border-[#1a2e1a]">
                  <th className="px-4 py-3 text-[#3a5e3a] text-left">Team</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">Players</th>
                  <th className="px-3 py-3 text-[#00ff87] text-center font-bold">Pts</th>
                </tr>
              </thead>
              <tbody>
                {teamPoints.map((t, i) => (
                  <tr key={t.id} className={`border-b border-[#1a2e1a] ${i === 0 && t.teamPoints !== null ? 'bg-[#001a0d]' : 'hover:bg-[#111]'}`}>
                    <td className="px-4 py-3 font-semibold">{t.name}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a] text-xs">
                      {t.players.map(p => p.player_name).join(', ') || `${t.member1}, ${t.member2}`}
                    </td>
                    <td className="px-3 py-3 text-center font-black text-lg" style={{ color: t.teamPoints !== null ? '#00ff87' : '#3a5e3a' }}>
                      {t.teamPoints ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Score Entry Buttons */}
          <div className="rounded-xl border border-[#1a2e1a] overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
            <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
              <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Enter Scores</span>
            </div>
            <div className="p-4 grid grid-cols-2 gap-2">
              {PLAYERS_BY_TEAM.map(({ team, players: ps }) => {
                const tp = teamPoints.find(t => t.name === team);
                return ps.map(player => {
                  const existing = players.find(p => p.player_name === player);
                  return (
                    <button
                      key={player}
                      onClick={() => tp && openModal(team, player, tp.id)}
                      disabled={!tp}
                      className={`rounded-lg p-3 text-left border transition-all ${
                        existing?.hasScores
                          ? 'border-[#00ff87]/30 bg-[#001a0d] hover:border-[#00ff87]/60'
                          : 'border-[#1a2e1a] hover:border-[#00ff87]/30'
                      }`}
                    >
                      <div className="text-sm font-semibold" style={{ color: existing?.hasScores ? '#00ff87' : '#e8ffe8' }}>
                        {player}
                      </div>
                      <div className="text-xs text-[#3a5e3a]">{team}</div>
                      {existing?.hasScores && (
                        <div className="text-xs text-[#7a9e7a] mt-0.5">Total: {existing.total}</div>
                      )}
                    </button>
                  );
                });
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="w-full max-w-md rounded-xl border border-[#00ff87]/30 bg-[#0d0d0d] p-6"
            style={{ boxShadow: '0 0 60px rgba(0,255,135,0.2)' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[#00ff87] font-black text-lg">🎸 {selPlayer}</h2>
              <button onClick={() => setModal(false)} className="text-[#3a5e3a] hover:text-[#00ff87] text-xl">✕</button>
            </div>
            <p className="text-[#7a9e7a] text-sm mb-4">{selTeam}</p>

            <div className="flex gap-2 mb-4">
              {([1, 2, 3] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setSelRound(r)}
                  className={`flex-1 py-1.5 rounded text-xs font-bold transition-all border ${selRound === r ? 'border-[#00ff87] text-[#00ff87] bg-[#001a0d]' : 'border-[#1a2e1a] text-[#3a5e3a] hover:border-[#00ff87]/30'}`}
                >
                  Round {r}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label className="block text-xs text-[#3a5e3a] mb-1 text-center uppercase tracking-wider">Round {selRound} Score</label>
              <input
                type="number"
                min="0"
                value={score}
                onChange={e => setScore(e.target.value)}
                placeholder="0"
                className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-4 text-center text-3xl font-black text-[#00ff87] focus:border-[#00ff87]/60 focus:outline-none"
              />
            </div>

            <div className="mb-6">
              <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">Team Code ({selTeam})</label>
              <input
                type="password"
                maxLength={4}
                inputMode="numeric"
                value={teamCode}
                onChange={e => setTeamCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-xl font-mono tracking-widest focus:border-[#00ff87]/60 focus:outline-none"
              />
            </div>

            {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}
            {success && <p className="text-[#00ff87] text-sm mb-4 text-center font-bold">{success}</p>}

            <button
              onClick={submit}
              disabled={submitting}
              className="w-full py-3 rounded-lg font-black text-[#0a0a0a] disabled:opacity-50 transition-all"
              style={{ backgroundColor: '#00ff87', boxShadow: submitting ? 'none' : '0 0 20px rgba(0,255,135,0.3)' }}
            >
              {submitting ? 'Saving...' : 'SAVE SCORES'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
