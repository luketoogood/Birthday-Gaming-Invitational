'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const games = [
  { href: '/beyblade', label: '🪀 Beyblade' },
  { href: '/wii-tennis', label: '🎾 Wii Tennis' },
  { href: '/overcooked', label: '🍳 Overcooked' },
  { href: '/guitar-hero', label: '🎸 Guitar Hero' },
  { href: '/pummel-party', label: '🎉 Pummel Party' },
  { href: '/jackbox', label: '🎲 Jackbox' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-[#0d0d0d] border-b border-[#1a2e1a]"
      style={{ boxShadow: '0 0 20px rgba(0,255,135,0.08)' }}>
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-[#00ff87] font-black text-lg tracking-tight group-hover:glow transition-all">
            🏆 THE GAMING INVITATIONAL
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {games.map(g => (
            <Link
              key={g.href}
              href={g.href}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                pathname === g.href
                  ? 'bg-[#003d20] text-[#00ff87] border border-[#00ff87]/30'
                  : 'text-[#7a9e7a] hover:text-[#00ff87] hover:bg-[#111]'
              }`}
            >
              {g.label}
            </Link>
          ))}
          <Link
            href="/admin"
            className={`ml-2 px-3 py-1.5 rounded text-sm font-medium border transition-all ${
              pathname === '/admin'
                ? 'bg-[#003d20] text-[#00ff87] border-[#00ff87]/30'
                : 'text-[#3a5e3a] border-[#1a2e1a] hover:text-[#00ff87] hover:border-[#00ff87]/30'
            }`}
          >
            ⚙ Admin
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-[#00ff87] p-2"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden border-t border-[#1a2e1a] bg-[#0d0d0d] px-4 py-3 flex flex-col gap-1">
          {games.map(g => (
            <Link
              key={g.href}
              href={g.href}
              onClick={() => setOpen(false)}
              className={`px-3 py-2 rounded text-sm font-medium transition-all ${
                pathname === g.href
                  ? 'bg-[#003d20] text-[#00ff87]'
                  : 'text-[#7a9e7a] hover:text-[#00ff87]'
              }`}
            >
              {g.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="px-3 py-2 rounded text-sm font-medium text-[#3a5e3a] hover:text-[#00ff87] transition-all"
          >
            ⚙ Admin
          </Link>
        </div>
      )}
    </nav>
  );
}
