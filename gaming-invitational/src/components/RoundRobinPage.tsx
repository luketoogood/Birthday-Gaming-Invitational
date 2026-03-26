'use client';
import { useEffect, useState, useCallback } from 'react';

interface Team { id: number; name: string; }
interface Result { home_team_id: number; away_team_id: number; home_score: number; away_score: number; }
interface Standing { id: number; name: string; played: number; wins: number; draws: number; losses: number; points: number; }

interface Props {
  game: string;
  title: string;
  emoji: string;
  description: string;
  maxScore?: number;
}

export default function RoundRobinPage({ game, title, emoji, description, maxScore }: Props) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modal, setModal] = useState(false);
  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');
  const [homeCode, setHomeCode] = useState('');
  const [awayCode, setAwayCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = useCallback(() => {
    fetch(`/api/round-robin?game=${game}`)
      .then(r => r.json())
      .then(data => {
        setTeams(data.teams ?? []);
        setResults(data.results ?? []);
        setStandings(data.standings ?? []);
        setLoading(false);
      });
  }, [game]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const getResult = (homeId: number, awayId: number) => {
    const direct = results.find(r => r.home_team_id === homeId && r.away_team_id === awayId);
    if (direct) return direct;
    const reverse = results.find(r => r.home_team_id === awayId && r.away_team_id === homeId);
    if (reverse) return { ...reverse, home_score: reverse.away_score, away_score: reverse.home_score };
    return undefined;
  };

  const openModal = (home: Team, away: Team) => {
    // If result was stored in reverse order, open with canonical (stored) direction
    const reverse = results.find(r => r.home_team_id === away.id && r.away_team_id === home.id);
    setHomeTeam(reverse ? away : home);
    setAwayTeam(reverse ? home : away);
    setHomeScore('');
    setAwayScore('');
    setHomeCode('');
    setAwayCode('');
    setError('');
    setSuccess('');
    setModal(true);
  };

  const submit = async () => {
    if (!homeTeam || !awayTeam) return;
    if (homeCode.length !== 4 || awayCode.length !== 4) {
      setError('Both codes must be 4 digits');
      return;
    }
    const hs = parseInt(homeScore);
    const as_ = parseInt(awayScore);
    if (isNaN(hs) || isNaN(as_) || hs < 0 || as_ < 0) {
      setError('Enter valid scores');
      return;
    }

    setSubmitting(true);
    setError('');
    const res = await fetch('/api/round-robin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        game,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
        homeScore: hs,
        awayScore: as_,
        homeCode,
        awayCode,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? 'Something went wrong');
    } else {
      setSuccess('Result saved!');
      fetchData();
      setTimeout(() => { setModal(false); setSuccess(''); }, 1200);
    }
  };

  const MEDAL = ['🥇', '🥈', '🥉'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[#3a5e3a] text-xs tracking-[0.3em] uppercase mb-1">{description}</p>
        <h1 className="text-3xl md:text-4xl font-black" style={{ color: '#00ff87' }}>
          {emoji} {title}
        </h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Round Robin Grid */}
        <div className="rounded-xl border border-[#1a2e1a] overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
          <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
            <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Match Grid</span>
            <span className="text-[#3a5e3a] text-xs ml-2">— tap a cell to enter result</span>
          </div>
          {loading ? (
            <div className="p-8 text-center text-[#3a5e3a] animate-pulse">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#111] border-b border-[#1a2e1a]">
                    <th className="px-2 py-2 text-[#3a5e3a] text-left w-24">HOME ↓ / AWAY →</th>
                    {teams.map(t => (
                      <th key={t.id} className="px-2 py-2 text-[#7a9e7a] text-center font-medium">
                        <span className="block">{t.name.split(' & ')[0]}</span>
                        <span className="block text-[#3a5e3a]">{t.name.split(' & ')[1]}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {teams.map(home => (
                    <tr key={home.id} className="border-b border-[#1a2e1a] hover:bg-[#0d0d0d]">
                      <td className="px-2 py-2 text-[#7a9e7a] font-medium">
                        <span className="block">{home.name.split(' & ')[0]}</span>
                        <span className="block text-[#3a5e3a]">{home.name.split(' & ')[1]}</span>
                      </td>
                      {teams.map(away => {
                        if (home.id === away.id) {
                          return <td key={away.id} className="px-2 py-2 text-center bg-[#0d150d] text-[#1a2e1a]">—</td>;
                        }
                        const result = getResult(home.id, away.id);
                        return (
                          <td key={away.id} className="px-2 py-2 text-center">
                            <button
                              onClick={() => openModal(home, away)}
                              className={`w-full rounded px-2 py-1 font-mono transition-all ${
                                result
                                  ? 'bg-[#001a0d] text-[#00ff87] border border-[#00ff87]/30 hover:border-[#00ff87]/60'
                                  : 'text-[#3a5e3a] border border-[#1a2e1a] hover:border-[#00ff87]/30 hover:text-[#00ff87]'
                              }`}
                            >
                              {result ? `${result.home_score}-${result.away_score}` : '+'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Standings */}
        <div className="rounded-xl border border-[#1a2e1a] overflow-hidden" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
          <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
            <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Standings</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#111] border-b border-[#1a2e1a]">
                  <th className="px-4 py-3 text-[#3a5e3a] text-left w-8">#</th>
                  <th className="px-4 py-3 text-[#3a5e3a] text-left">Team</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">P</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">W</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">D</th>
                  <th className="px-3 py-3 text-[#3a5e3a] text-center">L</th>
                  <th className="px-3 py-3 text-[#00ff87] text-center font-bold">Pts</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-[#3a5e3a] animate-pulse">Loading...</td></tr>
                ) : standings.map((team, i) => (
                  <tr key={team.id} className={`border-b border-[#1a2e1a] ${i === 0 ? 'bg-[#001a0d]' : 'hover:bg-[#111]'}`}>
                    <td className="px-4 py-3 text-center">
                      {i < 3 ? MEDAL[i] : <span className="text-[#3a5e3a]">{i + 1}</span>}
                    </td>
                    <td className="px-4 py-3 font-semibold" style={{ color: i === 0 ? '#00ff87' : undefined }}>
                      {team.name}
                    </td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{team.played}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{team.wins}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{team.draws}</td>
                    <td className="px-3 py-3 text-center text-[#7a9e7a]">{team.losses}</td>
                    <td className="px-3 py-3 text-center font-black text-lg" style={{ color: i === 0 ? '#00ff87' : '#e8ffe8' }}>
                      {team.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Score Entry Modal */}
      {modal && homeTeam && awayTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="w-full max-w-md rounded-xl border border-[#00ff87]/30 bg-[#0d0d0d] p-6"
            style={{ boxShadow: '0 0 60px rgba(0,255,135,0.2)' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[#00ff87] font-black text-lg">{emoji} Enter Result</h2>
              <button onClick={() => setModal(false)} className="text-[#3a5e3a] hover:text-[#00ff87] text-xl transition-colors">✕</button>
            </div>

            {/* Teams */}
            <div className="grid grid-cols-3 gap-3 mb-6 items-center">
              <div className="text-center">
                <div className="text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">Home</div>
                <div className="font-bold text-sm">{homeTeam.name}</div>
              </div>
              <div className="text-center text-[#3a5e3a] font-black text-xl">VS</div>
              <div className="text-center">
                <div className="text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">Away</div>
                <div className="font-bold text-sm">{awayTeam.name}</div>
              </div>
            </div>

            {/* Scores */}
            <div className="grid grid-cols-3 gap-3 mb-4 items-end">
              <div>
                <label className="block text-xs text-[#3a5e3a] mb-1 text-center uppercase tracking-wider">
                  {maxScore ? `0 – ${maxScore}` : 'score'}
                </label>
                <input
                  type="number"
                  min="0"
                  max={maxScore}
                  value={homeScore}
                  onChange={e => setHomeScore(e.target.value)}
                  placeholder="0"
                  className="bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-2xl font-black text-[#00ff87] focus:border-[#00ff87]/60 focus:outline-none w-full"
                />
              </div>
              <div className="text-center text-[#3a5e3a] pb-3">—</div>
              <div>
                <label className="block text-xs text-[#3a5e3a] mb-1 text-center uppercase tracking-wider">
                  {maxScore ? `0 – ${maxScore}` : 'score'}
                </label>
                <input
                  type="number"
                  min="0"
                  max={maxScore}
                  value={awayScore}
                  onChange={e => setAwayScore(e.target.value)}
                  placeholder="0"
                  className="bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-2xl font-black text-[#00ff87] focus:border-[#00ff87]/60 focus:outline-none w-full"
                />
              </div>
            </div>

            {/* Codes */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div>
                <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">{homeTeam.name} Code</label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={homeCode}
                  onChange={e => setHomeCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-xl font-mono tracking-widest focus:border-[#00ff87]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">{awayTeam.name} Code</label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={awayCode}
                  onChange={e => setAwayCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-xl font-mono tracking-widest focus:border-[#00ff87]/60 focus:outline-none"
                />
              </div>
            </div>

            {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}
            {success && <p className="text-[#00ff87] text-sm mb-4 text-center font-bold">{success}</p>}

            <button
              onClick={submit}
              disabled={submitting}
              className="w-full py-3 rounded-lg font-black text-[#0a0a0a] transition-all disabled:opacity-50"
              style={{ backgroundColor: '#00ff87', boxShadow: submitting ? 'none' : '0 0 20px rgba(0,255,135,0.3)' }}
            >
              {submitting ? 'Saving...' : 'CONFIRM RESULT'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
