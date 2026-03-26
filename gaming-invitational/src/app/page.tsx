'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface TeamStanding {
  id: number;
  name: string;
  beyblade: number;
  wiiTennis: number;
  overcooked: number;
  guitarHero: number;
  pummelParty: number;
  jackbox: number;
  total: number;
}

const MEDAL = ['🥇', '🥈', '🥉'];

const games = [
  { key: 'beyblade', label: '🪀 Beyblade', href: '/beyblade' },
  { key: 'wiiTennis', label: '🎾 Wii Tennis', href: '/wii-tennis' },
  { key: 'overcooked', label: '🍳 Overcooked', href: '/overcooked' },
  { key: 'guitarHero', label: '🎸 Guitar Hero', href: '/guitar-hero' },
  { key: 'pummelParty', label: '🎉 Pummel Party', href: '/pummel-party' },
  { key: 'jackbox', label: '🎲 Jackbox', href: '/jackbox' },
];

export default function HomePage() {
  const [standings, setStandings] = useState<TeamStanding[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = () =>
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(data => { setStandings(data); setLoading(false); })
      .catch(() => setLoading(false));

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <p className="text-[#00ff87] text-xs tracking-[0.4em] mb-2 uppercase">Welcome to</p>
        <h1
          className="text-4xl md:text-6xl font-black tracking-tight mb-3"
          style={{ color: '#00ff87', textShadow: '0 0 30px rgba(0,255,135,0.5), 0 0 60px rgba(0,255,135,0.2)' }}
        >
          THE GAMING INVITATIONAL
        </h1>
        <p className="text-[#7a9e7a] text-sm tracking-widest">OVERALL STANDINGS</p>
      </div>

      {/* Standings table */}
      <div
        className="rounded-xl border border-[#1a2e1a] overflow-hidden mb-8"
        style={{ boxShadow: '0 0 40px rgba(0,255,135,0.08)' }}
      >
        <div className="bg-[#0d150d] px-4 py-3 flex items-center justify-between border-b border-[#1a2e1a]">
          <span className="text-[#00ff87] font-bold text-sm tracking-widest uppercase">Leaderboard</span>
          <span className="text-[#3a5e3a] text-xs">Auto-refreshes every 30s</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#111] border-b border-[#1a2e1a]">
                <th className="text-left px-4 py-3 text-[#3a5e3a] font-medium w-10">#</th>
                <th className="text-left px-4 py-3 text-[#3a5e3a] font-medium">Team</th>
                {games.map(g => (
                  <th key={g.key} className="text-center px-3 py-3 text-[#3a5e3a] font-medium whitespace-nowrap hidden sm:table-cell">
                    <Link href={g.href} className="hover:text-[#00ff87] transition-colors">{g.label}</Link>
                  </th>
                ))}
                <th className="text-center px-4 py-3 text-[#00ff87] font-bold">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-[#3a5e3a]">
                    <div className="animate-pulse">Loading standings...</div>
                  </td>
                </tr>
              ) : standings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-[#3a5e3a]">
                    No results yet — let the games begin!
                  </td>
                </tr>
              ) : (
                standings.map((team, i) => (
                  <tr
                    key={team.id}
                    className={`border-b border-[#1a2e1a] transition-colors ${i === 0 ? 'bg-[#001a0d]' : 'hover:bg-[#111]'}`}
                  >
                    <td className="px-4 py-3 text-center">
                      {i < 3 ? (
                        <span className="text-lg">{MEDAL[i]}</span>
                      ) : (
                        <span className="text-[#3a5e3a] font-mono">{i + 1}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold" style={{ color: i === 0 ? '#00ff87' : undefined }}>
                      {team.name}
                    </td>
                    {games.map(g => (
                      <td key={g.key} className="text-center px-3 py-3 text-[#7a9e7a] hidden sm:table-cell">
                        {(team as unknown as Record<string, number>)[g.key] > 0 ? (team as unknown as Record<string, number>)[g.key] : '—'}
                      </td>
                    ))}
                    <td className="text-center px-4 py-3 font-black text-lg"
                      style={{ color: i === 0 ? '#00ff87' : '#e8ffe8' }}>
                      {team.total}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Game cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {games.map(g => (
          <Link
            key={g.key}
            href={g.href}
            className="rounded-lg border border-[#1a2e1a] bg-[#111] p-4 text-center hover:border-[#00ff87]/40 hover:bg-[#0d1a0d] transition-all group"
          >
            <div className="text-2xl mb-1">{g.label.split(' ')[0]}</div>
            <div className="text-xs text-[#7a9e7a] group-hover:text-[#00ff87] transition-colors">
              {g.label.split(' ').slice(1).join(' ')}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
