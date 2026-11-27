import { Link, NavLink, useLocation } from 'react-router-dom';
import { Aperture, Menu, X } from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/#projects' },
  { label: 'About', to: '/#about' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/60 bg-graphite-900/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
            <Aperture className="w-4.5 h-4.5 text-white" size={18} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-white font-semibold tracking-tight text-sm">DIP LAB</span>
            <span className="text-blue-500/60 font-mono text-[9px] tracking-widest uppercase">v1.0</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'text-blue-400 bg-blue-500/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`
            }
            end
          >
            Home
          </NavLink>
          <a
            href={isHome ? '#projects' : '/#projects'}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
          >
            Projects
          </a>
          <a
            href={isHome ? '#about' : '/#about'}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
          >
            About
          </a>
        </nav>

        {/* Right badge */}
        <div className="hidden md:flex items-center gap-3">
          <span className="px-3 py-1 rounded-full border border-slate-700 text-slate-500 font-mono text-xs">
            CSE — DIP Lab
          </span>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-800 bg-graphite-800 px-6 py-4 flex flex-col gap-2">
          <NavLink to="/" onClick={() => setOpen(false)} className="py-2 text-sm text-slate-300 hover:text-blue-400 transition-colors" end>Home</NavLink>
          <a href="/#projects" onClick={() => setOpen(false)} className="py-2 text-sm text-slate-300 hover:text-blue-400 transition-colors">Projects</a>
          <a href="/#about" onClick={() => setOpen(false)} className="py-2 text-sm text-slate-300 hover:text-blue-400 transition-colors">About</a>
        </div>
      )}
    </header>
  );
}
