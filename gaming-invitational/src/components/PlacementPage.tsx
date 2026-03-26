'use client';
import { useEffect, useState, useCallback } from 'react';

interface TeamStanding {
  id: number;
  name: string;
  totalPoints: number;
  rounds: { round: number; place: number | null; points: number | null }[];
}

const PLACE_LABELS: Record<number, string> = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th' };
const DEFAULT_PLACE_POINTS: Record<number, number> = { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2, 6: 1 };
const MEDAL = ['🥇', '🥈', '🥉'];

interface Props {
  game: string;
  title: string;
  emoji: string;
  description: string;
  pointsMap?: Record<number, number>;
}

export default function PlacementPage({ game, title, emoji, description, pointsMap }: Props) {
  const PLACE_POINTS = pointsMap ?? DEFAULT_PLACE_POINTS;
  const [standings, setStandings] = useState<TeamStanding[]>([]);
  const [rounds, setRounds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modal, setModal] = useState(false);
  const [roundNum, setRoundNum] = useState('');
  const [placements, setPlacements] = useState<Record<number, number>>({});
  const [hostCode, setHostCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = useCallback(() => {
    fetch(`/api/placement?game=${game}`)
      .then(r => r.json())
      .then(data => {
        setStandings(data.standings ?? []);
        setRounds(data.rounds ?? []);
        setLoading(false);
      });
  }, [game]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const openModal = () => {
    setRoundNum((rounds.length + 1).toString());
    const initial: Record<number, number> = {};
    standings.forEach((t, i) => { initial[t.id] = i + 1; });
    setPlacements(initial);
    setHostCode('');
    setError('');
    setSuccess('');
    setModal(true);
  };

  const submit = async () => {
    if (hostCode.length !== 4) { setError('Host code must be 4 digits'); return; }
    const rn = parseInt(roundNum);
    if (isNaN(rn) || rn < 1) { setError('Invalid round number'); return; }

    const places = Object.values(placements);
    if (new Set(places).size !== places.length) { setError('Each team must have a unique placement'); return; }

    setSubmitting(true);
    setError('');
    const res = await fetch('/api/placement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        game,
        roundNumber: rn,
        placements: Object.entries(placements).map(([teamId, place]) => ({ teamId: parseInt(teamId), place })),
        hostCode,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error ?? 'Something went wrong'); }
    else {
      setSuccess('Round saved!');
      fetchData();
      setTimeout(() => { setModal(false); setSuccess(''); }, 1200);
    }
  };

  // All teams for placement dropdowns
  const teams = standings.map(s => ({ id: s.id, name: s.name }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-[#3a5e3a] text-xs tracking-[0.3em] uppercase mb-1">{description}</p>
          <h1 className="text-3xl md:text-4xl font-black" style={{ color: '#00ff87' }}>{emoji} {title}</h1>
        </div>
        <button
          onClick={openModal}
          className="mt-1 px-4 py-2 rounded-lg font-black text-[#0a0a0a] text-sm transition-all"
          style={{ backgroundColor: '#00ff87', boxShadow: '0 0 16px rgba(0,255,135,0.25)' }}
        >
          + Add Round
        </button>
      </div>

      {/* Points guide */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {Object.entries(PLACE_POINTS).map(([place, pts]) => (
          <span key={place} className="px-2 py-1 rounded bg-[#111] border border-[#1a2e1a] text-xs text-[#7a9e7a]">
            {PLACE_LABELS[parseInt(place)]} = <span className="text-[#00ff87] font-bold">{pts}pts</span>
          </span>
        ))}
      </div>

      {/* Standings */}
      <div className="rounded-xl border border-[#1a2e1a] overflow-hidden mb-6" style={{ boxShadow: '0 0 20px rgba(0,255,135,0.06)' }}>
        <div className="bg-[#0d150d] px-4 py-3 border-b border-[#1a2e1a]">
          <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Standings</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#111] border-b border-[#1a2e1a]">
                <th className="px-4 py-3 text-[#3a5e3a] text-left w-8">#</th>
                <th className="px-4 py-3 text-[#3a5e3a] text-left">Team</th>
                {rounds.map(r => (
                  <th key={r} className="px-3 py-3 text-[#3a5e3a] text-center whitespace-nowrap">Round {r}</th>
                ))}
                <th className="px-4 py-3 text-[#00ff87] text-center font-bold">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={rounds.length + 3} className="text-center py-8 text-[#3a5e3a] animate-pulse">Loading...</td></tr>
              ) : standings.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-8 text-[#3a5e3a]">No rounds yet — add the first round!</td></tr>
              ) : (
                standings.map((team, i) => (
                  <tr key={team.id} className={`border-b border-[#1a2e1a] ${i === 0 ? 'bg-[#001a0d]' : 'hover:bg-[#111]'}`}>
                    <td className="px-4 py-3 text-center">
                      {i < 3 ? MEDAL[i] : <span className="text-[#3a5e3a]">{i + 1}</span>}
                    </td>
                    <td className="px-4 py-3 font-semibold" style={{ color: i === 0 ? '#00ff87' : undefined }}>
                      {team.name}
                    </td>
                    {rounds.map(r => {
                      const rd = team.rounds.find(x => x.round === r);
                      return (
                        <td key={r} className="px-3 py-3 text-center">
                          {rd?.place ? (
                            <span className="text-[#7a9e7a]">
                              {PLACE_LABELS[rd.place]}
                              <span className="text-xs text-[#3a5e3a] ml-1">({rd.points})</span>
                            </span>
                          ) : '—'}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-center font-black text-lg" style={{ color: i === 0 ? '#00ff87' : '#e8ffe8' }}>
                      {team.totalPoints}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="w-full max-w-md rounded-xl border border-[#00ff87]/30 bg-[#0d0d0d] p-6"
            style={{ boxShadow: '0 0 60px rgba(0,255,135,0.2)' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[#00ff87] font-black text-lg">{emoji} Add Round</h2>
              <button onClick={() => setModal(false)} className="text-[#3a5e3a] hover:text-[#00ff87] text-xl">✕</button>
            </div>

            <div className="mb-4">
              <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">Round Number</label>
              <input
                type="number"
                min="1"
                value={roundNum}
                onChange={e => setRoundNum(e.target.value)}
                className="w-full bg-[#111] border border-[#1a2e1a] rounded-lg p-3 text-center text-xl font-black text-[#00ff87] focus:border-[#00ff87]/60 focus:outline-none"
              />
            </div>

            <div className="mb-4">
              <label className="block text-xs text-[#3a5e3a] mb-2 uppercase tracking-wider">Finishing Positions</label>
              <div className="flex flex-col gap-2">
                {teams.map(team => (
                  <div key={team.id} className="flex items-center gap-3">
                    <span className="text-sm font-medium flex-1">{team.name}</span>
                    <select
                      value={placements[team.id] ?? ''}
                      onChange={e => setPlacements(prev => ({ ...prev, [team.id]: parseInt(e.target.value) }))}
                      className="bg-[#111] border border-[#1a2e1a] rounded-lg px-3 py-2 text-sm text-[#00ff87] focus:border-[#00ff87]/60 focus:outline-none"
                    >
                      <option value="">—</option>
                      {[1, 2, 3, 4, 5, 6].map(p => (
                        <option key={p} value={p}>{PLACE_LABELS[p]} ({PLACE_POINTS[p]}pts)</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-xs text-[#3a5e3a] mb-1 uppercase tracking-wider">Host Code</label>
              <input
                type="password"
                maxLength={4}
                inputMode="numeric"
                value={hostCode}
                onChange={e => setHostCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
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
              {submitting ? 'Saving...' : 'SAVE ROUND'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
